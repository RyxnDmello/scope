import { EventEmitter } from "node:events";

import { afterEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

import { admitAsk, askLease } from "@middlewares/ask.middleware";

import { createOperation } from "@utils/operation";
import { writeEvent } from "@utils/sse";
import createAskHandler from "@utils/askTransport";

import { owner } from "./fixtures/rag.ts";
import { deferred } from "./fixtures/projectStore.ts";

const leases: ReturnType<typeof askLease>[] = [];

/** Native event-emitter fixture models response close/drain without a listener. */
const transport = () => {
  const request = Object.assign(new EventEmitter(), {
    aborted: false,
  }) as Request;
  const response = Object.assign(new EventEmitter(), {
    locals: { auth: { uid: owner, sid: owner } },
    destroyed: false,
    writableEnded: false,
    writableFinished: false,
    write: vi.fn(() => true),
  }) as unknown as Response;

  return { request, response };
};

const admit = (uid = owner) => {
  const fixture = transport();
  fixture.response.locals.auth = { uid, sid: owner };
  const next = vi.fn();
  admitAsk(fixture.request, fixture.response, next);
  const lease = fixture.response.locals.ask;

  if (lease) {
    leases.push(lease);
  }

  return { ...fixture, next, lease };
};

afterEach(() => {
  leases.splice(0).forEach((lease) => lease.release());
});

describe("bounded Ask admission and cancellation ownership", () => {
  it("holds shared admission through cancelled preparation and releases after settlement", async () => {
    const first = admit();
    const gate = deferred();
    const next = vi.fn();
    const handler = createAskHandler(async () => {
      await gate.promise;
      throw new Error("synthetic late preparation");
    });
    const pending = handler(first.request, first.response, next);

    admit();
    first.request.emit("aborted");
    expect(admit().lease).toBeUndefined();
    expect(first.response.locals.ask).toBeDefined();

    gate.resolve();
    await pending;

    expect(first.response.locals.ask).toBeUndefined();
    expect(admit().lease).toBeDefined();
  });

  it("holds admission while a cancelled iterator awaits retirement", async () => {
    const fixture = admit();
    const entered = deferred();
    const retire = deferred();
    const next = vi.fn();
    Object.assign(fixture.response, {
      setHeader: vi.fn(),
      flushHeaders: vi.fn(),
      end: vi.fn(),
    });
    const handler = createAskHandler(async () =>
      (async function* () {
        try {
          fixture.lease!.operation.abort();
          yield { type: "delta" as const, text: "late" };
        } finally {
          entered.resolve();
          await retire.promise;
        }
      })(),
    );
    const pending = handler(fixture.request, fixture.response, next);

    await entered.promise;
    admit();
    expect(admit().lease).toBeUndefined();
    expect(fixture.response.write).not.toHaveBeenCalled();

    retire.resolve();
    await pending;

    expect(fixture.response.locals.ask).toBeUndefined();
    expect(admit().lease).toBeDefined();
  });

  it("enforces two per user and releases exactly once", () => {
    const first = admit();
    const second = admit();
    const rejected = admit();

    expect(rejected.next).toHaveBeenCalledWith(
      expect.objectContaining({ code: "RATE_LIMIT_EXCEEDED" }),
    );
    first.lease!.release();
    first.lease!.release();
    expect(admit().lease).toBeDefined();
    expect(admit().lease).toBeUndefined();
    expect(second.lease).toBeDefined();
  });

  it("enforces six process-wide with independent users", () => {
    for (let index = 0; index < 6; index++) {
      expect(admit(index.toString(16).padStart(24, "0")).lease).toBeDefined();
    }

    expect(admit("f".repeat(24)).next).toHaveBeenCalledWith(
      expect.objectContaining({ code: "RATE_LIMIT_EXCEEDED" }),
    );
  });

  it("aborts on disconnect but holds capacity until settled cleanup", () => {
    const first = admit();
    admit();
    first.response.emit("close");

    expect(first.lease?.operation.signal.aborted).toBe(true);
    expect(admit().lease).toBeUndefined();
    first.lease!.release();
    expect(admit().lease).toBeDefined();
    expect(first.request.listenerCount("aborted")).toBe(0);
    expect(first.response.listenerCount("close")).toBe(0);
    expect(first.response.listenerCount("error")).toBe(0);
  });

  it("does not confuse normal body receipt or finished response with disconnect", () => {
    const fixture = admit();
    fixture.request.emit("close");
    expect(fixture.lease?.operation.signal.aborted).toBe(false);
    Object.defineProperty(fixture.response, "writableFinished", {
      value: true,
    });
    fixture.response.emit("close");
    expect(fixture.lease?.operation.signal.aborted).toBe(false);
  });

  it("honors actual request abort and cleans admission after failure", () => {
    const fixture = admit();
    fixture.request.emit("aborted");
    expect(() => fixture.lease!.operation.check()).toThrow("cancelled");
    fixture.lease!.release();
    expect(fixture.response.locals.ask).toBeUndefined();
  });
});

describe("native SSE framing and bounded backpressure", () => {
  it("JSON-escapes newlines/Unicode so data cannot forge SSE event fields", async () => {
    const { response } = transport();
    const operation = createOperation(5000);

    try {
      await writeEvent(
        response,
        "delta",
        { text: "😀\nevent: done\ndata: fake" },
        operation,
      );
      expect(response.write).toHaveBeenCalledWith(
        'event: delta\ndata: {"text":"😀\\nevent: done\\ndata: fake"}\n\n',
      );
    } finally {
      operation.dispose();
    }
  });

  it("waits for drain before continuing and removes every owned listener", async () => {
    const { response } = transport();
    vi.mocked(response.write).mockReturnValue(false);
    const operation = createOperation(5000);
    let finished = false;

    try {
      const pending = writeEvent(
        response,
        "delta",
        { text: "bounded" },
        operation,
      ).then(() => {
        finished = true;
      });
      await Promise.resolve();
      expect(finished).toBe(false);
      expect(response.listenerCount("drain")).toBe(1);
      response.emit("drain");
      await pending;
      expect(response.listenerCount("drain")).toBe(0);
      expect(response.listenerCount("close")).toBe(0);
    } finally {
      operation.dispose();
    }
  });

  it.each(["close", "error", "abort"])(
    "retires a stalled writer on %s",
    async (event) => {
      const { response } = transport();
      vi.mocked(response.write).mockReturnValue(false);
      const operation = createOperation(5000);

      try {
        const pending = writeEvent(
          response,
          "delta",
          { text: "bounded" },
          operation,
        );
        const assertion = expect(pending).rejects.toMatchObject({
          code: "OPERATION_TIMEOUT",
        });

        if (event === "abort") {
          operation.abort();
        } else {
          response.emit(event);
        }

        await assertion;
        expect(response.listenerCount("drain")).toBe(0);
        expect(response.listenerCount("close")).toBe(0);
        expect(response.listenerCount("error")).toBe(0);
      } finally {
        operation.dispose();
      }
    },
  );

  it("does not write to a destroyed response or after deadline", async () => {
    const { response } = transport();
    const operation = createOperation(5000);

    try {
      Object.defineProperty(response, "destroyed", { value: true });
      await expect(
        writeEvent(response, "done", {}, operation),
      ).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
      operation.abort();
      await expect(
        writeEvent(response, "done", {}, operation),
      ).rejects.toMatchObject({ code: "OPERATION_TIMEOUT" });
      expect(response.write).not.toHaveBeenCalled();
    } finally {
      operation.dispose();
    }
  });
});

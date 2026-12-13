import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";

import type { Request, Response, NextFunction } from "express";
import { describe, expect, it, vi } from "vitest";

import {
  admitUpload,
  bufferUpload,
  releaseUpload,
} from "@middlewares/upload.middleware";

import env from "@constants/environment";

const exchange = (uid = "507f1f77bcf86cd799439011") => {
  const stream = new PassThrough();
  Object.assign(stream, {
    headers: {
      "content-type": "multipart/form-data; boundary=scope",
      "transfer-encoding": "chunked",
    },
    is: () => true,
    get: () => undefined,
  });
  const response = Object.assign(new EventEmitter(), {
    locals: { auth: { uid, sid: uid } },
    writableFinished: false,
  });

  return {
    req: stream as unknown as Request,
    res: response as unknown as Response,
    stream,
  };
};

const start = (item: ReturnType<typeof exchange>) => {
  const admitted = vi.fn();
  admitUpload(item.req, item.res, admitted as NextFunction);

  expect(admitted).toHaveBeenCalledWith();

  const buffered = vi.fn();
  bufferUpload(item.req, item.res, buffered as NextFunction);
  item.stream.write(
    '--scope\r\nContent-Disposition: form-data; name="file"; filename="source.txt"\r\nContent-Type: text/plain\r\n\r\npartial source',
  );

  return buffered;
};

describe("pre-buffer admission and actual Multer stream cancellation", () => {
  it("releases after a premature request close and actual Multer teardown", async () => {
    const item = exchange(),
      buffered = start(item);
    const competing = exchange(),
      denied = vi.fn();
    admitUpload(competing.req, competing.res, denied as NextFunction);

    expect(denied.mock.calls[0]?.[0]).toMatchObject({
      code: "RATE_LIMIT_EXCEEDED",
    });
    expect(buffered).not.toHaveBeenCalled();

    item.stream.destroy();
    await vi.waitFor(() => expect(buffered).toHaveBeenCalledOnce());

    expect(buffered.mock.calls[0]?.[0]).toMatchObject({ code: "BAD_REQUEST" });
    expect(item.res.locals.ingestion).toBeUndefined();

    const recovered = exchange(),
      next = vi.fn();
    admitUpload(recovered.req, recovered.res, next as NextFunction);

    expect(next).toHaveBeenCalledWith();

    releaseUpload(recovered.req, recovered.res);
  });
  it("destroys a stalled upload on its admission deadline and recovers", async () => {
    const previous = env.INGESTION.INGESTION_TIMEOUT_MS;
    env.INGESTION.INGESTION_TIMEOUT_MS = 20;
    const item = exchange();

    try {
      const buffered = start(item);
      await vi.waitFor(() => expect(buffered).toHaveBeenCalledOnce());

      expect(item.stream.destroyed).toBe(true);
      expect(item.res.locals.ingestion).toBeUndefined();
    } finally {
      item.stream.destroy();
      env.INGESTION.INGESTION_TIMEOUT_MS = previous;
    }
  });
  it("rejects an oversized declared request before buffering", () => {
    const item = exchange(),
      next = vi.fn();
    item.req.get = (() =>
      String(20 * 1024 * 1024 + 16385)) as unknown as Request["get"];
    admitUpload(item.req, item.res, next as NextFunction);

    expect(next.mock.calls[0]?.[0]).toMatchObject({ code: "FILE_TOO_LARGE" });
    expect(item.res.locals.ingestion).toBeUndefined();
  });
});

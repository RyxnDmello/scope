import { beforeEach, describe, it, expect, vi } from "vitest";

import connectMongo, { pingMongo } from "@config/mongo.config";

const mocks = vi.hoisted(() => ({
  command: vi.fn(),
  connect: vi.fn(),
  set: vi.fn(),
  connection: {
    readyState: 0,
    db: undefined as
      { admin: () => { command: ReturnType<typeof vi.fn> } } | undefined,
  },
}));
vi.mock("mongoose", () => ({
  default: {
    connection: mocks.connection,
    connect: mocks.connect,
    set: mocks.set,
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.connection.readyState = 0;
  mocks.connection.db = undefined;
  mocks.connect.mockImplementation(async () => {
    mocks.connection.readyState = 1;
    mocks.connection.db = { admin: () => ({ command: mocks.command }) };
  });
  mocks.command.mockImplementation(async (command) =>
    command.hello
      ? { isWritablePrimary: true, setName: "scope-rs" }
      : { ok: 1 },
  );
});
describe("replica-set readiness with a mocked driver", () => {
  it("enables transaction propagation and bounds connection/readiness operations", async () => {
    await connectMongo();
    expect(mocks.set).toHaveBeenCalledWith(
      "transactionAsyncLocalStorage",
      true,
    );
    expect(mocks.connect).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 5000,
        autoIndex: false,
        autoCreate: false,
        bufferCommands: false,
      }),
    );
    expect(mocks.command).toHaveBeenCalledWith({ ping: 1, maxTimeMS: 5000 });
    expect(mocks.command).toHaveBeenCalledWith({ hello: 1, maxTimeMS: 5000 });
    await connectMongo();
    expect(mocks.connect).toHaveBeenCalledOnce();
  });
  it.each([
    { isWritablePrimary: true },
    { isWritablePrimary: false, setName: "scope-rs" },
    { isWritablePrimary: true, setName: "" },
  ])("rejects non-ready replica set %j", async (hello) => {
    mocks.command.mockResolvedValue(hello);
    await expect(connectMongo()).rejects.toThrow(
      "MongoDB replica set is not ready",
    );
  });
  it("rejects disconnected readiness and propagates infrastructure failure", async () => {
    await expect(pingMongo()).rejects.toThrow("MongoDB unavailable");
    mocks.connect.mockRejectedValue(new Error("synthetic outage"));
    await expect(connectMongo()).rejects.toThrow("synthetic outage");
  });
});

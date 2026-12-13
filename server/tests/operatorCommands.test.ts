import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  connectMongo: vi.fn(),
  disconnect: vi.fn(),
  getCollections: vi.fn(),
  setupVectorCollection: vi.fn(),
  createCollection: vi.fn(),
  createIndexes: vi.fn(),
  diffIndexes: vi.fn(),
}));

vi.mock("mongoose", () => ({
  default: { disconnect: mocks.disconnect },
}));
vi.mock("@config/mongo.config", () => ({ default: mocks.connectMongo }));
vi.mock("@config/qdrant.config", () => ({
  default: { getCollections: mocks.getCollections },
}));
vi.mock("@services/vector.service", () => ({
  default: { setupVectorCollection: mocks.setupVectorCollection },
}));
vi.mock("@models/user.model", () => ({ default: mocks }));
vi.mock("@models/session.model", () => ({ default: mocks }));
vi.mock("@models/project.model", () => ({ default: mocks }));
vi.mock("@models/file.model", () => ({ default: mocks }));

beforeEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  process.exitCode = 0;
  mocks.diffIndexes.mockResolvedValue({ toCreate: [], toDrop: ["unrelated"] });
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  process.exitCode = 0;
});

describe("explicit operator command boundaries", () => {
  it("preserves additive model setup and leaves unrelated indexes alone", async () => {
    await import("../src/commands/setupDatabase.ts");

    expect(mocks.createCollection).toHaveBeenCalledTimes(4);
    expect(mocks.createIndexes).toHaveBeenCalledTimes(4);
    expect(mocks.disconnect).toHaveBeenCalledOnce();
    expect(process.exitCode).toBe(0);
  });

  it("fails safely and disconnects when MongoDB readiness fails", async () => {
    mocks.connectMongo.mockRejectedValue(new Error("synthetic-private-uri"));

    await import("../src/commands/setupDatabase.ts");

    expect(mocks.createCollection).not.toHaveBeenCalled();
    expect(mocks.disconnect).toHaveBeenCalledOnce();
    expect(process.exitCode).toBe(1);
    expect(console.error).toHaveBeenCalledWith(
      "MongoDB setup failed; check connectivity and index compatibility",
    );
  });

  it("rejects incomplete index setup", async () => {
    mocks.diffIndexes.mockResolvedValue({
      toCreate: [{ email: 1 }],
      toDrop: [],
    });

    await import("../src/commands/setupDatabase.ts");

    expect(process.exitCode).toBe(1);
    expect(mocks.disconnect).toHaveBeenCalledOnce();
  });

  it("runs vector setup only through the existing additive implementation", async () => {
    await import("../src/commands/setupVector.ts");

    expect(mocks.setupVectorCollection).toHaveBeenCalledOnce();
    expect(mocks.connectMongo).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(0);
  });

  it("reports vector incompatibility without exposing dependency details", async () => {
    mocks.setupVectorCollection.mockRejectedValue(
      new Error("synthetic-secret"),
    );

    await import("../src/commands/setupVector.ts");

    expect(process.exitCode).toBe(1);
    expect(console.error).toHaveBeenCalledWith(
      "Vector setup failed; check connectivity and compatibility",
    );
  });

  it("checks transport readiness without requiring or creating indexes", async () => {
    await import("../src/commands/waitForDependencies.ts");

    expect(mocks.connectMongo).toHaveBeenCalledOnce();
    expect(mocks.getCollections).toHaveBeenCalledOnce();
    expect(mocks.createCollection).not.toHaveBeenCalled();
    expect(mocks.setupVectorCollection).not.toHaveBeenCalled();
    expect(mocks.disconnect).toHaveBeenCalledOnce();
  });

  it("retries an unready dependency before explicit setup", async () => {
    mocks.getCollections.mockRejectedValueOnce(new Error("starting"));

    await import("../src/commands/waitForDependencies.ts");

    expect(mocks.getCollections).toHaveBeenCalledTimes(2);
    expect(mocks.connectMongo).toHaveBeenCalledTimes(2);
    expect(mocks.createIndexes).not.toHaveBeenCalled();
    expect(mocks.disconnect).toHaveBeenCalledOnce();
  });
});

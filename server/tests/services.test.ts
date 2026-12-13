import mongoose, { mongo, Types } from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

import User from "@models/user.model";
import Session from "@models/session.model";

import authService from "@services/auth.service";
import sessionService from "@services/session.service";

import * as encryption from "@utils/encryption";

import { isEmailDuplicate } from "@errors/MongooseError";

const uid = new Types.ObjectId("507f1f77bcf86cd799439011");
const sid = new Types.ObjectId("507f191e810c19729de860ea");
const registration = {
  name: "李",
  email: "a@example.com",
  password: " exact password here ",
};
const tokens = {
  accessToken: "synthetic-access",
  refreshToken: "synthetic-refresh",
};
const dbUser = new User({ _id: uid, ...registration }).toObject();
const dbSession = new Session({
  _id: sid,
  user: uid,
  token: "ab".repeat(32),
  expiresAt: new Date(Date.now() + 1000000),
  deletesAt: new Date(Date.now() + 2000000),
}).toObject();
const update = {
  acknowledged: true,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0,
  upsertedId: null,
};
const userQuery = (user: typeof dbUser | null) => {
  const query = User.findOne();
  vi.spyOn(query, "lean").mockResolvedValue(user);
  vi.spyOn(User, "findOne").mockReturnValue(query);
  vi.spyOn(User, "findById").mockReturnValue(query);
  return query;
};
const sessionQuery = (session: typeof dbSession | null) => {
  const query = Session.findOne();
  vi.spyOn(query, "lean").mockResolvedValue(session);
  vi.spyOn(Session, "findOne").mockReturnValue(query);
  return query;
};
beforeEach(() => {
  vi.spyOn(encryption, "hashPassword").mockResolvedValue("synthetic-hash");
  vi.spyOn(encryption, "verifyPassword").mockResolvedValue(true);
});
describe("functional auth/session orchestration with mocked persistence", () => {
  it("hashes before the transaction and creates user/session sequentially before returning", async () => {
    const events: string[] = [];
    const client = new mongo.MongoClient(
      "mongodb://127.0.0.1:1/scope_stage01_unused",
    );
    const offlineSession = client.startSession();
    vi.spyOn(encryption, "hashPassword").mockImplementation(async () => {
      events.push("hash");
      return "synthetic-hash";
    });
    vi.spyOn(mongoose.connection, "transaction").mockImplementation(
      async (callback) => {
        events.push("begin");
        const value = await callback(offlineSession);
        events.push("commit");
        return value;
      },
    );
    const save = vi
      .spyOn(User.prototype, "save")
      .mockImplementation(async function () {
        events.push("user");
        return this;
      });
    const create = vi
      .spyOn(sessionService, "create")
      .mockImplementation(async () => {
        events.push("session");
        return tokens;
      });
    const result = await authService.register(registration);
    expect(events).toEqual(["hash", "begin", "user", "session", "commit"]);
    expect(save).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledWith(result.user.id);
    expect(result).toMatchObject({
      user: { name: "李", email: registration.email },
      ...tokens,
    });
    expect(result.user).not.toHaveProperty("password");
    await offlineSession.endSession();
  });
  it("does not produce credentials after failed commit", async () => {
    vi.spyOn(mongoose.connection, "transaction").mockRejectedValue(
      new Error("commit failed"),
    );
    vi.spyOn(sessionService, "create");
    await expect(authService.register(registration)).rejects.toThrow(
      "commit failed",
    );
    expect(sessionService.create).not.toHaveBeenCalled();
  });
  it("maps only normalized email duplicate keys to 409", async () => {
    const transaction = vi.spyOn(mongoose.connection, "transaction");
    const duplicate = new mongo.MongoServerError({
      message: "private",
      code: 11000,
      keyPattern: { email: 1 },
    });
    transaction.mockRejectedValue(duplicate);
    await expect(authService.register(registration)).rejects.toMatchObject({
      code: "EMAIL_ALREADY_EXISTS",
    });
    const unrelated = new mongo.MongoServerError({
      message: "private",
      code: 11000,
      keyPattern: { token: 1 },
    });
    transaction.mockRejectedValue(unrelated);
    await expect(authService.register(registration)).rejects.toBe(unrelated);
    expect(isEmailDuplicate(unrelated)).toBe(false);
  });
  it("does not issue credentials when session creation fails inside the transaction", async () => {
    const client = new mongo.MongoClient(
      "mongodb://127.0.0.1:1/scope_stage01_unused",
    );
    const offlineSession = client.startSession();
    vi.spyOn(mongoose.connection, "transaction").mockImplementation(
      async (callback) => callback(offlineSession),
    );
    vi.spyOn(User.prototype, "save").mockImplementation(async function () {
      return this;
    });
    vi.spyOn(sessionService, "create").mockRejectedValue(
      new Error("session failed"),
    );
    await expect(authService.register(registration)).rejects.toThrow(
      "session failed",
    );
    await offlineSession.endSession();
    // This proves orchestration only; actual rollback belongs to Stage 02.
  });
  it("queries login password explicitly and returns a public DTO", async () => {
    userQuery(dbUser);
    vi.spyOn(sessionService, "create").mockResolvedValue(tokens);
    const result = await authService.login({
      email: registration.email,
      password: registration.password,
    });
    expect(User.findOne).toHaveBeenCalledWith(
      { email: registration.email },
      { _id: 1, name: 1, email: 1, password: 1 },
    );
    expect(encryption.verifyPassword).toHaveBeenCalledWith(
      registration.password,
      registration.password,
    );
    expect(result).toEqual({
      user: { id: uid.toHexString(), name: "李", email: registration.email },
      ...tokens,
    });
  });
  it("returns identical invalid-credential errors for missing user and wrong password", async () => {
    userQuery(null);
    await expect(authService.login(registration)).rejects.toMatchObject({
      message: "Invalid credentials",
      code: "INVALID_CREDENTIALS",
    });
    vi.restoreAllMocks();
    userQuery(dbUser);
    vi.spyOn(encryption, "verifyPassword").mockResolvedValue(false);
    await expect(authService.login(registration)).rejects.toMatchObject({
      message: "Invalid credentials",
      code: "INVALID_CREDENTIALS",
    });
  });
  it("returns current-user DTO and rejects absent user", async () => {
    const query = userQuery(dbUser);
    expect(await authService.auth(uid.toHexString())).toEqual({
      id: uid.toHexString(),
      name: "李",
      email: registration.email,
    });
    vi.mocked(query.lean).mockResolvedValue(null);
    await expect(authService.auth(uid.toHexString())).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });
  it("persists only a refresh hash with paired dates and serialized JWT IDs", async () => {
    const save = vi
      .spyOn(Session.prototype, "save")
      .mockImplementation(async function () {
        return this;
      });
    const result = await sessionService.create(uid.toHexString());
    const stored = save.mock.instances[0];
    expect(stored).toBeDefined();
    expect(stored?.token).toMatch(/^[a-f0-9]{64}$/);
    expect(stored?.token).not.toBe(result.refreshToken);
    expect(stored?.user.toHexString()).toBe(uid.toHexString());
    expect(stored!.deletesAt.getTime() - stored!.expiresAt.getTime()).toBe(
      1800000,
    );
  });
  it("rotates with exact session/user/hash and an update-time expiry predicate", async () => {
    sessionQuery(dbSession);
    userQuery(dbUser);
    const mutation = vi.spyOn(Session, "updateOne").mockResolvedValue(update);
    const result = await sessionService.refresh("old-refresh");
    expect(mutation).toHaveBeenCalledWith(
      {
        _id: sid,
        user: uid,
        token: expect.stringMatching(/^[a-f0-9]{64}$/),
        expiresAt: { $gt: expect.any(Date) },
      },
      {
        $set: {
          token: expect.stringMatching(/^[a-f0-9]{64}$/),
          expiresAt: expect.any(Date),
          deletesAt: expect.any(Date),
        },
      },
      { runValidators: true },
    );
    expect(result.user.id).toBe(uid.toHexString());
    expect(result.refreshToken).not.toBe("old-refresh");
    const changes = mutation.mock.calls[0]?.[1];
    expect(changes).toBeDefined();
  });
  it.each([
    [
      "unacknowledged",
      { ...update, acknowledged: false },
      "SERVICE_UNAVAILABLE",
    ],
    [
      "lost CAS",
      { ...update, matchedCount: 0, modifiedCount: 0 },
      "REFRESH_TOKEN_INVALID",
    ],
    ["no modification", { ...update, modifiedCount: 0 }, "SERVICE_UNAVAILABLE"],
  ])(
    "rejects rotation %s without returning tokens",
    async (_label, result, code) => {
      sessionQuery(dbSession);
      userQuery(dbUser);
      vi.spyOn(Session, "updateOne").mockResolvedValue(result);
      await expect(sessionService.refresh("old-refresh")).rejects.toMatchObject(
        { code },
      );
    },
  );
  it("rejects missing/expired refresh sessions and orphan users before mutation", async () => {
    const query = sessionQuery(null);
    const mutation = vi.spyOn(Session, "updateOne");
    await expect(sessionService.refresh("expired")).rejects.toMatchObject({
      code: "REFRESH_TOKEN_INVALID",
    });
    expect(Session.findOne).toHaveBeenCalledWith(
      { token: expect.any(String), expiresAt: { $gt: expect.any(Date) } },
      { _id: 1, user: 1 },
    );
    vi.mocked(query.lean).mockResolvedValue(dbSession);
    userQuery(null);
    await expect(sessionService.refresh("orphan")).rejects.toMatchObject({
      code: "REFRESH_TOKEN_INVALID",
    });
    expect(mutation).not.toHaveBeenCalled();
  });
  it("deletes only the current refresh hash and leaves invalid logout idempotent", async () => {
    const remove = vi
      .spyOn(Session, "deleteOne")
      .mockResolvedValue({ acknowledged: true, deletedCount: 0 });
    await authService.logout(undefined);
    expect(remove).not.toHaveBeenCalled();
    await authService.logout("current-token");
    expect(remove).toHaveBeenCalledWith({
      token: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
    remove.mockResolvedValue({ acknowledged: false, deletedCount: 0 });
    await expect(authService.logout("current-token")).rejects.toMatchObject({
      code: "SERVICE_UNAVAILABLE",
    });
    remove.mockRejectedValue(new Error("store failure"));
    await expect(authService.logout("current-token")).rejects.toThrow(
      "store failure",
    );
  });
});

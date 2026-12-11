import { ipKeyGenerator } from "express-rate-limit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";
import { Types, mongo } from "mongoose";

import {
  credentialsLimiter,
  sessionsLimiter,
} from "@middlewares/rateLimit.middleware";

import app from "@/app";

import authService from "@services/auth.service";
import { createAccessToken } from "@services/session/utils/token";

import Session from "@models/session.model";
import User from "@models/user.model";

import ApiError from "@errors/ApiError";

import env from "@constants/environment";

import { setCookie, cookieOptions } from "@utils/cookie";

import type { AuthResult } from "@type/auth";

import { pingMongo } from "@config/mongo.config";
import { pingQdrant } from "@config/qdrant.config";

vi.mock("@config/mongo.config", () => ({ pingMongo: vi.fn() }));
vi.mock("@config/qdrant.config", () => ({ pingQdrant: vi.fn() }));

const uid = new Types.ObjectId("507f1f77bcf86cd799439011");
const sid = new Types.ObjectId("507f191e810c19729de860ea");
const user = { id: uid.toHexString(), name: "李", email: "a@example.com" };
const result: AuthResult = {
  user,
  accessToken: "synthetic-access",
  refreshToken: "a".repeat(43),
};
const body = {
  name: " 李 ",
  email: " A@Example.com ",
  password: " exact password here ",
};
const cookie = async (value = result.refreshToken) => {
  const app = express();
  app.use(cookieParser(env.SECRET.REFRESH_TOKEN_COOKIE_SECRET));
  app.get("/", (_req, res) => {
    setCookie(res, env.SECRET.REFRESH_TOKEN_COOKIE, value);
    res.end();
  });
  const response = await request(app).get("/");
  const header: unknown = response.headers["set-cookie"];
  if (!Array.isArray(header) || typeof header[0] !== "string")
    throw new Error("Missing test cookie");
  return header[0].split(";")[0]!;
};
beforeEach(() => {
  const key = ipKeyGenerator("127.0.0.1");
  credentialsLimiter.resetKey(key);
  sessionsLimiter.resetKey(key);
  vi.mocked(pingMongo).mockResolvedValue(undefined);
  vi.mocked(pingQdrant).mockResolvedValue(undefined);
});
describe("HTTP adaptation using mocked service/store boundaries", () => {
  it("sets cookie and returns only public auth DTO after registration", async () => {
    const register = vi
      .spyOn(authService, "register")
      .mockResolvedValue(result);
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .send(body);
    expect(response.status).toBe(201);
    expect(response.body).toEqual({ user, accessToken: result.accessToken });
    expect(register).toHaveBeenCalledWith({
      ...body,
      name: "李",
      email: "a@example.com",
    });
    const header = response.headers["set-cookie"]?.[0];
    expect(header).toContain("HttpOnly");
    expect(header).toContain("SameSite=Strict");
    expect(header).toContain("Path=/");
    expect(header).toContain("Max-Age=604800");
    expect(header).not.toContain("Secure");
    expect(header).not.toContain("Domain=");
    expect(response.headers["access-control-allow-origin"]).toBe(
      env.GLOBAL.CLIENT_ORIGIN,
    );
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
  it("login consumes normalized parsed inputs and preserves exact password", async () => {
    const login = vi.spyOn(authService, "login").mockResolvedValue(result);
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .send({ email: body.email, password: " " });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ user, accessToken: result.accessToken });
    expect(login).toHaveBeenCalledWith({
      email: "a@example.com",
      password: " ",
    });
  });
  it.each(["register", "login", "refresh", "logout"])(
    "requires exact mutation origin for %s",
    async (route) => {
      for (const origin of [
        undefined,
        "http://evil.test",
        env.GLOBAL.CLIENT_ORIGIN + "/",
      ]) {
        let operation = request(app).post("/api/auth/" + route);
        if (origin) operation = operation.set("Origin", origin);
        const response = await operation.send({});
        expect(response.status).toBe(403);
        expect(response.body.code).toBe("FORBIDDEN");
      }
    },
  );
  it("handles preflight with explicit origin, methods and headers", async () => {
    const response = await request(app)
      .options("/api/auth/login")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "Authorization,Content-Type");
    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-methods"]).toBe(
      "GET,POST,PATCH,DELETE,OPTIONS",
    );
    expect(response.headers["access-control-allow-headers"]).toBe(
      "Authorization,Content-Type",
    );
  });
  it.each([
    "[]",
    "null",
    '"text"',
    '{"email":{"$ne":null},"password":"x"}',
    '{"email":"a@b.co","password":"x","owner":"x"}',
  ])("rejects malformed or invalid body %s", async (body) => {
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .set("Content-Type", "application/json")
      .send(body);
    expect([400, 422]).toContain(response.status);
    expect(Object.keys(response.body).sort()).toEqual(["code", "error"]);
  });
  it("bounds requests and normalizes parser errors without reflecting input", async () => {
    for (const body of [
      "{invalid-private-input",
      JSON.stringify({ password: "private".repeat(4000) }),
    ]) {
      const response = await request(app)
        .post("/api/auth/login")
        .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
        .set("Content-Type", "application/json")
        .send(body);
      expect(response.status).toBe(400);
      expect(response.body.code).toBe("BAD_REQUEST");
      expect(JSON.stringify(response.body)).not.toContain("private");
    }
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .type("form")
      .send("email=a");
    expect(response.status).toBe(400);
  });
  it("rejects injected refresh/logout identities, tokens and queries", async () => {
    for (const route of ["refresh", "logout"]) {
      for (const suffix of ["", "?userId=x", "?token[$ne]=x"]) {
        const response = await request(app)
          .post("/api/auth/" + route + suffix)
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
          .send(suffix ? {} : { token: "x" });
        expect(response.status).toBe(422);
      }
      expect(
        (
          await request(app)
            .post("/api/auth/" + route)
            .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
            .type("text")
            .send("private")
        ).status,
      ).toBe(400);
    }
  });
  it("accepts only signed refresh cookies and rotates after service success", async () => {
    const refresh = vi.spyOn(authService, "refresh").mockResolvedValue(result);
    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .set("Cookie", await cookie())
      .send({});
    expect(response.status).toBe(200);
    expect(refresh).toHaveBeenCalledWith(result.refreshToken);
    expect(response.body).toEqual({ user, accessToken: result.accessToken });
    for (const header of [
      "scope_refresh=unsigned",
      (await cookie()) + "tampered",
    ]) {
      const invalid = await request(app)
        .post("/api/auth/refresh")
        .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
        .set("Cookie", header);
      expect(invalid.status).toBe(401);
      expect(invalid.body.code).toBe("REFRESH_TOKEN_INVALID");
    }
  });
  it("does not clear a winning refresh cookie on a losing rotation", async () => {
    vi.spyOn(authService, "refresh").mockRejectedValue(
      new ApiError("Invalid session", "REFRESH_TOKEN_INVALID"),
    );
    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .set("Cookie", await cookie());
    expect(response.status).toBe(401);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });
  it("logs out with matching cookie attributes and supports missing cookies", async () => {
    const logout = vi.spyOn(authService, "logout").mockResolvedValue(undefined);
    for (const token of [undefined, await cookie()]) {
      let operation = request(app)
        .post("/api/auth/logout")
        .set("Origin", env.GLOBAL.CLIENT_ORIGIN);
      if (token) operation = operation.set("Cookie", token);
      const response = await operation;
      expect(response.status).toBe(204);
      expect(response.text).toBe("");
      const header = response.headers["set-cookie"]?.[0];
      expect(header).toContain("Path=/");
      expect(header).toContain("HttpOnly");
      expect(header).toContain("SameSite=Strict");
      expect(header).not.toContain("Max-Age=");
    }
    expect(logout).toHaveBeenLastCalledWith(result.refreshToken);
    expect(cookieOptions).toMatchObject({
      signed: true,
      secure: false,
      path: "/",
    });
  });
  it("does not claim logout success or clear cookies on datastore failure", async () => {
    vi.spyOn(authService, "logout").mockRejectedValue(
      new mongo.MongoNetworkError("private-connection-detail"),
    );
    const response = await request(app)
      .post("/api/auth/logout")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .set("Cookie", await cookie());
    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      error: "Service unavailable",
      code: "SERVICE_UNAVAILABLE",
    });
    expect(response.headers["set-cookie"]).toBeUndefined();
  });
  it("checks active session/user binding before current-user service", async () => {
    const session = vi.spyOn(Session, "exists").mockResolvedValue({ _id: sid });
    vi.spyOn(User, "exists").mockResolvedValue({ _id: uid });
    const auth = vi.spyOn(authService, "auth").mockResolvedValue(user);
    const response = await request(app)
      .get("/api/auth")
      .auth(await createAccessToken(user.id, sid.toHexString()), {
        type: "bearer",
      });
    expect(response.status).toBe(200);
    expect(response.body).toEqual(user);
    expect(session).toHaveBeenCalledWith({
      _id: sid.toHexString(),
      user: user.id,
      expiresAt: { $gt: expect.any(Date) },
    });
    expect(auth).toHaveBeenCalledWith(user.id);
  });
  it("rejects missing, malformed, revoked, expired and mismatched sessions", async () => {
    vi.spyOn(Session, "exists").mockResolvedValue(null);
    const auth = vi.spyOn(authService, "auth");
    for (const value of [
      undefined,
      "Basic invalid",
      "Bearer malformed",
      "Bearer a,b",
      "Bearer " + (await createAccessToken(user.id, sid.toHexString())),
    ]) {
      let operation = request(app).get("/api/auth");
      if (value) operation = operation.set("Authorization", value);
      expect((await operation).status).toBe(401);
    }
    expect(auth).not.toHaveBeenCalled();
  });
  it("rejects orphaned users and preserves database failure semantics", async () => {
    const session = vi.spyOn(Session, "exists").mockResolvedValue({ _id: sid });
    vi.spyOn(User, "exists").mockResolvedValue(null);
    const token = await createAccessToken(user.id, sid.toHexString());
    expect(
      (await request(app).get("/api/auth").auth(token, { type: "bearer" }))
        .status,
    ).toBe(401);
    session.mockRejectedValue(new mongo.MongoNetworkError("private"));
    expect(
      (await request(app).get("/api/auth").auth(token, { type: "bearer" }))
        .status,
    ).toBe(503);
  });
  it("uses one credential limiter across login/register", async () => {
    vi.spyOn(authService, "login").mockRejectedValue(
      new ApiError("Invalid credentials", "INVALID_CREDENTIALS"),
    );
    for (let index = 0; index < 10; index++) {
      expect(
        (
          await request(app)
            .post("/api/auth/login")
            .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
            .send({ email: "a@b.co", password: "x" })
        ).status,
      ).toBe(401);
    }
    const response = await request(app)
      .post("/api/auth/register")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .send(body);
    expect(response.status).toBe(429);
    expect(response.body.code).toBe("RATE_LIMIT_EXCEEDED");
  });
  it("keeps session limiter separate and bounds it at 60 attempts", async () => {
    vi.spyOn(authService, "logout").mockResolvedValue(undefined);
    for (let index = 0; index < 60; index++) {
      expect(
        (
          await request(app)
            .post("/api/auth/logout")
            .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
        ).status,
      ).toBe(204);
    }
    expect(
      (
        await request(app)
          .post("/api/auth/refresh")
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      ).status,
    ).toBe(429);
    expect(
      (
        await request(app)
          .post("/api/auth/login")
          .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
          .send({})
      ).status,
    ).toBe(422);
  });
  it("keeps unknown errors and retired endpoints safe", async () => {
    vi.spyOn(authService, "login").mockRejectedValue(
      new Error("private-credentials"),
    );
    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", env.GLOBAL.CLIENT_ORIGIN)
      .send({ email: "a@b.co", password: "x" });
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: "An unexpected error occurred",
      code: "INTERNAL_SERVER_ERROR",
    });
    for (const path of [
      "/missing",
      "/api/auth/verify/id",
      "/api/auth/verify/id/resend",
    ]) {
      const missing = await request(app).post(path);
      expect(missing.status).toBe(404);
      expect(missing.body).toEqual({
        error: "Route not found",
        code: "NOT_FOUND",
      });
      expect(missing.headers["content-type"]).toContain("application/json");
    }
  });
  it("reports health success and either dependency failure without storage claims", async () => {
    expect((await request(app).get("/api/health")).body).toEqual({
      status: "healthy",
      services: { mongodb: "connected", qdrant: "connected" },
    });
    vi.mocked(pingMongo).mockRejectedValue(new Error("private"));
    expect((await request(app).get("/api/health")).status).toBe(503);
    vi.mocked(pingMongo).mockResolvedValue(undefined);
    vi.mocked(pingQdrant).mockRejectedValue(new Error("private"));
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(503);
    expect(response.body.code).toBe("SERVICE_UNAVAILABLE");
  });
});

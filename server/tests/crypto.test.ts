import { createHmac } from "node:crypto";

import { SignJWT, decodeJwt } from "jose";
import { describe, it, expect } from "vitest";

import env from "@constants/environment";

import {
  hashPassword,
  verifyPassword,
  hashToken,
  verifyToken as verifyHash,
} from "@utils/encryption";
import { generateBytes } from "@utils/generator";
import { createToken, isObjectId } from "@utils/token";

import {
  createAccessToken,
  verifyAccessToken,
} from "@services/session/utils/token";

const uid = "507f1f77bcf86cd799439011";
const sid = "507f191e810c19729de860ea";
const now = () => Math.floor(Date.now() / 1000);
const payload = () => ({
  sub: uid,
  sid,
  jti: "synthetic-jti",
  iat: now(),
  exp: now() + 900,
  iss: "scope-api",
  aud: "scope-client",
});
const sign = (
  claims: Record<string, unknown>,
  alg = "HS512",
  key = env.SECRET.ACCESS_TOKEN_SECRET,
) =>
  new SignJWT(claims)
    .setProtectedHeader({ alg })
    .sign(Buffer.from(key, "utf8"));
describe("real credential primitives", () => {
  it("uses approved Argon2id parameters and exact Unicode/whitespace password", async () => {
    const password = "  密碼 😀 Exact password  ";
    const hash = await hashPassword(password);
    expect(hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(await verifyPassword(password, hash)).toBe(true);
    expect(await verifyPassword(password.trim(), hash)).toBe(false);
    expect(await verifyPassword(password.normalize("NFKC") + "x", hash)).toBe(
      false,
    );
  });
  it("generates random opaque tokens and HMACs with decoded secret bytes", () => {
    const token = generateBytes();
    expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(generateBytes()).not.toBe(token);
    const digest = hashToken(token, env.SECRET.REFRESH_TOKEN_SECRET);
    expect(digest).toBe(
      createHmac("sha256", Buffer.from(env.SECRET.REFRESH_TOKEN_SECRET, "hex"))
        .update(token)
        .digest("hex"),
    );
    expect(verifyHash(token, digest, env.SECRET.REFRESH_TOKEN_SECRET)).toBe(
      true,
    );
    expect(
      verifyHash(token + "x", digest, env.SECRET.REFRESH_TOKEN_SECRET),
    ).toBe(false);
    expect(verifyHash(token, "invalid", env.SECRET.REFRESH_TOKEN_SECRET)).toBe(
      false,
    );
  });
  it.each([0, 31, 129, 32.5, NaN])("rejects invalid byte counts %s", (size) =>
    expect(() => generateBytes(size)).toThrow(),
  );
  it("issues signed tokens with serialized identities, NumericDates and distinct jti", async () => {
    const token = await createAccessToken(uid, sid);
    const claims = await verifyAccessToken(token);
    expect(claims).toMatchObject({
      sub: uid,
      sid,
      iss: "scope-api",
      aud: "scope-client",
    });
    expect(claims.exp - claims.iat).toBe(900);
    expect(claims.jti).not.toBe(uid);
    expect(decodeJwt(await createAccessToken(uid, sid)).jti).not.toBe(
      claims.jti,
    );
  });
  it.each([
    "ABCDEF123456789012345678",
    "invalid",
    "",
    "507f1f77bcf86cd799439011x",
    null,
    { $ne: null },
  ])("rejects noncanonical ObjectId %j", (value) =>
    expect(isObjectId(value)).toBe(false),
  );
  it("rejects malformed signing identities", async () => {
    await expect(
      createToken(
        { sub: "bad", sid, exp: 900, iss: "scope-api", aud: "scope-client" },
        env.SECRET.ACCESS_TOKEN_SECRET,
      ),
    ).rejects.toThrow();
  });
  it.each([
    ["wrong issuer", { iss: "foreign" }],
    ["wrong audience", { aud: "foreign" }],
    ["noncanonical user", { sub: uid.toUpperCase() }],
    ["invalid session", { sid: "bad" }],
    ["noninteger iat", { iat: 1.5 }],
    ["future iat", { iat: now() + 60 }],
    ["empty jti", { jti: "" }],
    ["nonnumeric exp", { exp: "later" }],
    ["expiry before issued", { iat: now() - 5, exp: now() - 10 }],
  ])("rejects %s", async (_label, changes) => {
    await expect(
      verifyAccessToken(await sign({ ...payload(), ...changes })),
    ).rejects.toThrow();
  });
  it.each(["sub", "sid", "iat", "exp", "jti"])(
    "requires claim %s",
    async (claim) => {
      const claims: Record<string, unknown> = payload();
      delete claims[claim];
      await expect(verifyAccessToken(await sign(claims))).rejects.toMatchObject(
        { code: "UNAUTHORIZED" },
      );
    },
  );
  it("rejects expired, malformed, wrong algorithm and signature", async () => {
    await expect(
      verifyAccessToken(
        await sign({ ...payload(), iat: now() - 100, exp: now() - 1 }),
      ),
    ).rejects.toMatchObject({ code: "ACCESS_TOKEN_EXPIRED" });
    for (const token of [
      "malformed",
      await sign(payload(), "HS256"),
      await sign(payload(), "HS512", "04".repeat(64)),
    ]) {
      await expect(verifyAccessToken(token)).rejects.toMatchObject({
        code: "UNAUTHORIZED",
      });
    }
  });
});

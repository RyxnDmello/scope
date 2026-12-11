import { SignJWT, jwtVerify } from "jose";

import { generateUUID } from "./generator.ts";

export const ALGORITHM = "HS512";

/**
 * Narrows an unknown boundary identifier to a lowercase 24-hex ObjectId string.
 */
export const isObjectId = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9]{24}$/.test(value);

/**
 * Defines validated access claims bound to a canonical user and session.
 */
export interface TokenPayload {
  sub: string;
  sid: string;
  jti: string;
  iat: number;
  exp: number;
  iss: string;
  aud: string;
}

export type SignPayload = Omit<TokenPayload, "jti" | "iat">;

/**
 * Signs HS512 access claims using UTF-8 key material.
 *
 * @param payload - Valid user/session claims and token lifetime in seconds.
 * @param secret - The UTF-8 signing key.
 * @returns The signed JWT and generated token identifier.
 * @throws An error for invalid identity claims or signing failures.
 */
export const createToken = async (payload: SignPayload, secret: string) => {
  if (
    !isObjectId(payload.sub) ||
    !isObjectId(payload.sid) ||
    payload.exp <= 0
  ) {
    throw new Error("Invalid token claims");
  }

  const iat = Math.floor(Date.now() / 1000);
  const jti = generateUUID(true);

  const token = await new SignJWT({ sid: payload.sid })
    .setProtectedHeader({ alg: ALGORITHM, typ: "JWT" })
    .setSubject(payload.sub)
    .setIssuer(payload.iss)
    .setAudience(payload.aud)
    .setJti(jti)
    .setIssuedAt(iat)
    .setExpirationTime(iat + payload.exp)
    .sign(Buffer.from(secret, "utf8"));

  return { token, jti };
};

/**
 * Verifies algorithm, signature, issuer, audience and temporal identity claims.
 *
 * @param token - The signed access JWT.
 * @param secret - The UTF-8 verification key.
 * @param issuer - The required issuer.
 * @param audience - The required audience.
 * @returns Validated user/session claims.
 * @throws An error when any required JWT contract fails.
 */
export const verifyToken = async (
  token: string,
  secret: string,
  issuer: string,
  audience: string,
): Promise<TokenPayload> => {
  const { payload } = await jwtVerify(token, Buffer.from(secret, "utf8"), {
    algorithms: [ALGORITHM],
    issuer,
    audience,
    requiredClaims: ["sub", "sid", "iat", "exp", "jti"],
  });

  if (
    !isObjectId(payload.sub) ||
    !isObjectId(payload.sid) ||
    typeof payload.jti !== "string" ||
    payload.jti.length === 0 ||
    !Number.isInteger(payload.iat) ||
    !Number.isInteger(payload.exp) ||
    typeof payload.iat !== "number" ||
    typeof payload.exp !== "number" ||
    payload.iat > Math.floor(Date.now() / 1000) ||
    payload.exp <= payload.iat ||
    payload.iss !== issuer ||
    payload.aud !== audience
  ) {
    throw new Error("Invalid token claims");
  }

  return {
    sub: payload.sub,
    sid: payload.sid,
    jti: payload.jti,
    iat: payload.iat,
    exp: payload.exp,
    iss: issuer,
    aud: audience,
  };
};

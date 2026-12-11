import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { createServer, connect } from "node:net";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";
import { parse } from "dotenv";
import { SignJWT, decodeJwt } from "jose";
import cookieParser from "cookie-parser";
import argon2 from "argon2";

/**
 * Runs approved, isolated server acceptance against existing loopback stores.
 * Refuses unknown database ownership and removes only ledgered synthetic records.
 * Does not start/stop Docker resources, edit private files or call providers.
 */
const cwd = fileURLToPath(new URL("../", import.meta.url));
const root = new URL("../../", import.meta.url);
const privateFiles = [".env", "server/.env", "client/.env"];
const digest = async (path) =>
  createHash("sha256")
    .update(await readFile(new URL(path, root)))
    .digest("hex");
const privateBefore = await Promise.all(privateFiles.map(digest));
const settings = parse(await readFile(new URL("../.env", import.meta.url)));
const uri = new URL(settings.MONGODB_URI);
assert.equal(
  uri.hostname,
  "127.0.0.1",
  "Only the approved loopback MongoDB target is allowed",
);
assert.equal(uri.port || "27017", "27017");
assert.equal(uri.searchParams.get("directConnection"), "true");
assert.equal(new URL(settings.QDRANT_URL).origin, "http://127.0.0.1:6333");
uri.pathname = "/scope_a01_acceptance";
const runtime = {
  ...process.env,
  ...settings,
  NODE_ENV: "development",
  HOST: "127.0.0.1",
  MONGODB_URI: uri.href,
  CLIENT_ORIGIN: "*",
  COOKIE_SECURE: "false",
};
const runId = Date.now().toString(36);
const ledger = {
  runId,
  database: "scope_a01_acceptance",
  emails: [],
  userIds: [],
  sessionIds: [],
  checks: [],
};
const directory = new URL("../../.stage01/", import.meta.url);
await mkdir(directory, { recursive: true });
const save = () =>
  writeFile(
    new URL(`stage02-${runId}.json`, directory),
    JSON.stringify(ledger, null, 2),
  );
const check = async (name, operation) => {
  ledger.activeCheck = name;
  await save();
  await operation();
  delete ledger.activeCheck;
  ledger.checks.push(name);
  await save();
  console.info(`PASS ${name}`);
};
const syntheticEmail = async (label) => {
  const email = `a01-${runId}-${label}@example.com`;
  assert.equal(
    await mongoose.connection.db.collection("users").countDocuments({ email }),
    0,
  );
  ledger.emails.push(email);
  await save();
  return email;
};
const password = "  Scope synthetic 密碼 exact password  ";
const children = new Set();
const proxies = [];
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const freePorts = [];
for (let port = 8081; port <= 8090 && freePorts.length < 3; port++) {
  const available = await new Promise((resolve) => {
    const probe = createServer();
    probe.once("error", () => resolve(false));
    probe.listen(port, "127.0.0.1", () => probe.close(() => resolve(true)));
  });
  if (available) freePorts.push(port);
}
assert.equal(freePorts.length, 3, "Three isolated loopback ports required");
const [primaryPort, productionPort, outagePort] = freePorts;
ledger.ports = freePorts;
const request = async (port, path, options = {}) => {
  const { body, headers, ...rest } = options;
  const response = await fetch(`http://127.0.0.1:${port}/api${path}`, {
    ...rest,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(16000),
  });
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    body: text ? JSON.parse(text) : null,
  };
};
const stop = async (child) => {
  if (!child || !children.has(child)) return;
  if (child.exitCode === null) {
    if (process.platform === "win32") {
      try {
        execFileSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
          stdio: "ignore",
        });
      } catch {
        /* Already exited. */
      }
    } else child.kill("SIGTERM");
    await Promise.race([
      new Promise((resolve) => child.once("exit", resolve)),
      delay(2000),
    ]);
  }
  children.delete(child);
};
const launch = async (mode, port, overrides = {}) => {
  const args =
    mode === "dev"
      ? [
          "node_modules/nodemon/bin/nodemon.js",
          "--watch",
          "src",
          "--ext",
          "ts",
          "--exec",
          "node --import tsx",
          "src/server.ts",
        ]
      : ["dist/server.js"];
  const command =
    mode === "dev" && process.platform === "win32"
      ? process.env.ComSpec
      : process.execPath;
  const commandArgs =
    mode === "dev" && process.platform === "win32"
      ? ["/d", "/s", "/c", "npm run dev"]
      : args;
  const child = spawn(command, commandArgs, {
    cwd,
    env: { ...runtime, PORT: String(port), ...overrides },
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  children.add(child);
  child.output = "";
  for (const stream of [child.stdout, child.stderr])
    stream.on("data", (chunk) => {
      child.output += chunk.toString();
    });
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null)
      throw new Error(`Owned ${mode} process failed before readiness`);
    try {
      if ((await request(port, "/health")).status === 200) return child;
    } catch {
      /* Wait for bounded startup. */
    }
    await delay(250);
  }
  throw new Error(`Owned ${mode} process readiness timed out`);
};
const pair = (response) => response.headers.get("set-cookie").split(";")[0];
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const register = async (port, label) => {
  const email = await syntheticEmail(label);
  const result = await request(port, "/auth/register", {
    method: "POST",
    body: {
      name: "  Synthetic User  ",
      email: ` ${email.toUpperCase()} `,
      password,
    },
  });
  assert.equal(result.status, 201);
  ledger.userIds.push(result.body.user.id);
  ledger.sessionIds.push(decodeJwt(result.body.accessToken).sid);
  await save();
  return {
    ...result,
    email,
    cookie: pair(result),
    token: result.body.accessToken,
  };
};
const proxy = async (host, port) => {
  const sockets = new Set();
  const state = { blocked: false };
  const server = createServer((incoming) => {
    if (state.blocked) return incoming.destroy();
    const outgoing = connect(port, host);
    for (const socket of [incoming, outgoing]) {
      sockets.add(socket);
      socket.on("close", () => sockets.delete(socket));
      socket.on("error", () => {
        incoming.destroy();
        outgoing.destroy();
      });
    }
    incoming.pipe(outgoing).pipe(incoming);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const result = {
    port: server.address().port,
    block: () => {
      state.blocked = true;
      for (const socket of sockets) socket.destroy();
    },
    restore: () => {
      state.blocked = false;
    },
    close: async () => {
      for (const socket of sockets) socket.destroy();
      await new Promise((resolve) => server.close(resolve));
    },
  };
  proxies.push(result);
  return result;
};
let ownedDatabase = false;
let main;
let production;
let outage;
let normalBefore;
let qdrantBefore;
try {
  await mongoose.connect(uri.href, {
    autoIndex: false,
    autoCreate: false,
    serverSelectionTimeoutMS: 5000,
  });
  const existing = await mongoose.connection.db.listCollections().toArray();
  if (existing.length > 0) {
    const records = (await readdir(directory)).filter((name) =>
      /^stage02-[a-z0-9]+\.json$/.test(name),
    );
    const ledgers = await Promise.all(
      records.map(async (name) =>
        JSON.parse(await readFile(new URL(name, directory), "utf8")),
      ),
    );
    assert(
      ledgers.some(
        (record) =>
          record.database === "scope_a01_acceptance" &&
          record.cleanup?.usersRemaining === 0 &&
          record.cleanup?.sessionsRemaining === 0,
      ),
      "Existing acceptance database requires a prior cleanup ledger",
    );
    assert(
      existing.every((entry) => ["users", "sessions"].includes(entry.name)),
      "Unknown acceptance collection",
    );
    for (const name of ["users", "sessions"])
      assert.equal(
        await mongoose.connection.db.collection(name).countDocuments({}),
        0,
        "Acceptance database must contain no existing documents",
      );
  }

  ownedDatabase = true;
  await save();
  const normal = mongoose.connection
    .getClient()
    .db(new URL(settings.MONGODB_URI).pathname.slice(1));
  const snapshot = async () => {
    const names = (await normal.listCollections().toArray())
      .map((entry) => entry.name)
      .sort();
    const result = [];
    for (const name of names) {
      const collection = normal.collection(name);
      const documents = await collection.find({}).sort({ _id: 1 }).toArray();
      const indexes = await collection.listIndexes().toArray();
      result.push({
        name,
        count: documents.length,
        digest: createHash("sha256")
          .update(JSON.stringify(documents))
          .digest("hex"),
        indexes,
      });
    }
    return result;
  };
  normalBefore = await snapshot();
  qdrantBefore = await (
    await fetch(`${settings.QDRANT_URL}/collections`)
  ).json();
  ledger.normalBaseline = normalBefore.map(({ name, count }) => ({
    name,
    count,
  }));
  ledger.qdrantBaseline = qdrantBefore.result.collections;
  const setup = spawn(
    process.execPath,
    ["--import", "tsx", "scripts/setupDatabase.ts"],
    { cwd, env: runtime, windowsHide: true, stdio: "ignore" },
  );
  assert.equal(
    await new Promise((resolve) => setup.once("exit", resolve)),
    0,
    "Explicit database setup failed",
  );
  await check(
    "replica-set primary and actual unique/owner/TTL indexes",
    async () => {
      const hello = await mongoose.connection.db.admin().command({ hello: 1 });
      assert.equal(hello.isWritablePrimary, true);
      assert.equal(typeof hello.setName, "string");
      const users = await mongoose.connection.db
        .collection("users")
        .listIndexes()
        .toArray();
      const sessions = await mongoose.connection.db
        .collection("sessions")
        .listIndexes()
        .toArray();
      assert(users.some((index) => index.key.email === 1 && index.unique));
      assert(sessions.some((index) => index.key.token === 1 && index.unique));
      assert(sessions.some((index) => index.key.user === 1));
      assert(
        sessions.some(
          (index) =>
            index.key.deletesAt === 1 && index.expireAfterSeconds === 0,
        ),
      );
      ledger.replicaSet = hello.setName;
      ledger.indexes = { users, sessions };
    },
  );
  main = await launch("dev", primaryPort);
  await check("nodemon TypeScript entry point and restart", async () => {
    const before = (main.output.match(/Scope API Active/g) || []).length;
    main.stdin.write("rs\n");
    for (
      let n = 0;
      n < 100 &&
      (main.output.match(/Scope API Active/g) || []).length <= before;
      n++
    )
      await delay(200);
    assert((main.output.match(/Scope API Active/g) || []).length > before);
    assert.equal((await request(primaryPort, "/health")).status, 200);
  });
  const account = await register(primaryPort, "native");
  await check(
    "native registration, normalized DTO, Argon2id and HMAC at rest",
    async () => {
      assert.deepEqual(Object.keys(account.body).sort(), [
        "accessToken",
        "user",
      ]);
      assert.deepEqual(Object.keys(account.body.user).sort(), [
        "email",
        "id",
        "name",
      ]);
      assert.equal(account.body.user.email, account.email);
      assert.equal(account.body.user.name, "Synthetic User");
      assert.match(account.body.user.id, /^[a-f0-9]{24}$/);
      const user = await mongoose.connection.db
        .collection("users")
        .findOne({ email: account.email });
      assert.match(user.password, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
      assert(await argon2.verify(user.password, password));
      assert.equal(await argon2.verify(user.password, password.trim()), false);
      const signed = decodeURIComponent(
        account.cookie.slice(account.cookie.indexOf("=") + 1),
      );
      const raw = cookieParser.signedCookie(
        signed,
        settings.REFRESH_TOKEN_COOKIE_SECRET,
      );
      assert.match(raw, /^[A-Za-z0-9_-]{43}$/);
      const { createHmac } = await import("node:crypto");
      const hash = createHmac(
        "sha256",
        Buffer.from(settings.REFRESH_TOKEN_SECRET, "hex"),
      )
        .update(raw)
        .digest("hex");
      const session = await mongoose.connection.db
        .collection("sessions")
        .findOne({ user: user._id });
      assert.equal(session.token, hash);
      assert.notEqual(session.token, raw);
      const header = account.headers.get("set-cookie");
      for (const attribute of [
        "HttpOnly",
        "SameSite=Strict",
        "Path=/",
        `Max-Age=${settings.REFRESH_TOKEN_EXPIRY}`,
      ])
        assert(header.includes(attribute));
      assert.equal(header.includes("Secure"), false);
      assert.equal(
        (
          await request(primaryPort, "/auth", {
            headers: bearer(account.token),
          })
        ).status,
        200,
      );
    },
  );
  await check(
    "exact-password native login and invalid credentials",
    async () => {
      assert.equal(
        (
          await request(primaryPort, "/auth/login", {
            method: "POST",
            body: { email: account.email, password: password.trim() },
          })
        ).status,
        401,
      );
      const login = await request(primaryPort, "/auth/login", {
        method: "POST",
        body: { email: account.email, password },
      });
      assert.equal(login.status, 200);
      assert.equal(
        (
          await request(primaryPort, "/auth", {
            headers: bearer(login.body.accessToken),
          })
        ).status,
        200,
      );
    },
  );
  await check(
    "duplicate registration concurrency commits one user and session",
    async () => {
      const email = await syntheticEmail("race");
      const results = await Promise.all(
        [email, ` ${email.toUpperCase()} `].map((value) =>
          request(primaryPort, "/auth/register", {
            method: "POST",
            body: { name: "Race User", email: value, password },
          }),
        ),
      );
      assert.deepEqual(
        results.map((result) => result.status).sort(),
        [201, 409],
      );
      const user = await mongoose.connection.db
        .collection("users")
        .findOne({ email });
      ledger.userIds.push(user._id.toHexString());
      await save();
      assert.equal(
        await mongoose.connection.db
          .collection("users")
          .countDocuments({ email }),
        1,
      );
      assert.equal(
        await mongoose.connection.db
          .collection("sessions")
          .countDocuments({ user: user._id }),
        1,
      );
    },
  );
  await check(
    "single-use refresh concurrency, replay, logout revocation and idempotence",
    async () => {
      const results = await Promise.all(
        [1, 2].map(() =>
          request(primaryPort, "/auth/refresh", {
            method: "POST",
            headers: { Cookie: account.cookie },
          }),
        ),
      );
      assert.deepEqual(
        results.map((result) => result.status).sort(),
        [200, 401],
      );
      const winner = results.find((result) => result.status === 200);
      assert.equal(
        (
          await request(primaryPort, "/auth/refresh", {
            method: "POST",
            headers: { Cookie: account.cookie },
          })
        ).status,
        401,
      );
      assert.equal(
        (
          await request(primaryPort, "/auth", {
            headers: bearer(winner.body.accessToken),
          })
        ).status,
        200,
      );
      const rotated = await request(primaryPort, "/auth/refresh", {
        method: "POST",
        headers: { Cookie: pair(winner) },
      });
      assert.equal(rotated.status, 200);
      const logout = await request(primaryPort, "/auth/logout", {
        method: "POST",
        headers: { Cookie: pair(rotated) },
      });
      assert.equal(logout.status, 204);
      assert(
        logout.headers.get("set-cookie").includes("Expires=Thu, 01 Jan 1970"),
      );
      assert.equal(
        (
          await request(primaryPort, "/auth", {
            headers: bearer(rotated.body.accessToken),
          })
        ).status,
        401,
      );
      for (const headers of [
        {},
        { Cookie: `${settings.REFRESH_TOKEN_COOKIE}=tampered` },
        { Cookie: pair(rotated) },
      ])
        assert.equal(
          (
            await request(primaryPort, "/auth/logout", {
              method: "POST",
              headers,
            })
          ).status,
          204,
        );
    },
  );
  await stop(main);
  main = await launch("compiled", primaryPort);
  const valid = await register(primaryPort, "claims");
  await check(
    "compiled native runtime rejects invalid JWTs and session bindings",
    async () => {
      const claims = decodeJwt(valid.token);
      const cases = [
        { ...claims, exp: claims.iat - 1 },
        { ...claims, sub: "invalid-id" },
        { ...claims, sid: new mongoose.Types.ObjectId().toHexString() },
        { ...claims, sub: new mongoose.Types.ObjectId().toHexString() },
        { ...claims, iss: "wrong" },
        { ...claims, aud: "wrong" },
        { ...claims, iat: claims.exp + 60 },
        { ...claims, jti: "" },
      ];
      for (const claim of cases) {
        const token = await new SignJWT(claim)
          .setProtectedHeader({ alg: "HS512" })
          .sign(Buffer.from(settings.ACCESS_TOKEN_SECRET, "utf8"));
        assert.equal(
          (await request(primaryPort, "/auth", { headers: bearer(token) }))
            .status,
          401,
        );
      }
      for (const alg of ["HS256", "HS512"]) {
        const token = await new SignJWT(claims)
          .setProtectedHeader({ alg })
          .sign(
            Buffer.from(
              alg === "HS256" ? settings.ACCESS_TOKEN_SECRET : "x".repeat(64),
              "utf8",
            ),
          );
        assert.equal(
          (await request(primaryPort, "/auth", { headers: bearer(token) }))
            .status,
          401,
        );
      }
      assert.equal(
        (await request(primaryPort, "/auth", { headers: bearer("malformed") }))
          .status,
        401,
      );
      assert.equal((await request(primaryPort, "/auth")).status, 401);
      const sessionId = new mongoose.Types.ObjectId(claims.sid);
      await mongoose.connection.db.collection("sessions").updateOne(
        { _id: sessionId },
        {
          $set: {
            expiresAt: new Date(Date.now() - 1000),
            deletesAt: new Date(Date.now() + 3600000),
          },
        },
      );
      assert.equal(
        (await request(primaryPort, "/auth", { headers: bearer(valid.token) }))
          .status,
        401,
      );
      assert.equal(
        (
          await request(primaryPort, "/auth/refresh", {
            method: "POST",
            headers: { Cookie: valid.cookie },
          })
        ).status,
        401,
      );
      assert.equal(
        await mongoose.connection.db
          .collection("sessions")
          .countDocuments({ _id: sessionId }),
        1,
      );
    },
  );
  await check(
    "real registration rollback after user write and after session write",
    async () => {
      Object.assign(process.env, runtime);
      const { default: connectMongo } =
        await import("../src/config/mongo.config.ts");
      const { default: authService } =
        await import("../src/services/auth.service.ts");
      const { default: sessionService } =
        await import("../src/services/session.service.ts");
      await connectMongo();
      const original = sessionService.create;
      try {
        for (const afterSession of [false, true]) {
          const email = await syntheticEmail(
            afterSession ? "rollback-session" : "rollback-user",
          );
          let attemptedUser;
          sessionService.create = async (uid) => {
            attemptedUser = new mongoose.Types.ObjectId(uid);
            ledger.userIds.push(uid);
            await save();
            if (afterSession) {
              const tokens = await original(uid);
              ledger.sessionIds.push(decodeJwt(tokens.accessToken).sid);
              await save();
            }
            throw new Error("Synthetic rollback boundary");
          };
          await assert.rejects(
            authService.register({ name: "Rollback User", email, password }),
            /Synthetic rollback boundary/,
          );
          assert(attemptedUser);
          assert.equal(
            await mongoose.connection.db
              .collection("users")
              .countDocuments({ email }),
            0,
          );
          assert.equal(
            await mongoose.connection.db
              .collection("sessions")
              .countDocuments({ user: attemptedUser }),
            0,
          );
        }
      } finally {
        sessionService.create = original;
      }
    },
  );
  await check(
    "native validation, safe errors, 404 and development wildcard CORS",
    async () => {
      const browser = "http://localhost:3999";
      const cors = await request(primaryPort, "/health", {
        headers: { Origin: browser },
      });
      assert.equal(cors.headers.get("access-control-allow-origin"), browser);
      assert.equal(
        cors.headers.get("access-control-allow-credentials"),
        "true",
      );
      assert.match(cors.headers.get("vary"), /Origin/i);
      assert.equal(
        (
          await request(primaryPort, "/auth/logout", {
            method: "POST",
            headers: { Origin: browser },
          })
        ).status,
        204,
      );
      const preflight = await request(primaryPort, "/auth/login", {
        method: "OPTIONS",
        headers: { Origin: browser, "Access-Control-Request-Method": "POST" },
      });
      assert.equal(preflight.status, 204);
      for (const body of [
        { email: { $ne: null }, password },
        { name: "User", email: "bad", password },
        {
          name: "User",
          email: "valid@example.com",
          password,
          user: "injected",
        },
      ]) {
        const result = await request(primaryPort, "/auth/register", {
          method: "POST",
          body,
        });
        assert.equal(result.status, 422);
        assert.deepEqual(Object.keys(result.body).sort(), ["code", "error"]);
        assert(!JSON.stringify(result.body).includes("$ne"));
      }
      assert.equal(
        (
          await request(primaryPort, "/auth/login?email[$ne]=x", {
            method: "POST",
            body: { email: "missing@example.com", password },
          })
        ).status,
        422,
      );
      const malformed = await fetch(
        `http://127.0.0.1:${primaryPort}/api/auth/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: '{"private":',
        },
      );
      assert.equal(malformed.status, 400);
      assert.deepEqual(Object.keys(await malformed.json()).sort(), [
        "code",
        "error",
      ]);
      assert.equal((await request(primaryPort, "/missing")).status, 404);
    },
  );
  await stop(main);
  main = await launch("compiled", primaryPort, { NODE_ENV: "test" });
  await check(
    "test wildcard origin allows Postman and browser mutations",
    async () => {
      for (const headers of [{}, { Origin: "https://example.test" }])
        assert.equal(
          (
            await request(primaryPort, "/auth/logout", {
              method: "POST",
              headers,
            })
          ).status,
          204,
        );
    },
  );
  production = await launch("compiled", productionPort, {
    NODE_ENV: "production",
    CLIENT_ORIGIN: "https://scope.example",
    COOKIE_SECURE: "true",
  });
  await check(
    "production exact-origin policy and Secure cookie set/clear",
    async () => {
      for (const headers of [{}, { Origin: "https://wrong.example" }])
        assert.equal(
          (
            await request(productionPort, "/auth/logout", {
              method: "POST",
              headers,
            })
          ).status,
          403,
        );
      const email = await syntheticEmail("production");
      const registered = await request(productionPort, "/auth/register", {
        method: "POST",
        headers: { Origin: "https://scope.example" },
        body: { name: "Production User", email, password },
      });
      assert.equal(registered.status, 201);
      ledger.userIds.push(registered.body.user.id);
      await save();
      assert(registered.headers.get("set-cookie").includes("Secure"));
      const logout = await request(productionPort, "/auth/logout", {
        method: "POST",
        headers: { Origin: "https://scope.example", Cookie: pair(registered) },
      });
      assert.equal(logout.status, 204);
      assert(logout.headers.get("set-cookie").includes("Secure"));
      const child = spawn(process.execPath, ["dist/server.js"], {
        cwd,
        env: {
          ...runtime,
          PORT: String(productionPort),
          NODE_ENV: "production",
          CLIENT_ORIGIN: "*",
        },
        windowsHide: true,
        stdio: "ignore",
      });
      assert.notEqual(
        await new Promise((resolve) => child.once("exit", resolve)),
        0,
      );
    },
  );
  await check(
    "independent unchanged credential and session rate budgets",
    async () => {
      await stop(main);
      main = await launch("compiled", primaryPort);
      for (let index = 0; index < 10; index++)
        assert.equal(
          (
            await request(primaryPort, "/auth/login", {
              method: "POST",
              body: { email: "missing@example.com", password },
            })
          ).status,
          401,
        );
      assert.equal(
        (
          await request(primaryPort, "/auth/register", {
            method: "POST",
            body: {},
          })
        ).status,
        429,
      );
      for (let index = 0; index < 60; index++)
        assert.equal(
          (await request(primaryPort, "/auth/refresh", { method: "POST" }))
            .status,
          401,
        );
      const limited = await request(primaryPort, "/auth/logout", {
        method: "POST",
      });
      assert.equal(limited.status, 429);
      assert.equal(limited.body.code, "RATE_LIMIT_EXCEEDED");
      assert.equal((await request(primaryPort, "/health")).status, 200);
    },
  );
  const mongoProxy = await proxy("127.0.0.1", Number(uri.port || 27017));
  const qdrantProxy = await proxy(
    "127.0.0.1",
    Number(new URL(settings.QDRANT_URL).port || 6333),
  );
  const forwardedUri = new URL(uri.href);
  forwardedUri.port = String(mongoProxy.port);
  outage = await launch("compiled", outagePort, {
    MONGODB_URI: forwardedUri.href,
    QDRANT_URL: `http://127.0.0.1:${qdrantProxy.port}`,
  });
  await check(
    "controlled Qdrant outage gives bounded safe 503 and recovery",
    async () => {
      qdrantProxy.block();
      const started = Date.now();
      const response = await request(outagePort, "/health");
      assert.equal(response.status, 503);
      assert(Date.now() - started < 12000);
      assert.deepEqual(response.body, {
        error: "Service unavailable",
        code: "SERVICE_UNAVAILABLE",
      });
      qdrantProxy.restore();
      assert.equal((await request(outagePort, "/health")).status, 200);
    },
  );
  await check(
    "controlled MongoDB outage gives bounded safe 503 and recovery",
    async () => {
      mongoProxy.block();
      const started = Date.now();
      assert.equal((await request(outagePort, "/health")).status, 503);
      assert(Date.now() - started < 12000);
      mongoProxy.restore();
      for (let n = 0; n < 30; n++) {
        if ((await request(outagePort, "/health")).status === 200) return;
        await delay(250);
      }
      assert.fail("MongoDB recovery timed out");
    },
  );
  ledger.completed = true;
  ledger.normalPreserved =
    JSON.stringify(await snapshot()) === JSON.stringify(normalBefore);
  assert.equal(ledger.normalPreserved, true);
  assert.deepEqual(
    (await (await fetch(`${settings.QDRANT_URL}/collections`)).json()).result
      .collections,
    qdrantBefore.result.collections,
  );
} catch (error) {
  ledger.failure = `Check failed: ${ledger.activeCheck || "preflight"} (${error.name})`;
  console.error(ledger.failure);
  process.exitCode = 1;
} finally {
  for (const child of [...children]) await stop(child);
  for (const proxy of proxies) await proxy.close();
  if (ownedDatabase && mongoose.connection.db) {
    const users = mongoose.connection.db.collection("users");
    const sessions = mongoose.connection.db.collection("sessions");
    const actualUsers = await users
      .find({ email: { $in: ledger.emails } })
      .toArray();
    const ids = [
      ...new Set([
        ...ledger.userIds,
        ...actualUsers.map((user) => user._id.toHexString()),
      ]),
    ].map((id) => new mongoose.Types.ObjectId(id));
    const actualSessions = await sessions
      .find({ user: { $in: ids } }, { projection: { _id: 1 } })
      .toArray();
    ledger.sessionIds = [
      ...new Set([
        ...ledger.sessionIds,
        ...actualSessions.map((session) => session._id.toHexString()),
      ]),
    ];
    await save();
    await sessions.deleteMany({ user: { $in: ids } });
    await users.deleteMany({
      email: { $in: ledger.emails },
      _id: { $in: ids },
    });
    ledger.cleanup = {
      usersRemaining: await users.countDocuments({
        email: { $in: ledger.emails },
      }),
      sessionsRemaining: await sessions.countDocuments({ user: { $in: ids } }),
    };
    assert.equal(ledger.cleanup.usersRemaining, 0);
    assert.equal(ledger.cleanup.sessionsRemaining, 0);
    console.info("PASS ledgered fixture cleanup (0 users, 0 sessions remain)");
  }
  await mongoose.disconnect();
  ledger.privateFilesUnchanged =
    JSON.stringify(await Promise.all(privateFiles.map(digest))) ===
    JSON.stringify(privateBefore);
  assert.equal(ledger.privateFilesUnchanged, true);
  await save();
  console.info(
    `Evidence: .stage01/stage02-${runId}.json; ${ledger.checks.length} acceptance groups passed`,
  );
}

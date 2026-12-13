# PLAN 01 — AMENDMENT 01: Foundation & Authentication

## 1. Amendment Control

| Field            | Value                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------- |
| Project          | Scope                                                                                 |
| PLAN             | PLAN_01 — Authenticated Single-File RAG                                               |
| Amendment        | 01 — Foundation & Authentication                                                      |
| Expected Branch  | `plan-01`                                                                             |
| Work Type        | CLIENT + SERVER — server adaptation, client scaffold and infrastructure configuration |
| Status           | `IMPLEMENTED & VERIFIED` (approved server-only scope; client runtime excluded)        |
| Prerequisite     | Approved architecture and engineering documents; no verified application prerequisite |
| Execution Mode   | Stage 01 only when instructed by the user; Stage 02 requires separate approval        |
| Runtime Boundary | Native Node.js/Next.js; MongoDB Atlas Local and Qdrant in Docker                      |
| PLAN Acceptance  | `A01.01`–`A01.07`; contributes to `P01` and `P02`                                     |
| Successor        | Amendment 02 — Document Management & Ingestion; do not start it here                  |

- **Current Acceptance:** Stage 01 and separately approved server-only Stage 02 are complete. The user explicitly excluded client runtime checks; no client runtime/auth UI verification is claimed. PLAN 01 remains `NOT YET BUILT`.
- **Evidence:** [CONTEXT](../CONTEXT.md) records actual acceptance results, commands, failures/corrections and cleanup; [MANUAL](../MANUAL.md) records exercised reproduction. Section 9 preserves the initial matrix and adds current results.

- **Starting State:** The user has copied Lightning's `server/src/` into Scope locally and retained authentication models, controllers, services, middleware and validators.
  - Treat these files, including untracked files, as intentional user work and implementation inputs.
  - Adapt them in place; do not replace the entire source tree with a new template.
  - No authentication or runtime acceptance is claimed from copied source.
- **Authoring Evidence:** Read-only GitHub inspection of [Scope `plan-01`](https://github.com/RyxnDmello/scope/tree/plan-01) and [Lightning `base`](https://github.com/RyxnDmello/lightning/tree/base).
  - Scope's remote root/server/client AGENTS, PLAN and RAG skill were accessible; `server/src/app.ts`, package manifests, Compose, CONTEXT and MANUAL were absent at the inspected remote paths.
  - Current local checkout is authoritative; the remote reference does not establish its exact contents.
- **Primary Authority:** [PLAN_01.md](../PLAN_01.md), [Root AGENTS](../../../AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [Client AGENTS](../../../client/AGENTS.md).

## 2. Required Reading & Preflight

1. Read this Amendment first as the current task contract.
2. Read [PLAN_01.md](../PLAN_01.md), especially Sections 3–6, 9, 11–14 and Amendment 01 acceptance.
   - Inspect `CONTEXT.md` and `MANUAL.md` in this directory if present; create them during implementation if absent.
3. Read root `AGENTS.md`, `server/AGENTS.md` and `client/AGENTS.md` in that order.
   - RAG SKILL is not required for this auth/scaffold task. Review its applicability during documentation reconciliation; no pipeline changes are authorized.
4. Inspect the actual checkout before editing:
   - `git branch --show-current`, `git rev-parse HEAD`, `git status --short --untracked-files=all`, applicable staged/unstaged diffs.
   - Confirm `plan-01`; report and stop implementation on branch mismatch. Do not switch branches yourself.
   - Inspect copied files, imports, existing package/lock/config files, client state and available test scripts. Do not assume the GitHub reference exactly matches the local copy.
   - Preserve unrelated work and the user's existing untracked source. Expected copied files are not a blocker; report only genuinely unsafe overlaps.
   - Check `node --version` and `npm --version`; verify supported package versions and the installed runtime before selecting the lockfile graph.
5. Report material contract conflicts or missing prerequisites; continue independent safe work where possible. Do not perform Git mutations or unauthorized persistent operations.

### Targeted Lightning Reference

| Existing Surface                                                                         | Expected Adaptation                                                              |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `server/src/app.ts`, `server.ts`, `config/`                                              | Hono/Bun bootstrap → Express/Node; initialization outside app import             |
| `controllers/auth.controller.ts`, `routes/auth.routes.ts`                                | Express request/response and Router; preserve controller naming and route layout |
| `middlewares/{authorize,validator,onError,notFound}.middleware.ts`                       | Native Express middleware; Zod; safe errors                                      |
| `models/{user,session}.model.ts`                                                         | ObjectId references, remove verification, preserve timestamp/index/TTL pattern   |
| `services/auth.service.ts`, `services/auth/`                                             | Reuse functional operations; register creates session; add logout                |
| `services/session.service.ts`, `services/session/`                                       | Reuse creation and atomic refresh; add session revocation                        |
| `utils/{cookie,date,encryption,generator,token}.ts`, `services/session/utils/token.ts`   | Replace Hono/Bun-specific APIs; preserve compatible primitives                   |
| `types/auth.ts`, `validators/auth/`, `validators/constants/`, `constants/environment.ts` | Typed Express request locals, Zod contracts and explicit configuration           |
| `errors/{ApiError,MongooseError}.ts`                                                     | Retain error architecture; remove Hono response types; normalize safe mappings   |

- Paths above are inspected Lightning paths and expected copied surfaces, not a claim about local presence.
- Inspect additional imports/callers only as needed; resolve stale OTP/verification references in the affected code.

## 3. Objective & Observable End State

- **Objective:** Convert the existing Lightning-derived backend into Scope's working Express 5 authentication foundation and establish reproducible local application development.
- **Required End State:**
  - Express and Next.js start natively using documented npm commands; MongoDB and Qdrant have infrastructure-only Compose definitions.
  - Strict TypeScript checks and both application builds pass; emitted server JavaScript is runnable by Node without Bun or unresolved aliases.
  - Six public API endpoints follow PLAN Section 9, with no verification/OTP flows.
  - MongoDB persists users and hashed refresh sessions; registration is transactional, refresh rotation atomic, logout revokes the session.
  - Invalid input, missing/expired/revoked credentials, duplicate email, disallowed origin and unexpected errors produce safe responses.
  - Stage 01 deterministic evidence is recorded; Stage 02 establishes native HTTP and actual datastore evidence after approval.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    C["Local Next.js scaffold :3000"] -->|"HTTP — future UI"| E["Local Express :8080"]
    E --> V["Auth / Zod / Origin / Rate Limits"]
    V --> A["Controllers + Functional Services"]
    A --> M["Mongoose Models"]
    M --> DB[("MongoDB Atlas Local :27017")]
    E --> H["Readiness Check"]
    H --> DB
    H --> Q[("Qdrant :6333 — connectivity only")]
    class C client;
    class E,V,A,M,H service;
    class DB,Q storage;
    classDef client fill:#2b3046,stroke:#89b4fa,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,color:#cdd6f4;
```

## 4. Authorized Scope & Explicit Exclusions

| In Scope                                                           | Out Of Scope                                                                  |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Adapt copied server source, npm/TypeScript configuration and tests | Replace working MVC architecture; introduce DI/repository frameworks          |
| Users, sessions, indexes and auth APIs                             | Files/projects models, ownership membership operations                        |
| Zod request/environment validation, centralized errors             | OTP, email verification, password recovery, OAuth, account management         |
| MongoDB/Qdrant configuration, health, infrastructure-only Compose  | Qdrant collection creation, vector indexing, provider calls                   |
| Minimal Next.js App Router + Tailwind + shadcn/ui foundation       | Login/register UI, auth store, workspace, streaming/chat UI (A04)             |
| Safe examples, scripts, README setup notes and evidence records    | Application Dockerfiles, packaged runtime, production Compose extension (A04) |

- Install only dependencies needed for this milestone, locally within Scope. No global packages or host runtime replacement without approval.
- No parser, multer, Gemini SDK, RAG, SSE or future feature stubs yet.
- No writes to Lightning, Atlas or their Docker resources; no import of their users/sessions/data.
- No destructive file cleanup or Git stage/commit/push/merge/branch operations.

## 5. Inherited Contracts, Decisions & Invariants

| Decision            | State / Requirement                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| Runtime / Framework | LOCKED — Node.js 24 LTS, Express 5, strict TypeScript, npm                                                 |
| Architecture        | LOCKED — Lightning-inspired MVC, functional services, default-export service aggregators                   |
| Persistence         | LOCKED — MongoDB Atlas Local 8.0 + Mongoose; Qdrant remains independent                                    |
| Canonical Identity  | LOCKED — ObjectId in MongoDB; lowercase 24-hex strings at API/JWT boundaries; no separate UUID fields      |
| Authentication      | LOCKED — HS512 access JWT, Argon2id, random opaque refresh token, HMAC-SHA256 persisted token hash         |
| Sessions            | LOCKED — user + session transaction on registration; active-session check; CAS rotation; idempotent logout |
| Durations           | Approved defaults — access 900 seconds; refresh 604800 seconds; cleanup grace 1800 seconds                 |
| Client Foundation   | LOCKED — Next.js App Router, strict TS, Tailwind and shadcn/ui; no frontend backend/BFF                    |
| Environment         | LOCKED — local applications through A03; application packaging at A04                                      |
| Validation          | Approved — Zod schemas and native Express middleware; no `@hono/zod-validator`                             |
| Deferred RAG        | Preserve PLAN/SKILL model, retrieval and citation decisions; exact generation model remains OPEN           |

### Concrete A01 Defaults

- Apply the pre-generation recommendations as initial implementation defaults, consistent with PLAN Section 6's delegation to A01:
  - Registration password: 15–128 Unicode code points; allow whitespace and Unicode; no composition regex, normalization, trimming or silent truncation. Bound input before hashing.
  - Login password: non-empty, at most 128 Unicode code points; no registration complexity validation at login.
  - Argon2id: retain Lightning's `memoryCost: 19456` KiB and `timeCost: 2`, with `parallelism: 1`; test exact-password preservation.
  - Signed refresh cookies: retain Lightning's signing pattern using `cookie-parser`; signing secret distinct from JWT and HMAC secrets.
  - Use `COOKIE_SECURE` as the explicit boolean setting (default false for local HTTP; true for HTTPS deployments); do not infer it from `NODE_ENV` alone.
  - Cookie-setting and cookie-authenticated mutations require the exact configured `Origin` in exact-origin mode. User-approved `CLIENT_ORIGIN=*` is allowed only in development/test, permits native clients without Origin and reflects browser origins with credentials; production rejects wildcard configuration.
  - Proposed starting rate budgets: 10 register/login attempts per IP per 15 minutes (shared limiter), 60 refresh/logout attempts per IP per 15 minutes (separate limiter). Use bounded in-memory rate limiting for this single-process MVP, not Redis. Keep constants centralized and report any measured need to adjust them.
- These are task-level choices, not evidence of security or performance evaluation. Disclose the implemented values; surface material changes for approval.
- **SUPERSEDED:** Hono/Bun HTTP/runtime, OTP verification flow, String session owner reference, restrictive ASCII/name/email/password validation and Lightning's JWT-only authorization.
- Do not change the public API or introduce materially different dependencies, token/session architecture or storage semantics to simplify implementation.

## 6. Implementation Requirements

### R01 — Node.js, Package Configuration & Source Preservation

- Preserve the existing `server/src` hierarchy and compatible function-oriented source. Use existing root/client configuration if present; do not overwrite user work when scaffolding.
- Server runtime packages (only when used): `express`, `mongoose`, `zod`, `jose`, `argon2`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `dotenv` (user-requested environment loader), `date-fns`, `@qdrant/js-client-rest`.
- Server development packages: `typescript`, `tsx`, `prettier`, `vitest`, `supertest`, user-approved development-only `tsc-alias`, relevant `@types/*` (Node, Express, cookie-parser, cors, Supertest).
- Remove Hono, `@hono/zod-validator`, Bun runtime imports and Bun type dependencies from active server code/configuration. Do not import stale Lightning lockfiles as the dependency authority.
- Use compatible stable package versions, retain npm lockfiles, use project-local binaries. Do not assume Lightning's package versions are compatible.
- Provide conventional `dev`, `typecheck`, `test`, `build`, `start`, `format` / `format:check` scripts as applicable.
  - Current server commands: `npm run dev` (nodemon watches TypeScript through `node --import tsx`), `npm run typecheck`, `npm test`, `npm run build` (TypeScript plus alias rewrite), `npm start`. Explicit index initialization uses `npm run db:setup`; see MANUAL.
  - Load `server/.env` through dotenv before validation for dev/start; preserve injected settings and skip private files in tests. Do not require a real `.env` to type-check/build.
- Configure strict TS with `src/**/*.ts` (and declarations/tests as appropriate); build with `rootDir: src`, `outDir: dist`, emit enabled and tests excluded. Retain useful Lightning strict flags.
- Prefer existing aliases where a Node-compatible mechanism exists and is proved for dev, tests and emitted JS. Do not leave bare TS-only aliases in production output.
  - Current user-approved strategy: strict NodeNext, extensionless cross-layer aliases with `*.ts` targets, and short same-domain relative `.ts` imports. TypeScript rewrites relative extensions; development-only `tsc-alias` rewrites aliases to full relative `.js` imports for plain Node. Vitest reads tsconfig paths through Vite. Preserve layer/file naming and singular `@type/*`.
  - The user explicitly approved `tsc-alias` for the requested aliases. Do not introduce a bundler, runtime alias loader or additional alias tooling without a demonstrated need.
- Separate test and build configurations where needed. Ignore generated output, real `.env` files, node_modules, private storage and test evidence containing sensitive data. Include safe `.env.example` files.

### R02 — Express Application, Middleware & Zod

- Retain `app.ts`, `server.ts`, existing routes/controllers/services and error module boundaries.
  - `app.ts`: construct/default-export a direct Express app, matching the user-requested Lightning structure; no store connections, index creation, listener or provider calls on import.
  - `server.ts`: validate configuration, initialize dependencies, listen only after startup readiness; bounded graceful shutdown on SIGINT/SIGTERM and failure; close HTTP and MongoDB resources.
  - Keep a controller and Router for both health and authentication; mount health/auth under `/api`; use `express.Router()` and existing `_auth`, `_register`, `_login`, `_refresh` controller convention; add `_logout`.
  - Middleware order: Helmet → explicit credentialed CORS → bounded JSON parser → signed cookie parser → routes (origin/rate/auth/Zod as applicable) → 404 → four-argument Express error handler.
  - Express 5 forwards rejected asynchronous handlers; no redundant async-wrapper abstraction. Call `next` correctly; no double response.

- Replace Hono's validator middleware with a reusable native Zod adapter. Support `body`, `params`, `query`; use parsed outputs, not raw request values. Keep inferred schema types and default middleware exports in each validator.
- **Illustrative adapter:** use typed Express locals or a small typed access helper in the actual implementation; no scattered unchecked casts.

```ts
import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import ApiError from "@errors/ApiError";

type Target = "body" | "params" | "query";

const validator = <S extends ZodType>(
  target: Target,
  schema: S,
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return next(new ApiError("Invalid request data", "VALIDATION_ERROR"));
    }
    res.locals.validated = {
      ...res.locals.validated,
      [target]: result.data,
    };
    next();
  };
};

export default validator;
```

- The sample alias is illustrative; use the resolved import strategy from R01. Do not mutate `req.query` (Express 5 getter). Only expose allowlisted static field-level validation messages, never input values or raw Zod issues. Unknown keys and unrecognized diagnostics receive generic errors.
- Update `login.validator.ts`, `register.validator.ts` and any callers/types using Hono `ValidatorContext` or `ctx.req.valid("json")`.
  - Use strict objects; reject unknown keys, wrong types, arrays, identity injection and operator-shaped objects.
  - Trim name before validating 1–100 characters; support Unicode, not ASCII-only regex.
  - Trim/lowercase email before format validation and max 254; no arbitrary minimum length or lowercase-input rejection.
  - Apply Section 5 password rules exactly; do not trim passwords.
  - Refresh/logout accept no identity or token from body/query. Accept empty body or `{}` only; reject unexpected body fields and query parameters.
- Update `types/auth.ts` to represent server-established identity (`userId`, `sessionId`, serialized ObjectIds) in typed locals or equivalent. Controllers use only authenticated identity and validated inputs.
- Use validated origin policy, credentials enabled and only required methods/headers (allow preflight; `Authorization`, `Content-Type`). Development/test wildcard configuration reflects the requesting browser Origin and sets Vary; never emit literal `Access-Control-Allow-Origin: *` with credentials. Production requires an exact configured origin.
  - Enforce the separate origin guard on register, login, refresh, logout; CORS alone is not CSRF protection. Apply rate limits before expensive password work.
  - Return `429` in the normal safe error shape. Use default no-trust-proxy for native local server; do not blindly trust forwarded IP headers.
- Bound JSON requests (suggested 16 KiB for this API); reject malformed JSON, oversized auth bodies and unsupported non-JSON credential bodies with the existing `400 BAD_REQUEST` contract. Reserve file-specific size/type codes for A02. No raw internal stack/driver errors or credential values in responses/logs.

### R03 — Environment, MongoDB & Infrastructure-Only Compose

| Surface               | Requirement                                                                                                                  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| App                   | `NODE_ENV`, `HOST` (local loopback), `PORT` (8080), `CLIENT_ORIGIN` (exact HTTP(S) origin, or approved development/test `*`) |
| Stores                | `MONGODB_URI` (explicit Scope database and appropriate `authSource`/direct connection), `QDRANT_URL`                         |
| JWT                   | `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`, `ACCESS_TOKEN_ISSUER`, `ACCESS_TOKEN_AUDIENCE`                                 |
| Refresh               | `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY`, `REFRESH_TOKEN_COOKIE`, `REFRESH_TOKEN_COOKIE_SECRET`, `COOKIE_SECURE`       |
| Compose Interpolation | Scope-specific MongoDB username/password and configurable loopback ports; private `.env`, placeholder examples               |
| Client                | `NEXT_PUBLIC_API_URL=http://localhost:8080/api` (only public browser config)                                                 |

- Adapt the existing Zod env validator and environment constants; validate only A01 variables now. No required Gemini key, parser, storage or collection settings before A02.
  - Support isolated `NODE_ENV=test` settings; parse durations as bounded integers in seconds, explicit booleans without truthy string coercion; validate HTTP origins and Mongo URI structure safely.
  - Distinguish key material from non-secret issuer/audience/cookie name. Preserve the user's existing private settings and independent high-entropy secrets. The approved HS512 key is the unchanged secret text encoded as UTF-8 (at least 64 bytes); refresh HMAC decodes its 64 lowercase hex characters, and cookie signing uses its unchanged string. Previously issued access JWTs need refreshing; refresh sessions remain compatible. Never print secrets in reports.
  - Fail startup safely on invalid config; do not dump environment or connection strings. Make configuration import testable without side effects beyond validation.
- Adapt/create `config/mongo.config.ts`, `init.config.ts`, `qdrant.config.ts` as needed.
  - Reuse `mongoose.set("transactionAsyncLocalStorage", true)` before registration transactions, with supported Mongoose version; use one shared connection.
  - Bound connection/server-selection timeouts; ping actual MongoDB and Qdrant; fail startup cleanly if dependencies unavailable.
  - Declare required indexes only in the models. Explicit `npm run db:setup` creates collections and model-declared indexes; no custom index utility remains. Normal startup performs read-only `Model.diffIndexes()` checks and refuses missing/incompatible required indexes before listening. Preserve unrelated indexes; never automatically use `syncIndexes`, drop or reset.
  - Qdrant connectivity via a bounded, read-only check (for example list collections); do not create or alter collections.
- `compose.yml`: only MongoDB Atlas Local (`mongodb/mongodb-atlas-local:8.0`) and Qdrant (compatible stable pinned version/tag; report selection, no opportunistic upgrade).
  - MongoDB uses independent named data/search/config volumes and its replica-set health check; Qdrant uses a separate named storage volume and suitable readiness check or bounded server-side readiness probe.
  - Publish ports on `127.0.0.1` only (`27017`, `6333` default); unique Scope project identity, no hardcoded shared network/container names.
  - Verify host access to the single-node replica set; use `directConnection=true` if required; explicitly select `scope` database, correct credentials and `authSource`.
  - Keep browser-facing hostnames consistent (`localhost` for client and API in browser); do not use internal Docker DNS in client config. Document localhost IPv4/loopback behavior as needed.
  - Write config only in Stage 01; no `docker compose up`, real DB connection, index initialization or infrastructure mutation before Stage 02 approval.
- Provide root scripts or documented commands for local dev, infrastructure startup/stop and checks; no destructive `down -v` or global prune shortcuts.

### R04 — Models & Session Persistence

| Collection | Required Fields                                                                                      | Indexes                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `users`    | `_id: ObjectId`, `name`, normalized `email`, `password` (hash), timestamps                           | Unique `email`                                                    |
| `sessions` | `_id: ObjectId`, `user: ObjectId` ref `user`, `token` HMAC hex, `expiresAt`, `deletesAt`, timestamps | Unique `token`, `user`, TTL `deletesAt` (`expireAfterSeconds: 0`) |

- Adapt existing schemas; use `Schema.Types.ObjectId` for persisted references and `Types.ObjectId` in TypeScript. Do not add canonical UUIDs.
- Remove `verified`, `verifiedAt` and verification-specific logic; name/email validation must match Zod. Hash field required and `select: false`; explicit selection only during login. Mark session token excluded by default where compatible; query by hash without returning it.
- Keep timestamps and model naming convention. Required expiry/cleanup dates; calculate both from the same instant with `deletesAt >= expiresAt` (default grace 30 minutes).
- Document/update validators cannot alone guarantee cross-field invariants during query updates; construct safe paired dates in services and use `runValidators: true` for updates.
- Explicitly query `expiresAt > now` for active sessions; TTL is delayed cleanup, not authorization.
- Mongoose `unique` is index declaration, not validation. Duplicate email race must be caught from real unique index (`11000` on email); map safely to `EMAIL_ALREADY_EXISTS`. Do not misclassify unrelated unique failures.
- Use explicit predicates/projections, `.lean()` for plain read results as appropriate; no raw client objects in Mongo filters or updates. Serialize `_id.toHexString()` at response/JWT boundaries, never serialize model objects wholesale.

### R05 — Authentication & Credential Utilities

- Replace `bun` password calls with `argon2.hash` / `argon2.verify`; preserve password exactly. Reuse `node:crypto` HMAC-SHA256 and secure random bytes; no `Math.random` OTP, no raw refresh persistence.
- Adapt `utils/token.ts` and `services/session/utils/token.ts` to `jose`.
  - Sign HS512, use configured issuer/audience, issued-at and expiry NumericDate in seconds, random unique `jti` (not an entity ID), serialized `sub` and `sid`.
  - Verify signature, pin algorithms `["HS512"]`, issuer/audience, require `sub`, `sid`, `iat`, `exp`, `jti`, validate types and time claims; reject malformed/expired tokens and invalid ObjectIds before Mongoose casting.
  - Map expiry to `ACCESS_TOKEN_EXPIRED`; other invalid/missing access credentials or revoked sessions to `UNAUTHORIZED`. Do not catch DB outages as invalid credentials.
- **Registration:** hash password before transaction; optional precheck for duplicate normalized email does not replace unique index. Within one `connection.transaction()` create user and initial persisted session; no concurrent operations inside transaction; do not send response until commit.

```ts
// Illustrative: retain the existing user/session service operations.
const password = await hashPassword(data.password);
const result = await mongoose.connection.transaction(async () => {
  const user = await User.create({
    name: data.name,
    email: data.email,
    password,
  });
  const tokens = await sessionService.create(user._id.toHexString());
  return { user: toPublicUser(user), ...tokens };
});
// Controller sets cookie and returns DTO only after successful commit.
```

- AsyncLocalStorage must propagate the transaction session to both writes. If the chosen compatible Mongoose API requires explicit session propagation, preserve the transaction contract and explain the adaptation. Transaction failure must not leave a user/session or issue credentials.
- **Login:** query normalized email with explicit password projection, verify Argon2id; unknown user and incorrect password return identical `401 INVALID_CREDENTIALS`. Consider dummy hash verification for missing users with bounded rate limits; avoid obvious timing leakage without making a constant-time HTTP guarantee. Create independent active session on success.
- **Authorization:** parse one Bearer JWT, verify claims, validate `sub`/`sid` as 24-hex ObjectIds and check session-user binding and active expiry before controller. Ensure referenced user still exists before treating identity as valid. Infrastructure failures remain safe server errors.

```ts
// After verified claims and ObjectId validation; illustrative predicate.
const session = await Session.exists({
  _id: sessionId,
  user: userId,
  expiresAt: { $gt: new Date() },
});
if (!session) throw new ApiError("Authentication required", "UNAUTHORIZED");
```

- **Current User:** read using authenticated identity; return only `id`, `name`, `email`; absent user is unauthorized, not a public existence oracle.
- **Refresh:** preserve Lightning's compare-and-rotate pattern. Resolve valid signed refresh cookie, hash it, resolve active session and user, generate new token/hash and expiry; atomically match old hash, same session/user and non-expired date at update time. Check acknowledgement and exactly one matched/modified document; only successful rotation can issue credentials. Do not delete the winner's cookie on a losing concurrent refresh.

```ts
// Illustrative compare-and-swap: generate new token and paired dates first.
const result = await Session.updateOne(
  {
    _id: sessionId,
    user: userId,
    token: oldHash,
    expiresAt: { $gt: new Date() },
  },
  { $set: { token: newHash, expiresAt, deletesAt } },
  { runValidators: true },
);
if (!result.acknowledged)
  throw new ApiError("Service unavailable", "SERVICE_UNAVAILABLE");
if (result.matchedCount !== 1)
  throw new ApiError("Invalid session", "REFRESH_TOKEN_INVALID");
// Issue response only on successful, actual rotation; check modifiedCount as appropriate.
```

- **Logout:** add operation to existing auth/session service modules (e.g. `auth/logout.ts`, `session/remove.ts`). Delete current session by valid refresh hash; clear cookie with matching attributes; `204` even if missing/invalid/expired session. Do not suppress a real DB failure or claim revocation when it failed. A consumed old refresh token cannot revoke a rotated session; valid-current-token logout must revoke subsequent protected requests immediately. Already-authorized in-flight requests are outside this guarantee.
- **Cookies:** replace Hono helpers with Express + signed cookie parser. Use HttpOnly, SameSite Strict, host-only, path `/`, explicit secure boolean, expiry seconds → milliseconds. Read only signed cookie; tampered/missing cookie is invalid for refresh. Clear using same path/security/signing policy without maxAge/expires. Never expose raw refresh token in JSON, headers other than Set-Cookie, browser storage or evidence.

```ts
// Illustrative controller/utility options. Configure cookieParser(secret) once.
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: cookieSecure,
  path: "/",
  signed: true,
};
res.cookie(cookieName, refreshToken, {
  ...cookieOptions,
  maxAge: refreshExpirySeconds * 1000,
});
// On logout: res.clearCookie(cookieName, cookieOptions);
```

### R06 — API Contracts, Errors & Client Foundation

| Method | Endpoint             | Auth / Input                                             | Success                                            |
| ------ | -------------------- | -------------------------------------------------------- | -------------------------------------------------- |
| GET    | `/api/health`        | Public                                                   | 200 safe MongoDB/Qdrant readiness; 503 unavailable |
| POST   | `/api/auth/register` | Origin; JSON `name`, `email`, `password`                 | 201 auth DTO + refresh cookie                      |
| POST   | `/api/auth/login`    | Origin; JSON `email`, `password`                         | 200 auth DTO + refresh cookie                      |
| GET    | `/api/auth`          | Bearer active session                                    | 200 user DTO                                       |
| POST   | `/api/auth/refresh`  | Origin; signed refresh cookie                            | 200 auth DTO + rotated cookie                      |
| POST   | `/api/auth/logout`   | Origin; signed refresh cookie (optional for idempotence) | 204, clear cookie                                  |

```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Example User",
    "email": "user@example.com"
  },
  "accessToken": "<access-jwt>"
}
```

- Register/login/refresh return the above auth DTO; GET auth returns the nested user object only. `id` is a lowercase ObjectId string. Never expose password, refresh token/hash, session internals or `_id`.
- Health success example: `{"status":"healthy","services":{"mongodb":"connected","qdrant":"connected"}}`.
  - Use bounded actual dependency checks at runtime, safe 503 on unavailability, no provider calls. Do not include fabricated `storage: available`; storage readiness arrives in A02.
- Retain `ApiError` / `MongooseError` conventions; replace Hono response types and centralize Express response generation. Map known raw Mongoose errors without leaking details; handle duplicate registration correctly even under concurrency. Unknown exceptions return generic 500; if headers already sent, delegate safely.

| HTTP | Public Code             | Example                                                              |
| ---- | ----------------------- | -------------------------------------------------------------------- |
| 400  | `BAD_REQUEST`           | Malformed JSON, oversized auth body or unsupported auth content type |
| 401  | `UNAUTHORIZED`          | Invalid/missing JWT, invalid session or user binding                 |
| 401  | `INVALID_CREDENTIALS`   | Unknown email / incorrect password                                   |
| 401  | `ACCESS_TOKEN_EXPIRED`  | Expired access JWT                                                   |
| 401  | `REFRESH_TOKEN_INVALID` | Missing, tampered, expired or reused refresh cookie                  |
| 403  | `FORBIDDEN`             | Disallowed/missing mutation origin                                   |
| 404  | `NOT_FOUND`             | Unknown route, retired verification endpoints                        |
| 409  | `EMAIL_ALREADY_EXISTS`  | Duplicate normalized email                                           |
| 422  | `VALIDATION_ERROR`      | Invalid strict request schema                                        |
| 429  | `RATE_LIMIT_EXCEEDED`   | Auth limit exceeded                                                  |
| 500  | `INTERNAL_SERVER_ERROR` | Unexpected failure                                                   |
| 503  | `SERVICE_UNAVAILABLE`   | Required dependency unavailable                                      |

- Error body is `{ "error": "<safe message>", "code": "<public code>" }`. Remove obsolete Hono/OTP-specific errors where unused. Follow PLAN vocabulary for existing mapped cases.
- Initialize or retain minimal `client/` Next.js App Router project with npm, strict TS, Tailwind, shadcn/ui configuration and Lucide as needed. Keep existing `client/AGENTS.md` safe; use an isolated scaffold location and merge required files if scaffolding tool cannot handle nonempty target.
  - Provide a simple neutral home page/Scope shell, baseline global styles, `.env.example`, scripts and production build. No auth page integration, remote calls, Zustand/query/chat implementation or speculative components yet.
  - Avoid build-time network font fetches; use local/system fonts. Do not overwrite generated or user-owned files indiscriminately. Install only currently needed approved dependencies.

## 7. Stage 01 — Implementation & Local Acceptance

- Execute R01–R06 only after the user instructs Codex to implement. This prompt is not runtime or Git authorization.
- Preserve preflight state. Install compatible project-local dependencies and lockfiles; no Docker, real database writes/connections, live provider calls or application packaging.
- Implement focused deterministic tests using Vitest/Supertest and mock/stub store boundaries (not mock the actual Zod, JWT and password primitives where being tested).
  - Strict input, normalization, password exactness, ObjectId validation, JWT invalid signature/algorithm/claims/expiry, cookie attributes/units, origin checks, rate-limit response, error sanitization, health success/failure.
  - Registration orchestration, duplicate-key mapping, CAS predicates/result handling, revoked/expired/mismatched sessions, logout and no credential leaks. Mocked transactions do not prove real rollback or indexes.
  - Use isolated synthetic secrets/config; no real credentials. Check app import has no datastore initialization or listener side effects; ephemeral Supertest listener is permitted, not a real-store acceptance result.
- Run actual applicable scripts after inspection, for example:

```bash
# From server/ (after dependencies are installed)
npm run typecheck
npm test
npm run build
npm run format:check
# From client/
npm run typecheck
npm run build
# From repository root
git diff --check
git status --short --untracked-files=all
```

- Validate production emitted module resolution with a Node import smoke check of compiled app using synthetic configuration and no database/listener (not just TypeScript resolution); inspect emitted imports and confirm no Bun/Hono runtime dependencies.
- Inspect all changed and new/untracked files, lockfiles, ignored secrets, source tree and relevant diffs. Format only affected files; do not sweep unrelated user source.
- Record commands/results, failures/fixes, relevant acceptance matrix and documentation reconciliation. A blocked check does not preclude independent checks.
- **STOP for user review:** do not start Stage 02, Docker services, real datastore tests or Amendment 02. If all code is complete, status is `IMPLEMENTED, UNVERIFIED`; otherwise `NOT YET BUILT` with partial work explicitly described.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

- **Separate Approval Obtained:** This prompt alone did not authorize Stage 02. The user subsequently approved the bounded server-only plan and its execution; actual results are in CONTEXT. This approval does not authorize Amendment 02 or Git mutations.
- **Approved Scope Exception:** Client runtime checks were explicitly excluded. Reused existing Scope Atlas Local 8.0 and Qdrant v1.20.2 containers with isolated `scope_a01_acceptance` writes; private `.env` files were preserved. Both containers were restored to their stopped execution-preflight state.
- Use native local Express for the approved server-only acceptance; Next.js runtime is excluded. Approved Scope infrastructure only; no application Docker image builds or provider calls.

| Step                 | Proposed Runtime Acceptance                                                                                                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Preflight            | Reconfirm `plan-01`, reviewed source/lockfiles, actual Node, Docker context, project resources/ports and isolated DB target. Preserve existing service states, data and unrelated resources.                                                                                                                 |
| Start Infrastructure | Validate resolved Compose config without exposing secrets; start approved Scope MongoDB/Qdrant only. Verify loopback bindings, replica set and actual connectivity. Reuse existing owned services when safe.                                                                                                 |
| Initialize           | Use dedicated synthetic database/fixtures in the approved Scope MongoDB service. Verify required unique/owner/TTL indexes using actual index metadata. No writes to Lightning/Atlas or normal user data.                                                                                                     |
| Native HTTP          | Start normal local Express entry point with test-scoped database/config; call six endpoints over HTTP. Confirm health, public DTOs, cookie units/attributes, real persisted users/sessions and negative cases.                                                                                               |
| Transactions         | Demonstrate actual registration commit and rollback on the replica set. Use a controlled integration harness injecting failure into the session creation boundary after user write (and after session write where feasible); no production fault route/flag. Verify both fixture records absent on rollback. |
| Concurrency          | Concurrent normalized duplicate registration: one success/one 409, one user and initial session. Concurrent refresh with same cookie: one success, other 401; old token replay fails, winner remains usable.                                                                                                 |
| Session Semantics    | Verify hash at rest, password exactness, valid JWT, invalid/expired/mismatched claims, expired session still present before TTL cleanup, logout invalidating a previously issued JWT.                                                                                                                        |
| Native Client        | NOT RUN — explicitly excluded by the user's server-only Stage 02 scope. Historical Stage 01 scaffold build/typecheck evidence remains; no client runtime or auth UI/browser chat acceptance is claimed.                                                                                                      |
| Failure Paths        | Real-store unavailability with controlled safe target/config or approved fault mechanism; 503 readiness/safe errors, no credentials exposed. Test invalid requests/origin/rate limits without impacting other users.                                                                                         |
| Cleanup & Closure    | Remove only ledgered synthetic fixtures or explicitly approved isolated test database; verify absence, unchanged unrelated data/indexes/resources, and restore original service state as appropriate. Record actual outcomes.                                                                                |

- Use unique synthetic email prefixes and actual inserted ObjectId/session IDs in a private ledger (no secrets). Verify absence before creation, reconcile all intended writes, and preserve unrelated data. Verify physical TTL index metadata and expiration authorization independently; TTL scheduling is not an immediate-deletion guarantee.
- Test transaction rollback on real MongoDB separately from native HTTP success; label injected fault evidence accurately. Never fake a live result with a mock.
- Rate limiter tests use isolated configuration/app instances or bounded test traffic; do not weaken production rules. Do not forcibly stop unrelated stores to simulate outages.
- Test `npm run dev` entry points and compiled server runtime against approved stores (can reuse native HTTP suite; avoid unnecessary duplicate matrices). Document exact setup, including client origin and local HTTP cookie config.
- Capture only proportionate before/after inventories of relevant Scope services, database/collection/index state and Qdrant collections; no Qdrant writes expected. No global resource scans/prune/reset, volume deletion, destructive index synchronization, or unapproved cleanup.
- Stage 02 approval may cover the listed bounded steps together; no repeated approval for routine steps within that scope. Resolve ordinary defects safely; if correction materially changes contract or requires new side effects, report affected blocker and obtain approval. Preserve failure evidence and rerun affected checks after a permitted correction.

## 9. Acceptance Criteria & Evidence Matrix

- The **Initial Result** column preserves authoring-time `NOT RUN` values; it is not the current execution status. Current results appear below and in CONTEXT. `S1` = Stage 01; `S2` = separately approved Stage 02.
- Preserve all seven PLAN IDs; amendment-local IDs are sequential and distinct from PLAN acceptance IDs.

| ID  | Stage   | Observable Acceptance & Evidence                                                                                                                                                          | PLAN Mapping           | Initial Result |
| --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | -------------- |
| A01 | S1      | Actual `plan-01` checkout, copied user source preserved, scoped changes only; preflight/status/diff inventory.                                                                            | A01.01, A01.07         | NOT RUN        |
| A02 | S1      | Node/Express conversion compiles, emitted app imports under Node without live stores, no active Hono/Bun imports; strict typecheck/test/build/format/diff checks.                         | A01.01                 | NOT RUN        |
| A03 | S1      | Minimal Next.js App Router/Tailwind/shadcn scaffold builds, typechecks; no future UI logic or app Dockerfiles.                                                                            | A01.01                 | NOT RUN        |
| A04 | S1      | Zod rejects malformed/extra/operator inputs; normalizes name/email, preserves exact password; validated output reaches handlers; params/query adapter tested without mutation.            | A01.04, A01.06         | NOT RUN        |
| A05 | S1      | Actual crypto tests verify Argon2id, exact password, JWT signature/algorithm/claims/expiry and ObjectId validation; safe HMAC/opaque token and cookie attributes/units.                   | A01.03, A01.04, A01.06 | NOT RUN        |
| A06 | S1      | Deterministic auth/API tests cover DTOs, duplicate mapping, active-session predicates, CAS success/loss, logout, safe errors, origin, rate-limit and health responses.                    | A01.03–A01.06          | NOT RUN        |
| A07 | S1      | Environment validation and infrastructure-only Compose source inspected; no startup/import side effects, no secrets or premature RAG dependencies; documented commands.                   | A01.01, A01.07         | NOT RUN        |
| A08 | S2      | Scope MongoDB/Qdrant healthy on loopback; native dev/compiled server and local client entry points run; actual replica-set and index metadata match contract.                             | A01.01, A01.02         | NOT RUN        |
| A09 | S2      | Native HTTP register/login/current user succeed; exact response/cookies, actual password/refresh hash at rest, normalized unique email; no secrets in JSON.                               | A01.03, A01.07         | NOT RUN        |
| A10 | S2      | Concurrent duplicate registration yields one success, one 409, one user/session; transaction failure rolls back all attempted records, using real replica set.                            | A01.02, A01.03         | NOT RUN        |
| A11 | S2      | Native invalid credential/token/ID/origin inputs rejected; active session/user binding required; expired session remains unauthorized before TTL cleanup.                                 | A01.04, A01.06, A01.07 | NOT RUN        |
| A12 | S2      | Native concurrent refresh rotates exactly once; consumed cookie cannot replay; successful logout clears cookie, revokes session and rejects old access JWT; repeat invalid logout is 204. | A01.05, A01.07         | NOT RUN        |
| A13 | S2      | Native HTTP validation, origin/CORS, rate-limit, 404 and safe readiness/error behaviors pass; dependency-failure evidence labeled accurately.                                             | A01.02, A01.06, A01.07 | NOT RUN        |
| A14 | S2      | Synthetic fixture cleanup complete; before/after relevant datastore/resource evidence preserves unrelated state; no Qdrant collection creation/provider calls.                            | A01.07                 | NOT RUN        |
| A15 | S1 + S2 | Applicable docs reconciled, actual commands/results and limitations recorded, stage approvals and independent PLAN status respected.                                                      | A01.01–A01.07          | NOT RUN        |

### Current Acceptance Results

| IDs                | Current Result             | Evidence Boundary                                                                                                      |
| ------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| A01–A07            | PASS                       | Recorded Stage 01 checks and applicable server checks; A03 retains historical client scaffold build/typecheck evidence |
| A08                | PASS, Approved Exception   | Real MongoDB/Qdrant, replica-set/index metadata, native dev/compiled server; client runtime explicitly excluded        |
| A09–A14            | PASS                       | Native auth/security/concurrency, real transaction rollback, proxy-outage recovery and fixture/resource preservation   |
| A15                | PASS                       | Documentation reconciled, including this amendment correction; chronological correction recorded in CONTEXT            |
| PLAN A01.01–A01.07 | PASS Within Approved Scope | Individual crosswalk in CONTEXT; A01.01 includes the explicit client-runtime exception                                 |

- Server evidence: 132 deterministic tests and 14 real-store acceptance groups per complete runtime run; no new execution is implied by this documentation update.
- PLAN 01 remains `NOT YET BUILT`; no Amendment 02 work is authorized.

- Record each ID in CONTEXT with `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`; use `NOT APPLICABLE` only for explicitly irrelevant checks with rationale, never to waive a mandatory gate. A15 remains incomplete until both stages are recorded.
- Reconcile PLAN `A01.01`–`A01.07` individually and contributions to `P01`, `P02`. No PLAN completion claim from this Amendment.
- Security-critical checks require actual applicable evidence. Mocked tests are local behavior evidence, not proof of MongoDB transactions, unique indexes or native runtime.

## 10. Documentation Reconciliation

| Document                      | Review / Update Rule                                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AGENTS.md`                   | Root architecture/current state; update only affected maturity or approved contract text.                                                              |
| `server/AGENTS.md`            | Auth/configuration/runtime contracts as affected; no duplicate implementation tutorial.                                                                |
| `client/AGENTS.md`            | Scaffold and actual commands/status only; do not claim auth UI.                                                                                        |
| `.agents/skills/rag/SKILL.md` | Not applicable to A01 mechanics; record justified no-op unless an actual approved boundary changes.                                                    |
| `prompts/PLAN_01/PLAN_01.md`  | Preserve seven A01 IDs and PLAN boundary; reconcile observed status/approved A01 defaults where applicable.                                            |
| Current Amendment             | Reconcile current status, approved contract changes, stage approvals/exceptions and evidence links; preserve the initial acceptance matrix as history. |
| `prompts/PLAN_01/CONTEXT.md`  | Create if absent; chronological changes, decisions, commands/results, failures/fixes, approvals, acceptance and unrun checks.                          |
| `prompts/PLAN_01/MANUAL.md`   | Create if absent; reproducible exercised setup and checks, expected results, prerequisites, safety/cleanup and explicit unverified procedures.         |

- Zod is already approved; no documentation rewrite solely to restate its use. Avoid forced edits or duplicated rules. Record file, inspected section, applicability, changed sections or concrete no-op reason and evidence.
- Update README setup only as needed; keep actual AI assistance and any real detected AI mistake/correction in evidence for the assessment. Do not invent a mistake or historical verification.
- Preserve existing records and PLAN IDs. Stage 01 records only implemented/local evidence; Stage 02 updates verification after actual acceptance. Do not mark documents verified because tests were planned.

## 11. Approval, STOP/GO & Completion Rules

| Boundary         | Rule                                                                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Entry            | User instructs Codex to implement Stage 01; no authorization inferred merely from this document.                                                                 |
| Routine Work     | Resolve discoverable issues and minor reversible choices; fix relevant defects and continue safe independent checks.                                             |
| Material Blocker | Stop affected work on unsafe overlap, wrong branch, architectural conflict, unknown resource ownership or unapproved side effects; report concrete prerequisite. |
| Stage 01 STOP    | Report implementation, local evidence and remaining checks; await user review and explicit Stage 02 GO.                                                          |
| Stage 02         | Only approved infrastructure/runtime targets, fixture writes and cleanup; no app Docker builds or provider spending.                                             |
| Completion       | `IMPLEMENTED & VERIFIED` only after all mandatory A01 acceptance passes (or specifically approved documented exceptions) and docs reconciled.                    |
| Next Amendment   | Do not implement A02 or perform Git writes automatically.                                                                                                        |

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
flowchart TD
    A["Approved Stage 01"] --> B["Adapt Source + Local Checks"]
    B --> C["Record Evidence / STOP for Review"]
    C --> D{"Explicit Stage 02 GO?"}
    D -->|No| E["Remain Unverified"]
    D -->|Yes| F["Native HTTP + Real Stores"]
    F --> G{"Mandatory Acceptance Passed?"}
    G -->|No| H["Record Failure / Blocker"]
    G -->|Yes| I["Amendment 01 VERIFIED"]
    class A,B,F service;
    class C,D,G caution;
    class E,H denied;
    class I verified;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,color:#cdd6f4;
```

## 12. Required Explain-Back

| Field          | Stage 01 STOP Report                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout       | Branch, HEAD, initial/final staged/unstaged/untracked state; preserved copied source/user changes.                                          |
| Implementation | Exact changed/new paths, retained Lightning code, Express conversion, Zod design, model/session changes, client/infra foundation.           |
| Decisions      | Applied approved decisions, concrete A01 defaults, installed runtime/dependency versions, alias/build strategy, deviations and open issues. |
| Verification   | Actual commands, exit results, test counts, failures/corrections, negative cases, unrun checks; distinguish local/mocked evidence.          |
| Acceptance     | A01–A15 result/evidence ledger and PLAN A01.01–A01.07 crosswalk; no unchecked item reported as PASS.                                        |
| Documentation  | Seven-document reconciliation, CONTEXT/MANUAL entries, README if affected.                                                                  |
| Review Gate    | `Stage 01 STOP`; status, exact proposed Stage 02 services/targets/fixtures and approvals needed.                                            |

- **After Separately Approved Stage 02:** Add native Node/runtime configuration and Compose resource identity, actual MongoDB replica-set/index/transaction observations, native HTTP/concurrency/security outcomes, local Next.js startup, exact fixture cleanup and preservation, literal failures/limitations and final acceptance crosswalk.
- **Explain Design:** Briefly explain why Express controllers stay thin, Zod parsed outputs are separate, registration is transactional, TTL cannot enforce authorization, refresh uses compare-and-swap, logout checks persisted sessions, and app import does not connect to stores.
- **Final Status:** Assess Amendment and PLAN independently. Report remaining risks and next recommended step only; no automatic implementation, commit or merge.

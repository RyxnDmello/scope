# PLAN 01 — Reproduction Manual

## Status And Safety Boundary

- Amendment 01: `IMPLEMENTED & VERIFIED` for approved server-only Stage 02; client runtime acceptance explicitly excluded. PLAN 01 remains incomplete.
- Local tests mock persistence and use real crypto/validation primitives. They do not connect to MongoDB or Qdrant.
- Stage 02 was explicitly approved and exercised against existing Scope infrastructure with isolated synthetic writes; future runs must preserve the same target/cleanup boundaries.
- Do not run application Docker builds, provider calls, Amendment 02 work, Git mutations, volume deletion or global cleanup.

## Prerequisites And Installation

| Requirement        | Current Procedure                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------- |
| Runtime            | Node 24 LTS baseline; user-approved Node 26.9.0 local exception exercised with npm 12.2.3 |
| Dependencies       | Separate server/client npm lockfiles; no global package installation                      |
| Windows npm Cache  | If default cache fails with EPERM, append `--cache "$env:TEMP\scope-npm-cache"`           |
| Application Config | Private `.env`, `server/.env`, `client/.env`; safe examples included for version control  |

```powershell
npm ci --prefix server --cache "$env:TEMP\scope-npm-cache"
npm ci --prefix client --cache "$env:TEMP\scope-npm-cache"
npm --prefix server run setup:env
```

- Environment setup was exercised once; it creates all three files and refuses to overwrite any existing destination.
- If files already exist, preserve them and edit only necessary settings. Do not print their contents in evidence.
- JWT secret: 64 random bytes encoded as 128 lowercase hexadecimal characters.
- Refresh HMAC and cookie signing secrets: independently generated 32 random bytes each, encoded as 64 lowercase hexadecimal characters.
- JWT operations now use the configured secret text as UTF-8 (minimum 64 bytes, maximum 128 characters). Generated hex text remains suitable. Refresh HMAC decodes its 64 hex characters; cookie-parser receives the unchanged string.
- Existing access JWTs signed with the old hex decoding require refresh; refresh sessions remain compatible. Preserve existing private files.
- MongoDB password is generated separately; root/server examples share one placeholder replaced consistently.
- npm 12 reported blocked Argon2/esbuild install scripts. Bundled native binaries worked here; no blanket script approval was used. Other architectures must verify native loading rather than assuming equivalence.

## Stage 01 — Exercised Local Checks

```powershell
# Repository root
npm run check
npm --prefix server run test:import
# Additional source-runner check (uses synthetic settings; starts no app):
npm --prefix server run test:import:source
git diff --check
git status --short --untracked-files=all
docker compose --env-file .env.example config --quiet
```

- Individual server commands: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:import`, `npm run format:check`.
- Individual client commands: `npm run typecheck`, `npm run build`, `npm run format:check`.
- Client typecheck runs `next typegen` first; it does not require an existing Next build.
- Format only affected source/configuration with each application's `npm run format`; avoid unrelated documentation sweeps.
- Expected server evidence: strict compilation, deterministic suites, Node-compatible emitted modules and no connection/listener during compiled app import.
- Expected client evidence: static neutral home page builds with system fonts and no build-time API/font fetch.
- Check current executed counts/outcomes in CONTEXT; these instructions are not proof of a fresh run.
- Both application `npm audit --json` checks reported zero vulnerabilities after the documented Undici override.
- The Docker CLI Compose config command passed with warnings because the sandbox could not read the user's Docker config. A direct `docker-compose --env-file .env.example config --quiet` run with process-only `DOCKER_CONFIG` pointed at a temporary path subsequently passed without warnings. Neither establishes daemon access or runtime readiness.
- Native server development and compiled runtime were exercised in Stage 02. Client runtime was explicitly excluded. Supertest alone is not real-store evidence.

## Source Style And Environment Loading

- Coding reference: [Lightning base](https://github.com/RyxnDmello/lightning/tree/base); standing conventions are in root/server/client AGENTS.
- Server source/tests use extensionless cross-layer aliases such as `@models/user.model` and `@type/auth`, with short same-domain relative `.ts` imports.
- All twelve requested prefixes are configured in tsconfig; targets end in `*.ts` for strict NodeNext resolution. Vitest reads these mappings through Vite `resolve.tsconfigPaths`.
- Build runs `tsc` then development-only `tsc-alias` 1.9.12 with full relative `.js` output. Install development dependencies when building; production runs the emitted files with plain Node.
- The compiled-runtime smoke script intentionally imports `dist/app.js`, rejects remaining project aliases and verifies emitted targets.
- `npm run dev` uses `nodemon --watch src --ext ts --exec "node --import tsx" src/server.ts`; `npm start` uses `node dist/server.js`. No Node `--env-file` flag is required.
- Dotenv loads `server/.env` from the environment module's location before Zod validation, independently of the working directory; source and compiled paths resolve to the same file.
  - Existing process environment values take precedence; dotenv logging is suppressed.
  - Missing files are allowed only when injected settings validate. Other read failures return a safe configuration error.
  - `NODE_ENV=test` skips dotenv entirely. Tests supply synthetic values; the dotenv suite redirects real parsing to temporary synthetic files and removes only those fixtures.
- Next.js retains framework-provided environment loading; public/private configuration boundaries are unchanged.
- Health and authentication each have a controller and default-exported Router. Routes precede not-found and error middleware.
- Index declarations exist only in user/session models. `npm run db:setup` explicitly creates collections/indexes and verifies them. Normal startup uses read-only `Model.diffIndexes()` and fails for missing/incompatible required indexes; unrelated indexes are preserved. Both custom index utility/configuration modules were removed.
- For normal development, initialize the configured database once with `npm --prefix server run db:setup`, then run `npm --prefix server run dev`. The setup command intentionally writes model indexes to the configured database; it is separate from startup. Stage 02 exercised it only against the isolated acceptance database.
- Field validation uses static allowlisted messages, shared name/email schemas and Unicode code-point password counts; unknown fields and unexpected issues remain generic. Mongoose errors remain centrally sanitized.
- App and Router are direct default exports. HTTP tests reset limiter state through the library's supported API without changing production limits.
- The compiled import smoke check validates emitted relative imports and rejects socket/listener/database initialization during app import. The separate source check exercises Node + tsx with the same guard.
- This Windows sandbox blocks the user-info lookup performed by tsx before Scope loads (`uv_os_get_passwd` / `ENOMEM`). The source check passed outside that sandbox through the reviewed execution path. No production workaround or host-account change was added; native server startup subsequently passed in Stage 02.

## Configuration And Defaults

| Area                    | Value                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------- |
| Express                 | `127.0.0.1:8080`                                                                                         |
| Client / Browser Origin | `http://localhost:3000`                                                                                  |
| Browser API URL         | `http://localhost:8080/api`                                                                              |
| Compose Project         | `scope`; override `COMPOSE_PROJECT_NAME` for separate acceptance resources                               |
| MongoDB Host Port       | `SCOPE_MONGODB_PORT=27017`; choose e.g. 27018 if Lightning owns 27017                                    |
| Qdrant Host Port        | `SCOPE_QDRANT_PORT=6333`                                                                                 |
| MongoDB URI             | Explicit `scope` database, `authSource=admin`, `directConnection=true`                                   |
| Durations               | Access 900 seconds; refresh 604800 seconds; cleanup grace 1800 seconds                                   |
| Duration Validation     | Access 900–1800 seconds; refresh 604800–1209600 seconds                                                  |
| Password Policy         | Register 15–128 Unicode code points; login 1–128; preserve whitespace/Unicode                            |
| Argon2id                | 19456 KiB memory, time 2, parallelism 1                                                                  |
| Mutation Protection     | Exact Origin or development/test wildcard; independent credential 10 / session 60 attempts/IP/15 minutes |
| Request Size            | 16 KiB JSON; unsupported/malformed/oversize auth bodies return BAD_REQUEST                               |
| Cookies                 | Signed, host-only, HttpOnly, SameSite Strict, path /; explicit COOKIE_SECURE                             |
| Dependency Bounds       | 5-second MongoDB connection/socket/readiness and Qdrant request limits; 10-second shutdown deadline      |

- Production/HTTPS must explicitly set `COOKIE_SECURE=true`; local HTTP uses false.
- Names are trimmed and Unicode-capable, 1–100 code points. Email is trimmed/lowercased, valid and at most 254 characters.
- Refresh/logout accept no body or an empty JSON object and no query fields.
- Local IPv4 binds may require verifying that `localhost` reaches IPv4 in the actual browser/runtime. Keep browser origin and API hostnames consistent.
- If host ports change, update private root/server settings together. Never change Lightning ports/resources through this project.

## Stage 02 — Exercised Server Acceptance

- User approved the plan and excluded all client checks. Use Node 26.9.0 here; Node 24 LTS remains the baseline without execution evidence.
- Context: Docker `desktop-linux`, project `scope`; existing containers `scope-mongodb-1` / `scope-qdrant-1`, images Atlas Local 8.0 / Qdrant v1.20.2.
- Ports: loopback 27017 / 6333. Volumes: `scope_mongodb_data`, `scope_mongodb_search`, `scope_mongodb_config`, `scope_qdrant_data`.
- Capture service states and ownership first. Start existing containers only if stopped; never recreate/pull or change images. Restore the captured states afterward.

```powershell
# Repository root: inspect ownership/state without printing environment secrets
docker --context desktop-linux inspect scope-mongodb-1 scope-qdrant-1 --format '{{.Name}} {{.Config.Image}} {{.State.Status}} {{json .HostConfig.PortBindings}} {{json .Mounts}}'
# Start only those approved existing containers that were stopped:
docker --context desktop-linux start scope-mongodb-1 scope-qdrant-1
npm --prefix server run typecheck
npm --prefix server test
npm --prefix server run build
npm --prefix server run test:import
npm --prefix server run test:import:source
npm --prefix server run format:check
# From server/ (the working directory matters for the npm development script):
node --import tsx scripts/acceptanceStage02.mjs
# After cleanup, stop only containers this acceptance run started:
docker --context desktop-linux stop scope-mongodb-1 scope-qdrant-1
```

- The harness preserves private settings, changes only the database to `scope_a01_acceptance` and uses process-local ports/modes/origin/secure-cookie overrides.
- It checks loopback targets and chooses three free ports within 8081–8090; both recorded runs used 8081–8083. It does not stop existing listeners.
- Initial DB ownership requires no collections. Reuse requires a prior successful cleanup ledger, only users/sessions collections and zero existing documents. Unknown ownership fails closed.
- Explicit setup creates model indexes; no index synchronization or database drop. Keep the empty acceptance database and indexes after testing.
- Private Git-ignored `.stage01/stage02-<runId>.json` records synthetic emails/ObjectIds, acceptance groups, metadata and cleanup; do not share passwords, hashes, tokens or live cookie jars.
- The harness starts owned npm/nodemon and compiled Node processes, then stops only those process trees. On Windows it uses `taskkill /PID <ownedPid> /T /F` for harness teardown; this is not evidence of graceful signal shutdown.
- All six endpoints, real transaction commit/rollback, duplicate/refresh concurrency, replay, logout, claims, expiry before TTL, validation, origins and rate budgets are exercised.
- Rollback faults replace the integration harness's session-service function after user write and after actual session write. They are distinct from native HTTP success; no production fault endpoint exists.
- Outage probes use owned TCP proxies and recover forwarding; real containers stay running. Health must return safe 503 within the bounded request deadline.
- Normal Scope document digests/counts/indexes and Qdrant collection metadata are compared before/after without logging private records. Private-file digests must remain identical.
- Cleanup targets only ledgered emails/user IDs and their sessions; remaining fixture counts must both be zero. No Qdrant writes/provider calls.
- Expected harness output: 14 PASS groups plus fixture cleanup. See CONTEXT for dated runs and limitations; instructions alone do not establish a result.

## Native HTTP Contract For Stage 02

- Health: GET `/api/health`, safe readiness 200 or SERVICE_UNAVAILABLE 503.
- Register/login/refresh: public `{user:{id,name,email},accessToken}` plus signed refresh cookie.
- Current user: GET `/api/auth` with Bearer JWT; returns only `{id,name,email}`.
- Exact-origin mode requires the configured Origin on all mutations. Development/test `CLIENT_ORIGIN=*` accepts missing Origin for Postman and reflects arbitrary browser origins with credentials/Vary. Production rejects `*` and retains exact-origin mutation checks.
- Register/login require JSON; refresh/logout can omit the body. Logout returns empty 204 and clears the cookie.
- Keep cookie jars/tokens private; never paste live headers, credentials or hashes into CONTEXT.
- Exercise both native development and compiled server entry points after stores are approved.

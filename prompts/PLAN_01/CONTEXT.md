# PLAN 01 — Implementation And Verification Context

## 2026-12-11 — Amendment 01 Stage 01

### Authorization And Initial State

- User authorized Amendment 01 Stage 01 implementation, preservation/adaptation of copied source, local checks, documentation and explain-back.
- User prohibited Git mutations, Docker startup, Stage 02 and Amendment 02. These boundaries were preserved.
- Read the complete amendment, applicable PLAN sections, root/server/client AGENTS, copied source and available configuration before implementation.
- Initial checkout: `plan-01`, HEAD `9248a468b5ed1dee7459ce80e4630fc4a1950563`.
- Initial staged/unstaged tracked changes: none. Initial untracked state: 35 copied server source files plus the user-provided amendment.
- Package manifests/lockfiles, tests, Compose, README, CONTEXT and MANUAL were absent; client contained its AGENTS only.
- No source-tree replacement/template was used. Adapted the existing paths, operation names, model naming and service aggregators in place.
- User subsequently supplied Lightning's Compose example and confirmed Scope adaptation with independent resources.
- PLAN 01 remains `NOT YET BUILT` overall; no prior verified capability was demoted.

### Runtime And Concrete Decisions

| Area                 | Applied Decision / Evidence                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime              | Installed Node 26.9.0, npm 12.2.3; user conditionally approved Node 26 when compatible, otherwise project-local Node 24                       |
| Compatibility        | Published engine checks allowed Node 26; actual Argon2 load/hash/verify, Vitest, strict compilation, emitted app import and Next build passed |
| Baseline             | Node 24 LTS remains approved baseline; no Node 24 execution claim or host-runtime replacement                                                 |
| Module Resolution    | ESM + NodeNext + relative .js imports; no bundler/alias rewriter; compiled Node import exercised                                              |
| Auth                 | HS512, 900-second access, 604800-second refresh, 1800-second cleanup grace                                                                    |
| Password             | Register 15–128 code points, login 1–128, exact input; Argon2id 19456 KiB / time 2 / parallelism 1                                            |
| Limits               | 16 KiB JSON; 10 credential and 60 session attempts/IP/15 minutes in separate in-memory limiters                                               |
| Origin/Cookie        | Exact configured mutation Origin; signed host-only HttpOnly/SameSite Strict cookie; explicit COOKIE_SECURE, seconds converted to milliseconds |
| Secrets              | JWT 64 random bytes; HMAC/cookie 32 independent random bytes; lowercase hex, with a separate random MongoDB password                          |
| Environment          | Generated private root/server/client .env files using setup:env; values never printed; Git-ignore verified; no connections made               |
| Infrastructure       | Atlas Local 8.0 and Qdrant v1.19.1, Scope project/volumes, loopback ports; config only                                                        |
| Dependency Readiness | 5-second MongoDB connection/socket/probe and Qdrant request bounds; primary replica-set hello check before indexes/listen                     |
| Shutdown             | Native HTTP/MongoDB cleanup with 10-second deadline; actual startup/signals remain Stage 02 acceptance                                        |
| Client               | Neutral static App Router page, Tailwind 4/shadcn config, Lucide, system fonts; no API calls or auth UI                                       |

### Implementation And Reuse

- Retained `app.ts`/`server.ts` separation, MVC layer names and underscore-prefixed controllers; app import no longer initializes stores.
- Retained default auth/session service aggregators and individual functional operations.
- Reused the existing registration transaction shape, replacing verification creation with initial session creation.
- Reused HMAC, cryptographic randomness, date helpers and session refresh compare-and-rotate logic.
- Replaced Hono/Bun transport, JWT and password APIs with Express/jose/argon2; removed stale project-route import and verification exports/callers.
- Removed only obsolete `server/src/services/auth/verify.ts` and `resend.ts`; both depended on missing verification modules and superseded OTP flows.
- Added logout/revocation operations, readiness/index initialization, explicit origin/rate/body guards, health controller and typed parsed/auth locals.
- Models retain names/timestamps/index conventions, now with real ObjectId references, hidden hashes, required paired dates and explicit DTO serialization.
- Refresh matches user/session/old hash/active expiry and checks acknowledgement plus matched/modified counts. Failed rotation emits no cookie.
- Registration password hashing precedes the transaction; sequential user/session writes and response issuance follow the transaction contract.
- Added minimal client/configuration and independent infrastructure definitions; no future model, provider, parser, collection, upload or SSE stubs.
- Exact added/changed paths are inventoried at the end of this record; generated builds/dependencies/private config are excluded.

### Dependency Versions

| Server Runtime                | Installed Version                   |
| ----------------------------- | ----------------------------------- |
| express / mongoose / zod      | 5.3.0 / 9.13.4 / 4.6.7              |
| jose / argon2                 | 6.3.1 / 0.45.2                      |
| cookie-parser / cors / helmet | 1.4.7 / 2.8.6 / 9.0.0               |
| express-rate-limit / date-fns | 8.7.6 / 4.4.0                       |
| @qdrant/js-client-rest        | 1.20.0                              |
| Undici Override               | 7.30.1, scoped under the Qdrant SDK |

| Tooling / Client                     | Installed Version        |
| ------------------------------------ | ------------------------ |
| TypeScript / tsx / Prettier          | 5.9.3 / 4.23.15 / 3.10.2 |
| Vitest / Supertest                   | 5.1.2 / 7.3.2            |
| Next / React / React DOM             | 16.5.1 / 19.3.1 / 19.3.1 |
| Tailwind / PostCSS Plugin            | 4.3.5 / 4.3.5            |
| Lucide React / clsx / tailwind-merge | 1.90.0 / 2.1.1 / 3.7.3   |

- npm lockfiles contain exact dependency and type-package versions.
- Qdrant SDK 1.20.0 and server 1.19.1 differ by one minor, within the SDK's documented constructor compatibility rule. Actual server connectivity/version is unverified.
- SDK constructor compatibility probing is disabled because it otherwise performs an import-time request; explicit startup/health probes remain.
- No global packages or additional framework dependencies were introduced.

### Chronological Checks, Failures And Corrections

| Step                        | Actual Observation / Correction                                                                                                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planning Preflight          | Correct branch/HEAD, copied source inventory, installed Node/npm established; no edits during Plan Mode                                                                                        |
| npm Metadata                | Default user cache failed with EPERM; a direct PowerShell registry request also failed TLS authentication; project work continued using a writable temporary npm cache                         |
| Dependency Install          | Server runtime/dev and client dependencies installed locally; npm 12 blocked Argon2/esbuild install scripts; bundled binaries loaded without granting blanket script approval                  |
| Initial Audit               | Server reported 2 findings: direct Qdrant SDK moderate and transitive Undici high; SDK pinned vulnerable Undici 7.29.1                                                                         |
| Audit Correction            | Scoped Undici override 7.30.1; npm install updated lockfile; subsequent server/client audits each reported zero findings                                                                       |
| First Typecheck             | MongoDB driver rejected maxTimeMS in RunCommandOptions; Mongoose IndexDefinition was incompatible with driver's createIndex type                                                               |
| Type Correction             | Moved maxTimeMS into command document; used explicit typed required index definitions without unsafe casts; subsequent typecheck passed                                                        |
| Early Tests                 | 62 validation/configuration/model/crypto tests passed; later 87, 101 and 107-test runs passed as HTTP/service/infrastructure coverage was added                                                |
| Test Type Correction        | Strict typecheck caught possibly absent Set-Cookie headers; changed assertions to optional header access; actual HTTP assertions still require expected cookie attributes                      |
| Genuine AI Mistake          | A correction command ran from server/ while using a server/tests path, accidentally targeting server/server/tests; ReadAllText/WriteAllText failed with path-not-found, so no file was written |
| AI Mistake Correction       | Re-ran the edit from repository root, then strict typecheck passed. Later aggregate commands used && so failed checks cannot be hidden by a later command's exit status                        |
| Client Build                | Initial and subsequent Next builds and typechecks passed; next typegen now precedes standalone typechecking                                                                                    |
| Client Lock Replay          | npm ls initially reported two extraneous optional/transitive packages; npm ci replay removed them; npm ls then showed a clean top-level tree                                                   |
| Compose Validation          | docker compose --env-file .env.example config --quiet exited 0 with user Docker config access warnings; no daemon startup                                                                      |
| Compose Alternative Failure | docker --config <temporary-path> compose lost discovery of the installed CLI plugin and failed with unknown flag --env-file; no service action occurred                                        |
| Compose Correction          | Invoked installed docker-compose directly with process-only DOCKER_CONFIG pointing to a temporary path; placeholder config validation exited 0 without warnings                                |
| Source Scan Correction      | One rg command used a Windows wildcard as a literal filename and reported invalid syntax; re-ran with explicit tsconfig filenames; no stale Hono/Bun/verification/TS-only alias matches        |
| Private Config              | setup:env exited 0, generated three ignored files without printing values or starting services; repeat setup exited 1 as expected, and before/after hashes confirmed no overwrite              |
| Final Local Suite           | 7 test files, 113 tests passed; final aggregate suite recorded below                                                                                                                           |
| Compiled Import             | test:import passed with socket connect, HTTP listen and Mongoose connection entry points blocked; no actual dependency initialization                                                          |

### Stage 01 Verification Results

| Command / Boundary                               | Result  | Evidence / Limitation                                                                 |
| ------------------------------------------------ | ------- | ------------------------------------------------------------------------------------- |
| Server npm run typecheck                         | PASS    | Strict source + test types                                                            |
| Server npm test                                  | PASS    | 7 files, 113 tests; latest standalone run 31.73 seconds; aggregate run 31.88 seconds  |
| Server npm run build                             | PASS    | NodeNext emitted JavaScript                                                           |
| Server npm run test:import                       | PASS    | Compiled app import under actual Node; synthetic config, no stores/listener           |
| Server npm run format:check                      | PASS    | Affected source/tests/scripts/config                                                  |
| Client npm run typecheck                         | PASS    | next typegen + strict TypeScript                                                      |
| Client npm run build                             | PASS    | Static / and /\_not-found; no remote font/API fetch                                   |
| Client npm run format:check                      | PASS    | Scaffold source/config                                                                |
| Client npm ci / npm ls                           | PASS    | Lock replay, clean top-level tree                                                     |
| Server/client npm audit --json                   | PASS    | Zero findings at execution time; not a universal security guarantee                   |
| Compose config --quiet                           | PASS    | Offline syntax/interpolation only; images/healthchecks/resources not runtime verified |
| git diff --check                                 | PASS    | Tracked diff whitespace; explicit untracked-file scan also required and performed     |
| Native server/client dev/start                   | NOT RUN | Separately approved Stage 02                                                          |
| Real MongoDB/Qdrant/indexes/transactions         | NOT RUN | Separately approved Stage 02                                                          |
| Provider / Application Images / Browser Workflow | NOT RUN | Out of this stage                                                                     |

### Final Aggregate And Checkout Evidence

- Root `npm run check` exited 0 after the final code changes and client lock replay. It includes server typecheck, 113 tests, build, compiled import, formatting, then client build/typecheck/formatting.
- Final test run: 7 files, 113 tests, 31.88 seconds. Both application production builds passed.
- Branch/HEAD remained `plan-01` / `9248a468b5ed1dee7459ce80e4630fc4a1950563`.
- Final tracked state: 5 unstaged modified files; staged state empty. Untracked state: 81 files, including the adapted copied source, amendment and new implementation/evidence.
- Git diff whitespace check passed; expected LF/CRLF informational warnings were preserved. No Git write operation occurred.
- Final explicit review scanned all 86 changed/untracked files for trailing whitespace and final newlines, and checked local Markdown links in the eight affected documentation files: zero issues. Prettier checks passed for README, CONTEXT, MANUAL, Compose and root package configuration.

### Amendment Acceptance Ledger

| ID  | Result  | Actual Evidence / Remaining Boundary                                                                                  |
| --- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| A01 | PASS    | Correct checkout; original source adapted in place; initial/final status and source inventory                         |
| A02 | PASS    | Strict Node/Express conversion, 113 tests, build/format/import checks; approved local Node 26 exception               |
| A03 | PASS    | Minimal Next/Tailwind/shadcn scaffold builds/typechecks; future UI/packaging absent                                   |
| A04 | PASS    | Strict inputs, normalization, exact passwords, body/params/query adapter and injection rejection                      |
| A05 | PASS    | Actual Argon2id/HMAC/random/JWT primitives, required claims/algorithm/expiry/IDs and cookie units/options             |
| A06 | PASS    | Deterministic API/service/session/CAS/logout/error/origin/rate/readiness tests; mocked persistence explicitly labeled |
| A07 | PASS    | A01-only environment, independent infrastructure config, import-side-effect guard, safe examples                      |
| A08 | NOT RUN | Real infrastructure/native applications/replica-set/index metadata need Stage 02                                      |
| A09 | NOT RUN | Native HTTP and persisted credential evidence need Stage 02                                                           |
| A10 | NOT RUN | Actual duplicate race and transaction rollback need Stage 02                                                          |
| A11 | NOT RUN | Native negative/session/TTL semantics need Stage 02                                                                   |
| A12 | NOT RUN | Actual concurrent refresh/replay/logout revocation need Stage 02                                                      |
| A13 | NOT RUN | Native HTTP failures and real dependency behavior need Stage 02                                                       |
| A14 | NOT RUN | No fixtures were written; live fixture ledger/cleanup need Stage 02                                                   |
| A15 | NOT RUN | Stage 01 documentation reconciled; full criterion spans both stages                                                   |

### PLAN Crosswalk

| PLAN ID   | Full Result | Stage 01 Contribution / Remaining Work                                                                            |
| --------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| A01.01    | NOT RUN     | Local types/tests/build/format/import passed; native dev entry points pending                                     |
| A01.02    | NOT RUN     | Infrastructure/startup/index code locally inspected/tested; actual stores/replica set/indexes pending             |
| A01.03    | NOT RUN     | Crypto and mocked transactional orchestration passed; persisted credentials, uniqueness race and rollback pending |
| A01.04    | NOT RUN     | Deterministic JWT/identity/session/strict-input checks passed; native expired/revoked cases pending               |
| A01.05    | NOT RUN     | CAS success/loss, cookie and logout behavior passed locally; actual concurrent rotation/revocation pending        |
| A01.06    | NOT RUN     | Local HTTP origin/CORS/limits/safe errors passed; native deployed boundary pending                                |
| A01.07    | NOT RUN     | No secrets or unrelated resources exposed/changed; real-store native HTTP acceptance pending                      |
| P01 / P02 | NOT RUN     | Foundation/auth contributions only; no PLAN acceptance promotion                                                  |

### Seven-Document Reconciliation

| Document / Inspected Area                      | Action / Evidence                                                                                                                             |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS — Current State / Runtime          | Updated affected current-state summary and recorded user-approved local Node exception; retained PLAN status and architecture                 |
| Server AGENTS — Current State / Commands       | Updated foundation/auth maturity and actual local scripts; exact contracts remain in PLAN/amendment                                           |
| Client AGENTS — Current State / Commands       | Updated scaffold maturity/typegen procedure; no auth UI claim                                                                                 |
| RAG SKILL — Description / Role / Applicability | No-op: explicitly excludes unrelated auth/scaffolding; no parsing/indexing/retrieval/provider contracts changed                               |
| PLAN 01 — Amendment 01 Workstream              | Added observed Stage 01 status and local runtime exception; preserved seven acceptance IDs and full PLAN boundary                             |
| CONTEXT                                        | Created chronological evidence, failures/corrections, decisions, acceptance ledgers, reconciliation and path inventory                        |
| MANUAL                                         | Created exercised local procedures, configuration/secrets, expected outcomes, unverified native startup and proposed Stage 02 targets/cleanup |

- Amendment control status updated to IMPLEMENTED, UNVERIFIED; Stage 02 remains explicitly unauthorized. Corrected its relative PLAN/AGENTS links for the actual AMENDMENTS subdirectory.
- README added evaluator-facing setup/status/architecture links without claiming full document functionality.
- Real AI assistance/correction is recorded above; no fabricated historical test results or mistake.

### Explain-Back And Review Gate

- Thin controllers isolate HTTP/cookie handling from business orchestration and database predicates.
- Parsed Zod values live separately because Express query is a getter and raw client data must not reach services.
- Registration uses a transaction so user and initial session commit together; local mocks do not prove real rollback.
- Explicit expiry checks enforce authorization because TTL deletes asynchronously.
- Refresh compare-and-swap admits only a successful conditional rotation; a losing request cannot issue tokens or clear the winner's cookie.
- Logout deletes the current hash; subsequent protected requests check persisted session existence.
- Importing app composes transport only; startup owns readiness/index initialization/listening.
- **Stage 01 STOP:** Amendment 01 is IMPLEMENTED, UNVERIFIED; PLAN 01 remains NOT YET BUILT overall.
- Proposed Stage 02: Scope MongoDB Atlas Local 8.0/Qdrant v1.19.1, loopback ports 27017/6333 subject to ownership/availability preflight, native applications :8080/:3000, isolated scope_a01_acceptance database and ledgered synthetic user/session fixtures.
- Approval would need to cover service startup/reuse, collection/index initialization, actual transaction/concurrency/native HTTP checks and bounded fixture cleanup. No Qdrant writes/provider calls/app image builds are proposed.
- No Stage 02 or Amendment 02 work, Git mutations, Docker startup or real datastore connections/writes were performed.

### Authoritative References Consulted

- [MongoDB Atlas Local Docker documentation](https://www.mongodb.com/docs/atlas/cli/current/atlas-cli-deploy-docker/): image-provided healthcheck, persistence locations and direct local connection guidance.
- [Mongoose Transactions](https://mongoosejs.com/docs/transactions.html): supported transaction AsyncLocalStorage pattern; actual behavior still requires Stage 02.
- [Next.js Installation](https://nextjs.org/docs/app/getting-started/installation): runtime requirements; installed package engines and actual builds establish local compatibility.
- [Qdrant Releases](https://github.com/qdrant/qdrant/releases): selected pinned server tag; actual image has not been pulled or run.
- npm registry engine/version metadata, installed SDK constructor/types and npm audit output resolved package-specific compatibility and API details.

### Path Inventory

- `.gitignore`
- `AGENTS.md`
- `client/AGENTS.md`
- `prompts/PLAN_01/PLAN_01.md`
- `server/AGENTS.md`
- `.env.example`
- `README.md`
- `client/.env.example`
- `client/.prettierignore`
- `client/.prettierrc`
- `client/components.json`
- `client/next-env.d.ts`
- `client/next.config.ts`
- `client/package-lock.json`
- `client/package.json`
- `client/postcss.config.mjs`
- `client/src/app/globals.css`
- `client/src/app/layout.tsx`
- `client/src/app/page.tsx`
- `client/src/lib/utils.ts`
- `client/tsconfig.json`
- `compose.yml`
- `package.json`
- `prompts/PLAN_01/AMENDMENTS/01_FOUNDATION_AND_AUTH.md`
- `prompts/PLAN_01/CONTEXT.md`
- `prompts/PLAN_01/MANUAL.md`
- `server/.env.example`
- `server/.prettierignore`
- `server/.prettierrc`
- `server/package-lock.json`
- `server/package.json`
- `server/scripts/setupEnvironment.mjs`
- `server/src/app.ts`
- `server/src/config/indexes.config.ts`
- `server/src/config/init.config.ts`
- `server/src/config/mongo.config.ts`
- `server/src/config/qdrant.config.ts`
- `server/src/constants/environment.ts`
- `server/src/controllers/auth.controller.ts`
- `server/src/controllers/health.controller.ts`
- `server/src/errors/ApiError.ts`
- `server/src/errors/MongooseError.ts`
- `server/src/middlewares/authorize.middleware.ts`
- `server/src/middlewares/json.middleware.ts`
- `server/src/middlewares/notFound.middleware.ts`
- `server/src/middlewares/onError.middleware.ts`
- `server/src/middlewares/origin.middleware.ts`
- `server/src/middlewares/rateLimit.middleware.ts`
- `server/src/middlewares/validator.middleware.ts`
- `server/src/models/session.model.ts`
- `server/src/models/user.model.ts`
- `server/src/routes/auth.routes.ts`
- `server/src/server.ts`
- `server/src/services/auth.service.ts`
- `server/src/services/auth/auth.ts`
- `server/src/services/auth/login.ts`
- `server/src/services/auth/logout.ts`
- `server/src/services/auth/refresh.ts`
- `server/src/services/auth/register.ts`
- `server/src/services/session.service.ts`
- `server/src/services/session/create.ts`
- `server/src/services/session/refresh.ts`
- `server/src/services/session/remove.ts`
- `server/src/services/session/utils/token.ts`
- `server/src/types/auth.ts`
- `server/src/utils/cookie.ts`
- `server/src/utils/date.ts`
- `server/src/utils/encryption.ts`
- `server/src/utils/generator.ts`
- `server/src/utils/token.ts`
- `server/src/validators/auth/fields.ts`
- `server/src/validators/auth/login.validator.ts`
- `server/src/validators/auth/register.validator.ts`
- `server/src/validators/constants/env.validator.ts`
- `server/tests/api.test.ts`
- `server/tests/crypto.test.ts`
- `server/tests/importSmoke.mjs`
- `server/tests/infrastructure.test.ts`
- `server/tests/mongoReadiness.test.ts`
- `server/tests/secureCookie.test.ts`
- `server/tests/services.test.ts`
- `server/tests/setup.ts`
- `server/tests/validation.test.ts`
- `server/tsconfig.build.json`
- `server/tsconfig.json`
- `server/vitest.config.ts`

## 2026-12-11 — Stage 01 Style And Structure Revision

### Authorization And Reference Evidence

- User approved the proposed Lightning alignment plan, dotenv adoption and nonbreaking `.ts` imports; the original Stage 01 STOP remains in force.
- Revision preflight: `plan-01`, unchanged HEAD `9248a468b5ed1dee7459ce80e4630fc4a1950563`; no staged files, five modified tracked files and 81 untracked files inherited from the first implementation.
- Read-only Lightning `base` references covered app/server, user schema, login operation, auth aggregator/controller/routes, validator middleware/registration schema, Mongo config, environment constants, encryption utility, auth types, ApiError and Prettier.
  - Reference: [Lightning base server source](https://github.com/RyxnDmello/lightning/tree/base/server/src), [Prettier](https://github.com/RyxnDmello/lightning/blob/base/server/.prettierrc).
  - Copied source history was unavailable locally: the source remains untracked and Git history contains the initial repository commit. No history or source was replaced.
- Lightning establishes responsibility-based import groups, operation spacing, vertical model options, functional service/default exports, underscore controllers and structured JSDoc. Its Hono/Bun, verification and unsupported server aliases were not restored.

### Implemented Changes And Preserved Behavior

| Surface             | Actual Change                                                                                                       | Contract Preserved                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Server imports      | Relative `.ts` source/test imports; strict NodeNext with `rewriteRelativeImportExtensions`                          | Emitted `.js` remains executable by Node; no alias-rewriter dependency       |
| Environment         | Added dotenv 18.0.10 and lock entry; module-relative `server/.env` load before Zod; removed Node `--env-file` flags | Injected values win; quiet loading; tests skip private files; safe errors    |
| App / Router        | Direct default-exported Express app and Router; removed production factories                                        | Middleware order, six routes, limits, origin and authentication requirements |
| Server lifecycle    | Moved existing bounded cleanup into `config/shutdown.config.ts`; retained startup/signals/listener flow             | Readiness before listen; HTTP/Mongo cleanup and ten-second deadline          |
| Controllers         | Removed response helper; explicit input, service, cookie and response steps                                         | Public DTO/status/cookie contracts; no raw refresh token in JSON             |
| Models / Services   | Ordered declarations, vertical fields/options, descriptive values and logical spacing                               | ObjectIds, projections, unique/TTL indexes, transactions and atomic rotation |
| Errors / Validators | Readable guards/error selection, schema → middleware → inferred type → export; useful JSDoc                         | Safe error mappings, strict parsed locals and approved password policies     |
| Client / Tooling    | Transferable import/spacing/JSDoc conventions; explicit Prettier rules and server LF attributes                     | Neutral idiomatic Next/React shell and supported aliases                     |

- Next.js retains framework environment loading. Dotenv is the only newly requested runtime dependency; the other approved package selections remain unchanged.
- Required readiness/index/origin/JSON/rate/validation modules remain because they implement acceptance requirements. No repository/DI framework or new business abstraction was introduced.
- API tests consume the direct app and reset real library limiter counters between cases. Production limits remain 10 shared credential attempts and 60 separate session attempts per IP/15 minutes.
- Six environment tests use real dotenv parsing redirected to temporary synthetic files: load-before-validation, injected precedence, missing file, safe read failure, safe invalid settings and no private-file access in test mode.
- The import smoke script checks all emitted relative module targets and exercises both compiled Node and source Node+tsx imports with socket/listener/Mongoose initialization blocked.

### Failures And Corrections

| Observed Failure                                                                                  | Correction / Evidence                                                                                             |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| One patch combined delete/add for the same controller path and was rejected before application    | Replaced that file explicitly; preserved the separate lifecycle edit already completed                            |
| Documentation-edit script had a quoting syntax error before execution                             | Applied targeted documentation patches; no partial documentation rewrite resulted                                 |
| Aggregate typecheck reported TS2304 for two leftover `fileURLToPath` references                   | Removed the redundant assertion after removing its import; retained the stronger URL/options assertion            |
| Later aggregate suite reported three Mongo readiness failures: a truthy hello object was accepted | Restored writable-primary and nonempty replica-set-name checks present at preflight; retained adjacent formatting |

- The first revised standalone suite passed 119 tests in 33.06 seconds. The later failing suite had 116 passes and three failures in 34.15 seconds; neither failure is erased by the final rerun.
- The intervening Mongo guard change was observed in the working tree; its origin was not established. The correction restores the approved invariant rather than changing the authentication/storage design.

### Documentation Reconciliation

| Document / Area            | Revision Action                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Root AGENTS Section 6      | Lightning cosmetic authority; shared imports, explicit formatting, logical spacing and structured JSDoc      |
| Server AGENTS Sections 5–6 | Model/service/controller/router/validator organization; Node-compatible `.ts` emission; dotenv conventions   |
| Client AGENTS Section 5    | Transferable Lightning rules with idiomatic React/Next and distinct stylesheet imports                       |
| RAG SKILL applicability    | No-op: auth/scaffold task remains outside its applicability; no parsing/indexing/retrieval changes           |
| PLAN 01                    | No further change required: architecture, seven A01 IDs, Stage 01 status and review boundary remain accurate |
| CONTEXT                    | Appended actual revision decisions, evidence, failures/corrections and unchanged acceptance boundary         |
| MANUAL                     | Added source/import/environment procedures, synthetic dotenv checks and direct app testing approach          |
| Amendment R01–R02 / README | Reconciled dotenv, `.ts` compiler rewrite and direct app declarations; retained Stage 02 restrictions        |

### Scope And Inventory

- Revision additions beyond the earlier inventory: changed `.gitattributes`; added `server/src/config/shutdown.config.ts` and `server/tests/environment.test.ts`.
- Existing inventory paths were adapted in place, including current server source/tests/scripts, client source, formatter/TypeScript/package files, lockfile and affected documentation. No source files were removed during this revision.
- Final checkout inventory: 89 changed/untracked paths, six modified tracked files and 83 untracked files; staged set empty. HEAD and branch remain unchanged.
- No Git mutations, Docker service startup, real store/index writes, provider calls, private environment edits or Amendment 02 work occurred.
- Amendment remains `IMPLEMENTED, UNVERIFIED`; PLAN 01 remains `NOT YET BUILT`. Existing A01–A07 local passes and A08–A15/PLAN acceptance gaps remain at the same stage boundary.
- Proposed Stage 02 targets are unchanged: approved Scope MongoDB Atlas Local/Qdrant services, independent volumes and loopback ports, native API/client processes, isolated `scope_a01_acceptance` DB, ledgered synthetic fixtures/index writes and explicitly approved cleanup. Qdrant remains read-only.

### Additional Runtime Check Failure And Resolution

- After the readiness correction, all 119 tests passed in 33.81 seconds and server compilation succeeded. Compiled app import resolved 103 emitted relative imports and opened no connection/listener.
- The newly combined source smoke step then failed twice before Scope loaded: tsx called `node:os.userInfo()` and Windows returned `ERR_SYSTEM_ERROR`, `uv_os_get_passwd` / `ENOMEM`.
- A standalone user-info probe reproduced the restriction. Installed tsx source confirmed the lookup occurs before application import; this did not indicate an unresolved Scope import or datastore failure.
- Reviewed execution outside the sandbox of `node --import tsx tests/importSmoke.mjs --source` exited 0: source app imported without connection/listener activity; all 103 emitted relative imports resolved.
- Separated `test:import` (compiled Node, retained in root check) and `test:import:source` (source runner) so the additional platform-sensitive probe remains explicit. No runtime shim, secret disclosure, store connection or application startup was used.
- Separate client build, typecheck and format checks passed. Both application dependency audits returned zero vulnerabilities; both `npm ls --depth=0` commands exited 0 with no missing/extraneous packages.
- Offline Compose validation exited 0 using `DOCKER_CONFIG` pointed at a temporary config path and `docker-compose --env-file .env.example config --quiet`; no daemon/service action occurred.

### Final Revision Verification

| Executed Check                              | Result                         | Actual Evidence                                                                                                                                 |
| ------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                             | PASS, exit 0                   | Server strict types, 8 files / 119 tests in 33.46 seconds, server build/import/format; client build/types/format                                |
| Compiled Node import                        | PASS                           | 103 emitted relative imports resolved; socket/listener/Mongoose initialization blocked                                                          |
| Node + tsx source import                    | PASS, reviewed outside sandbox | Same synthetic app-import guard and 103 emitted targets; sandbox failure retained above                                                         |
| Server / client `npm audit --json`          | PASS, exit 0                   | Zero vulnerabilities in each graph                                                                                                              |
| Server / client `npm ls --depth=0`          | PASS, exit 0                   | Installed packages match current manifests; dotenv 18.0.10 added                                                                                |
| Offline `docker-compose ... config --quiet` | PASS, exit 0                   | Safe example configuration only; no services started                                                                                            |
| `git diff --check` / ignore checks          | PASS                           | No whitespace errors; private env/output paths ignored; only expected Git LF/CRLF informational warnings                                        |
| Changed-file / link review                  | PASS                           | 89 paths, 43 server source files; no stale Hono/Bun imports, relative `.js` TS imports, whitespace/EOF/LF issues or broken local Markdown links |

- Cosmetic review compared current models, services, controllers, routes, middleware, validators, configuration, types, errors and client shell with the inspected Lightning patterns. Existing adjacent cosmetic edits were preserved; controller parameter JSDoc was reconciled to current unused `_` parameters.
- Root check completed before the final comment-only JSDoc correction; subsequent formatting/source/documentation checks cover that correction. No runtime statement changed after the successful aggregate check.
- Final documentation formatting and inventory review are recorded by the completion check; earlier failures and unrun acceptance remain explicit.
- **Stage 01 STOP:** No Stage 02 or Amendment 02 execution is authorized by these local passes. Real MongoDB primary/index/transaction observations, native HTTP concurrency/revocation and native client startup remain outstanding.

## 2026-12-11 — Stage 01 Aliases, Health Routing And Model Validation

### Authorization And Preflight

- User approved the complete aliases/routes/indexes/validation plan and instructed implementation. During planning, the user selected Lightning `base` as the reference and retained Scope validation rules.
- Initial revision checkout: `plan-01`, HEAD `9248a468b5ed1dee7459ce80e4630fc4a1950563`, no staged files, six modified tracked files and 83 untracked files (89 paths total). Existing source and cosmetic edits were preserved.
- Read current applicable instructions, source/configuration, tests and latest evidence. Prior complete Amendment/PLAN reading and read-only Lightning references remain applicable; this task adds no RAG or client feature scope.
- Runtime remains Node 26.9.0 / npm 12.2.3 under the recorded user exception; Node 24 LTS remains the approved baseline and was not executed.

### Implementation And Interfaces

| Area               | Implemented Change                                                                                                                                  | Preserved Boundary                                                                                                 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Imports            | All twelve requested prefixes, including `@type/*` and `@/*`; extensionless cross-layer imports with `*.ts` path targets                            | Strict NodeNext; short same-domain relative `.ts` imports retained                                                 |
| Build / Tests      | Added exact development dependency `tsc-alias` 1.9.12; compile then rewrite to full relative `.js`; Vitest uses native Vite `resolve.tsconfigPaths` | Plain Node production execution, no runtime alias loader or bundler                                                |
| Health / Errors    | Added health Router using existing controller; mounted at `/api/health`; restored routes → 404 → error middleware order                             | Same health response/dependency behavior and safe JSON error/status contract                                       |
| Indexes            | Removed duplicate config module; shared utility reads actual `model.schema.indexes()` definitions                                                   | Unique email/token, user lookup and cleanup TTL unchanged; no automatic indexing or destructive synchronization    |
| Index Verification | Create missing declared indexes, reject incompatible unique/TTL/sparse/partial/collation metadata and verify results                                | Initialization stays outside app imports and before listening                                                      |
| Validation         | Static field messages, explicit constraints, shared name/email schemas and model required/hash/date messages                                        | Names 1–100 Unicode code points, normalized email max 254, exact register/login passwords and hidden stored hashes |
| Public Errors      | Only allowlisted static field messages can leave Zod middleware; unknown keys/arbitrary diagnostics remain generic                                  | Existing `{error, code}` shape and 422 validation status; no raw input/issues disclosed                            |
| Documentation      | Corrected misplaced environment-validator JSDoc and reconciled affected setup/convention instructions                                               | Environment loading and all auth/session contracts unchanged                                                       |

- No original ASCII-only name restriction, arbitrary email minimum, password composition regex or password trimming was restored. Stored hash fields do not receive plaintext password constraints.
- The index helper narrows current ordered numeric key directions and normalizes Mongoose unique tuples before calling the driver, without unchecked type assertions. Other index kinds need an explicit future extension; all current required indexes use numeric ascending keys.
- `schema.indexes()` owns the declarations; mocked index tests reuse the real schemas and prove an added declaration is consumed without editing another metadata list.
- Health HTTP tests now exercise the actual app/Router mount; unknown routes must return safe JSON rather than Express default HTML.
- Cross-layer source/tests and mock specifiers were updated consistently. Compiled smoke checks reject unresolved project aliases and verify every emitted relative target, including entrypoint-only modules.
- Renamed `server/src/config/indexes.config.ts` to `server/src/utils/indexes.ts`; removed only the obsolete generated JavaScript/map for the old module. No data or unrelated source cleanup occurred.

### Checks, Failures And Corrections

| Executed Check                | Result / Observed Evidence                                                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Dependency install            | Exit 0; 39 development/transitive packages added with install scripts disabled; no global installation                                  |
| Initial build/type iterations | Failed: TS2345 for Mongoose IndexDefinition versus driver IndexSpecification, then Mongoose unique tuples versus driver boolean options |
| Type Corrections              | Runtime-narrow ordered key directions and normalize unique options; no broad casts or compiler relaxation                               |
| Test import cleanup           | Strict checking caught unused Session/onError imports after fixture/health refactoring; removed obsolete imports                        |
| First revised suite           | 8 files, 130 tests passed in 34.24 seconds; observed a deprecated `validateSync` warning in the new model test                          |
| Deprecation correction        | Changed the new test to awaited model validation with an explicitly narrowed unknown failure                                            |
| Final `npm run check`         | PASS, exit 0: server typecheck, 130 tests, build/rewrite, import/format and client build/typecheck/format                               |
| Final deterministic suite     | 8 files / 130 tests, 35.47 seconds; no deprecated validation warning                                                                    |
| Compiled Node import          | PASS, exit 0: 107 emitted relative targets resolved; no project aliases or app connection/listener activity                             |
| Source Node + tsx import      | PASS, exit 0 through reviewed outside-sandbox execution; same synthetic configuration and app-side-effect guard                         |
| Server audit / package graph  | PASS, exit 0; zero vulnerabilities, `npm ls --depth=0` clean; tsc-alias 1.9.12 installed                                                |
| Git whitespace / inventory    | PASS; unchanged branch/HEAD, nothing staged; only expected LF/CRLF informational warnings                                               |

- Added meaningful regressions for model-owned index changes, partial/collation incompatibility, Unicode name/email boundaries, static messages, unknown-key/diagnostic non-disclosure and model required/hash/date failures. Earlier password/crypto/session/origin/rate-limit cases continue passing.
- Source-runner verification used the already documented reviewed execution path because this Windows sandbox blocks tsx user-info lookup. No new production workaround or application startup was added.
- Client source/dependencies and Compose definitions were unchanged. Client checks passed in the aggregate; the previous offline Compose/audit evidence remains historical and was not represented as a new run.
- No real MongoDB/Qdrant/index writes, native application startup, refresh race, transaction rollback or provider acceptance occurred. These remain Stage 02.

### Documentation Reconciliation And Inventory

| Document / Section             | Action / Reason                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS Section 6          | No further edit: existing shared style/import/JSDoc rules remain accurate; backend mechanisms belong in server instructions |
| Server AGENTS Sections 5 And 7 | Updated alias/build/test resolution, singular `@type`, static validation-message rules and model-owned index initialization |
| Client AGENTS                  | No-op: no client implementation change; framework import conventions remain accurate                                        |
| RAG SKILL applicability        | No-op: auth/scaffold/model validation remains outside pipeline applicability                                                |
| PLAN 01                        | No further change: architecture and seven A01 acceptance IDs remain unchanged                                               |
| Amendment R01–R04              | Reconciled explicitly approved alias tooling, health Router, safe field messages and model-owned index initialization       |
| README / MANUAL                | Updated current imports/build procedures, model-derived startup checks, routing and validation behavior                     |
| CONTEXT                        | Appended actual implementation, failures/corrections, verification and preserved review boundary                            |

- New paths: `server/src/constants/validation.ts`, `server/src/routes/health.routes.ts`; moved path: `server/src/utils/indexes.ts` (old config path removed).
- Adapted current server source/tests in place plus server package/lock, TypeScript/build/Vitest configs and affected documentation; the earlier complete path inventory remains historical.
- Final inventory: 91 changed/untracked paths; six modified tracked files, 85 untracked files, nothing staged; 45 server source files and 90 project-alias specifiers reviewed. Local link/whitespace/EOF/LF checks found no issues.
- The final formatting/documentation check covers appended evidence. No production logic changed after the successful aggregate run.

### Acceptance And Stage 01 STOP

- A01–A07 remain PASS for local deterministic scope. A08–A14 remain NOT RUN; A15 still spans both stages. All seven PLAN A01 acceptance items and P01/P02 retain their outstanding integrated evidence.
- Amendment 01 remains `IMPLEMENTED, UNVERIFIED`; PLAN 01 remains `NOT YET BUILT` overall.
- User/session registration remains transactional; explicit expiry checks remain independent of TTL cleanup. Refresh still uses single-use compare-and-swap, and logout/protected routes still depend on persisted sessions.
- **Stage 01 STOP:** Await user review and explicit Stage 02 approval for the existing proposed Scope services/ports/volumes, isolated acceptance DB, ledgered fixtures/index writes and scoped cleanup. No Git mutations, Docker startup or Amendment 02 work occurred.

## 2026-12-11 — Amendment 01 Stage 02, Server-Only Acceptance

### Authorization And Preserved State

- User explicitly approved the server-only Stage 02 plan and implementation, existing Scope MongoDB/Qdrant usage, isolated writes/index setup, controlled failures and ledgered cleanup.
- User excluded all client checks and requested preservation of edited `.env` files, Qdrant v1.20.2 and the existing environment-validator schema structure.
- User-reported registration/login/refresh/auth success is historical user evidence. The independent native checks below establish agent-observed results.
- Checkout remained `plan-01`, HEAD `9248a468b5ed1dee7459ce80e4630fc4a1950563`; no Git mutation, application image build, provider call or Amendment 02 work.
- Initial read-only status showed the existing six modified tracked documents/configuration paths plus untracked implementation files. Existing user source and settings were preserved.
- Re-read applicable root/server instructions, approved PLAN/current amendment, affected source/tests and previous CONTEXT/MANUAL evidence. No RAG mechanics were involved.

### Preparatory Implementation And Decisions

| Change               | Actual Behavior / Rationale                                                                                                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Development Watcher  | `npm run dev` uses nodemon with `--watch src --ext ts --exec "node --import tsx" src/server.ts`; aliases and plain compiled Node remain intact                                                                                                            |
| Nodemon Version      | Installed 3.1.14 initially; npm audit reported two moderate minimatch-related advisories. Used npm's same-major remediation, 3.1.11; final install audit: zero vulnerabilities                                                                            |
| Index Lifecycle      | Removed `server/src/utils/indexes.ts`; model declarations remain authoritative. Explicit `db:setup` uses `createCollection`/`createIndexes`; startup uses read-only `diffIndexes().toCreate` and preserves unrelated indexes                              |
| Environment Schema   | Preserved `globalValidatorSchema`, `secretValidatorSchema`, `qdrantValidatorSchema`, `mongodbValidatorSchema`, `envValidatorSchema`, group/property names and ordering; tightened integer port, bind address, URL/database, secret and boolean validation |
| Origin Policy        | User-approved `*` works only in development/test, permitting Postman without Origin and reflected credentialed browser CORS with Vary. Production rejects wildcard configuration and requires exact mutation Origin                                       |
| Cookie Boolean       | Fixed `z.coerce.boolean()` treating the string `false` as true; explicit enum transformation now preserves false                                                                                                                                          |
| Access Signing Key   | As explicitly selected during planning, unchanged access-secret text is UTF-8 key material, minimum 64 bytes. Refresh HMAC hex decoding and cookie-signing string remain unchanged                                                                        |
| Access Compatibility | Previously issued access JWTs need refreshing. Existing refresh sessions remain compatible; no secret rotation or private-file edits                                                                                                                      |
| Dotenv               | Restored quiet module-relative loading, process-environment precedence, test skipping, safe missing/unreadable-file behavior and suppression of raw Zod diagnostics                                                                                       |
| Structure And Style  | Retained Lightning-derived MVC, operation files, aggregators, aliases, controllers/routes and model semantics; applied existing Prettier/JSDoc conventions                                                                                                |
| Typecheck Scope      | Added `scripts/**/*.ts` to the no-emit check so explicit database setup is checked; emitted production build remains source-only                                                                                                                          |

### Infrastructure Identity And Runtime Observations

| Boundary                 | Observed Evidence                                                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Host Runtime             | Node v26.9.0 / npm 12.2.3; approved Node 26 exception. No Node 24 execution claim                                                                                                              |
| Docker Context / Project | `desktop-linux` / `scope`                                                                                                                                                                      |
| MongoDB                  | Existing `scope-mongodb-1`, `mongodb/mongodb-atlas-local:8.0`; loopback 27017; writable primary, replica set `mongodb`; Docker health `healthy` while running                                  |
| Qdrant                   | Existing `scope-qdrant-1`, `qdrant/qdrant:v1.20.2`; loopback 6333; actual collection/readiness requests succeeded. Existing container has no Docker HEALTHCHECK; no Docker health-status claim |
| Persistent Volumes       | `scope_mongodb_data`, `scope_mongodb_search`, `scope_mongodb_config`, `scope_qdrant_data`; same names, destinations and images before/after                                                    |
| Preflight Service State  | Both containers were stopped, despite having been started earlier by the user. Started only these existing containers, with no pull/recreation                                                 |
| Acceptance Database      | Only `scope_a01_acceptance`; explicit setup created users/sessions collections and required indexes. Normal `scope` database was read-only                                                     |
| Owned HTTP Targets       | Loopback 8081–8083; normal 8080 process was untouched. Proxy listeners used owned ephemeral loopback ports                                                                                     |
| Final Service State      | Both containers restored to stopped (`exited`), matching execution preflight; owned application/proxy processes stopped                                                                        |

### Executed Commands And Results

| Command / Check                                                          | Result                                                                                                                                                    |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read-only `git branch --show-current`, `git rev-parse HEAD`, status/diff | Expected checkout; no staged changes or Git writes                                                                                                        |
| Exact-container Docker inspect/start/stop                                | Existing Scope resources reused and original stopped state restored; images/volumes unchanged                                                             |
| `npm --prefix server run typecheck`                                      | PASS, including explicit database setup script                                                                                                            |
| `npm --prefix server test`                                               | PASS: 8 files, 132 tests, 38.87 seconds on final expanded suite; earlier 126-test run also passed                                                         |
| `npm --prefix server run build`                                          | PASS: strict TypeScript emit followed by existing tsc-alias rewrite                                                                                       |
| `npm --prefix server run test:import`                                    | PASS: 106 emitted relative targets; compiled app imported without datastore/listener initialization                                                       |
| `npm --prefix server run test:import:source`                             | PASS through reviewed execution outside the Windows tsx user-info sandbox restriction; 106 targets, no datastore/listener initialization                  |
| Server format and `format:check`                                         | PASS; all matched files use Prettier style                                                                                                                |
| Explicit setup against isolated DB                                       | PASS, twice; actual user email unique, session token unique, user lookup and deletesAt TTL=0 index metadata recorded                                      |
| `node --import tsx scripts/acceptanceStage02.mjs` from server            | PASS twice: 14 native/integration acceptance groups per run; exit 0                                                                                       |
| Actual `npm run dev` and compiled entry point                            | PASS; second complete runtime run used the actual npm command and nodemon 3.1.11                                                                          |
| TypeScript Watch Event                                                   | PASS: an owned npm/nodemon process restarted after a TypeScript file timestamp event; health returned 200; source bytes unchanged and timestamps restored |
| `node --check server/scripts/acceptanceStage02.mjs`                      | PASS after final ledger/error-reporting hardening                                                                                                         |
| `git diff --check`                                                       | PASS; Git emitted existing LF/CRLF configuration warnings, not whitespace errors                                                                          |
| Client Checks                                                            | NOT RUN in this stage, explicitly excluded by the user; retain prior dated Stage 01 static/build evidence                                                 |

### Native And Real-Store Acceptance Evidence

- Private run records: `.stage01/stage02-mxittbmv.json` and `.stage01/stage02-mxitxg4q.json`; Git-ignored, synthetic identifiers/metadata only, no credentials/tokens/hashes.
- Each run used six unique synthetic email intents, including two rollback intents. Fixture absence was checked before registration.
- Registration returned 201, normalized email/name and exactly the public user DTO/access-token JSON fields. Current-user and exact-password login succeeded over native HTTP.
- Actual stored password matched Argon2id parameters `m=19456,t=2,p=1`; exact Unicode/whitespace password verified and its trimmed form failed.
- Correctly signed cookie contained an opaque refresh token; actual persisted value matched HMAC-SHA256 using the unchanged decoded refresh secret, rather than the raw token.
- Cookie attributes/units matched host-only path `/`, HttpOnly, SameSite Strict and refresh seconds; local false omitted Secure. Production-configured set/clear headers included Secure. This was HTTP header evidence, not browser HTTPS/TLS acceptance.
- Concurrent normalized duplicate registration returned one 201 and one 409; real MongoDB held one user and one initial session.
- Real Mongoose transactions rolled back after the user write and separately after actual session creation. Integration-only service-boundary fault injection used actual replica-set writes/AsyncLocalStorage; both attempted user and session records were absent afterward. Native registration success was tested separately.
- Concurrent refresh of one cookie returned one 200 and one 401. Consumed cookie replay failed; the winner remained usable and rotated again. Logout revoked the session, cleared the cookie and caused the issued access JWT to fail on the next protected request. Missing/tampered/repeated logout returned 204.
- Rejected malformed, expired, incorrectly signed, wrong-algorithm, invalid ObjectId, wrong issuer/audience, future-issued and user/session-mismatched JWTs.
- A deliberately expired persisted session with future `deletesAt` remained physically present while protected access and refresh both returned 401; authorization did not depend on TTL timing.
- Native malformed JSON/operator/extra/query inputs, safe error shapes and 404 behavior passed. Development/test wildcard supported missing Origin and reflected browser origins/preflight; production rejected missing/foreign mutation Origin and wildcard configuration.
- Fresh owned processes exercised unchanged independent 10-credential/60-session budgets; subsequent requests returned safe 429 while health remained 200. No production limits were weakened or reset through new endpoints.
- Owned MongoDB/Qdrant TCP forwarding proxies simulated unavailable dependencies without stopping the real containers. Health returned safe 503 within the asserted 12-second outer bound and recovered after forwarding resumed; dependency clients retain 5-second connection/request bounds.

### Cleanup And Preservation

- Both run ledgers report `completed=true`, all 14 groups passed, `usersRemaining=0`, `sessionsRemaining=0`, `normalPreserved=true`, `privateFilesUnchanged=true`.
- Cleanup removed only intended synthetic email/user records and their sessions; no database drop, index drop/synchronization or volume deletion. Empty acceptance collections/indexes intentionally remain.
- Normal Scope documents/counts/indexes were compared through private in-memory digests/metadata before and after each run; no private values were logged. Qdrant collection names remained unchanged; no vector writes occurred.
- All three private `.env` files were compared by digest and remained byte-for-byte unchanged across runtime acceptance.
- Final harness hardening also records session IDs, persists the active check before execution and suppresses assertion actual/expected values to keep future failures from exposing token/hash values. Existing run ledgers primarily identify cleanup through emails/user IDs and verified zero remaining owned sessions.
- Harness reuse refuses unknown collections, existing documents or missing prior cleanup ownership evidence. It does not start/stop infrastructure itself; those states must be managed through preflight/closure.

### Failures, Corrections And Limits

| Actual Issue                                                                               | Correction / Limit                                                                                                                                                   |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial nodemon install and later npm metadata read hit default-cache EPERM in the sandbox | Reviewed execution used the existing cache; package/lock installation succeeded. No host-account/cache reset                                                         |
| Attempted Python edit could not start the Windows Store Python alias                       | No changes from that attempt; used the available Node runtime                                                                                                        |
| Temporary validator-edit generator lost a regex escape                                     | Inspected source and corrected before compilation/acceptance; strict typecheck passed                                                                                |
| Format/typecheck initially invoked at root, which lacks those individual scripts           | Used the actual server package scripts; no fabricated pass                                                                                                           |
| Compiled import smoke initially failed configuration validation                            | Its synthetic fixture lacked HOST/expiry/secure settings after user schema changes; supplied complete isolated synthetic configuration, reran successfully           |
| Nodemon 3.1.14 introduced two moderate advisories                                          | Installed same-major 3.1.11 as recommended by npm audit; installation reported zero vulnerabilities; reran native development acceptance                             |
| Temporary documentation generator had an escaped-backtick syntax error                     | No documentation mutated by the failed parse; corrected and reran                                                                                                    |
| Docker inspect assumed Qdrant had `.State.Health.Status`                                   | Conditional inspect confirmed no Docker HEALTHCHECK; actual Qdrant HTTP readiness passed                                                                             |
| Windows harness process teardown                                                           | Owned-tree termination proves cleanup, not OS-signal graceful shutdown. No claim of native SIGINT/SIGTERM delivery; existing bounded shutdown implementation remains |
| Client / Browser / Node 24                                                                 | Explicitly untested in this stage. No client/auth UI, browser TLS/cookie policy or Node 24 execution claim                                                           |

### Acceptance Matrix And PLAN Crosswalk

| ID  | Current Result           | Evidence / Approved Boundary                                                                                        |
| --- | ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| A01 | PASS                     | Same checkout, retained source/user changes, final inventory and no Git mutations                                   |
| A02 | PASS                     | Strict checks, 132 tests, build and source/compiled side-effect-free imports                                        |
| A03 | PASS, Historical         | Stage 01 scaffold typecheck/build evidence retained; no client checks rerun                                         |
| A04 | PASS                     | Strict Zod/Mongoose tests plus native malformed/operator/extra input rejection                                      |
| A05 | PASS                     | Real deterministic crypto tests plus actual persisted hashes/JWT/cookie runtime evidence                            |
| A06 | PASS                     | Deterministic service/API tests plus native session, origin, rates and safe errors                                  |
| A07 | PASS                     | Environment tests, private-file preservation, current infra identity and import checks                              |
| A08 | PASS, Approved Exception | Real stores, replica-set/index metadata, npm dev/compiled server; client runtime excluded by explicit user decision |
| A09 | PASS                     | Native register/login/current user and actual hashes/DTO/cookies                                                    |
| A10 | PASS                     | Duplicate race and two real transaction rollback boundaries                                                         |
| A11 | PASS                     | Claims/binding/input/origin rejection; expired session still present before cleanup                                 |
| A12 | PASS                     | Single-winner refresh, replay, winner usability, logout/revocation/idempotence                                      |
| A13 | PASS                     | Native validation/CORS/rates/404 plus controlled proxy-outage 503/recovery                                          |
| A14 | PASS                     | Zero remaining fixtures, unchanged normal DB/Qdrant/private files, restored owned resources                         |
| A15 | PASS                     | Current documents reconciled, both stages and scope exception recorded                                              |

| PLAN ID   | Current Result           | Evidence                                                                                                            |
| --------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| A01.01    | PASS, Approved Exception | Server static/native/dev/build checks and historical client static/build checks; client runtime excluded            |
| A01.02    | PASS                     | Owned loopback stores, primary replica set, actual indexes and transactions                                         |
| A01.03    | PASS                     | Native auth, stored hashes, duplicate race and rollback                                                             |
| A01.04    | PASS                     | Invalid credentials/claims/IDs/bindings and expired/revoked sessions                                                |
| A01.05    | PASS                     | Refresh CAS/replay and logout revocation/clear                                                                      |
| A01.06    | PASS                     | Current origin policy, safe errors/validation and unchanged rate budgets                                            |
| A01.07    | PASS                     | Native real-store HTTP and fixture/private/unrelated-state preservation                                             |
| P01 / P02 | PASS, A01 Contribution   | Foundation/auth milestones satisfied within the approved server-only exception; downstream milestones remain absent |

- Amendment 01: `IMPLEMENTED & VERIFIED` for the specifically approved server-only scope/exception.
- PLAN 01: `NOT YET BUILT`; ingestion, RAG, UI and packaging acceptance remain downstream work.
- STOP after this Amendment. No Amendment 02 implementation or Git mutation is authorized by completion.

### Documentation Reconciliation

| Document      | Reviewed Boundary / Outcome                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS   | Updated current maturity with explicit client-runtime exception; broader architecture/governance unchanged                  |
| Server AGENTS | Updated maturity, nodemon development, explicit index setup/read-only startup, origin/secret/boolean contracts              |
| Client AGENTS | Only clarified that client runtime was explicitly excluded; scaffold/auth-UI status unchanged                               |
| RAG SKILL     | No-op: auth/foundation acceptance does not affect ingestion/retrieval/provider mechanics; no RAG work performed             |
| PLAN 01       | Preserved all seven acceptance IDs and PLAN status; updated A01 observation, approved defaults and watcher                  |
| CONTEXT       | Added actual commands/results, approvals, defects/corrections, runtime ledger and crosswalk                                 |
| MANUAL        | Replaced proposed runtime procedure with exercised server-only reproduction, safe cleanup and updated config/index commands |
| README        | No-op: file absent and evaluator-facing full application startup remains A04; current reproduction lives in MANUAL          |

### Changed Paths For This Stage

- Documents: `AGENTS.md`, `server/AGENTS.md`, `client/AGENTS.md`, `prompts/PLAN_01/PLAN_01.md`, `prompts/PLAN_01/CONTEXT.md`, `prompts/PLAN_01/MANUAL.md`.
- Server configuration: `server/package.json`, `server/package-lock.json`, `server/tsconfig.json`.
- Source: `server/src/app.ts`, `server/src/config/init.config.ts`, `server/src/constants/environment.ts`, `server/src/middlewares/origin.middleware.ts`, `server/src/utils/token.ts`, `server/src/validators/constants/env.validator.ts`; removed `server/src/utils/indexes.ts`.
- Tests: `server/tests/crypto.test.ts`, `server/tests/importSmoke.mjs`, `server/tests/infrastructure.test.ts`, `server/tests/validation.test.ts`.
- New scripts: `server/scripts/setupDatabase.ts`, `server/scripts/acceptanceStage02.mjs`.
- Existing Compose source, Qdrant version and private environment files unchanged. `server/src/server.ts` watch-check bytes unchanged.

### Final Closure Checks

- Final checkout unchanged: `plan-01` / `9248a468b5ed1dee7459ce80e4630fc4a1950563`.
- Final inventory: 6 tracked modified paths, 85 untracked paths, 0 staged paths (91 total); this includes preserved pre-existing implementation work.
- Relative documentation links: 20 checked, zero missing targets. Private root/server/client environment files and runtime ledgers are Git-ignored.
- Acceptance ports 8081–8083 have no remaining listener; both exact Scope containers are stopped with original images/volumes.
- Removed only stale generated `dist/utils/indexes.js` and source-map artifacts after deleting the source utility; no runtime reference remains.

## 2026-12-11 — Documentation Reconciliation Correction

### Authorization And Scope

- User requested required documentation updates only; no source, configuration, secrets, application tests, services or Git state were changed by this task.
- The prior Stage 02 entry marked A15 PASS before reconciling the amendment itself. That documentation-complete claim was premature; the discrepancy was detected during the user's follow-up review.
- Preserve the prior entry as history. This documentation-only correction closes the missing reconciliation; runtime acceptance evidence and its server-only scope remain unchanged.

### Corrected Documents

| Document                | Correction                                                                                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Amendment 01            | Updated current status and recorded separate Stage 02 approval/client exclusion; reconciled nodemon, explicit index setup/read-only startup, origin policy and JWT/refresh/cookie encodings |
| Amendment 01 Acceptance | Preserved the original Initial Result matrix; added current results and CONTEXT/MANUAL references, with the A08/client-runtime exception explicit                                           |
| Client AGENTS           | Clarified that client runtime checks were excluded from Stage 02 rather than an outstanding Amendment 01 execution gate; auth UI remains future work                                        |
| CONTEXT                 | Recorded the missed documentation update, correction and retained verification boundary                                                                                                     |

### Reviewed No-Op Documents And Boundaries

- Root/server AGENTS, PLAN 01 and MANUAL already reflect the approved server-only verified state and current runtime/configuration decisions; no further edits required.
- RAG SKILL remains unchanged: no ingestion, retrieval, provider or provenance contract changed.
- No README was introduced; existing reproduction remains in MANUAL, with full evaluator-facing application setup still downstream.
- A15 is now PASS following this correction. Amendment 01 remains `IMPLEMENTED & VERIFIED` within the explicitly approved server-only scope; PLAN 01 remains `NOT YET BUILT`.
- Verification for this task is limited to documentation text consistency and relative-link checks; no application tests, builds or runtime checks were rerun.
- An initial documentation-edit command had a JavaScript string-escaping syntax error and made no edits; corrected before applying these changes.
- Added the current amendment to its documentation-reconciliation checklist to prevent repeating this omission.
- Documentation validation: 27 relative links checked, no missing targets; superseded amendment status/watcher/index/authorization wording removed. No application execution performed.

## 2026-12-11 — Amendment 02 Stage 01 Implementation And Qualification Stop

### Authorization, Checkout And Preserved State

- User authorized Amendment 02 Stage 01 only and requested actual local fixtures, complete index-only ingestion, deterministic checks and eight-document reconciliation.
- Branch: `plan-01`; HEAD: `62192dce1844ac76c858444393c60cf82ed8c7c3`. Initial change: untracked Amendment 02 prompt; preserved and appended execution evidence.
- No staging, commit, branch change, reset, push or other Git mutation. No Docker command, application acceptance listener, real datastore operation, Gemini request or A03 work.
- Supertest owned temporary HTTP listeners; persistence/provider boundaries were mocked. Actual native extraction/tokenization used public/synthetic local fixtures only.
- Runtime: Windows x64; Node 26.9.0/npm 12.2.3 under the recorded user exception. Node 24 LTS remains baseline; Linux/Node 24 execution was not performed.
- User explicitly approved (1) the pinned bundled native NAPI adapter, and (2) an internal durable File `recoveryRequired` boolean for ambiguous remote-write recovery.
- Applicable RAG skill was used. Protected skill reconciliation needed a scoped sandbox escalation; automatic review approved the requested documentation write.

### Independent Implementation

| Boundary        | Result                                                                                                                                                                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Five APIs       | Authenticated POST/GET collection and GET/PATCH/DELETE item under /api/files; strict inputs, explicit owner/null-project predicates, safe metadata DTO                               |
| Model           | Canonical ObjectIds, immutable revision/type/size, lifecycle enum, null project, internal recovery flag, model-owned listing index                                                   |
| Upload          | Route-only Multer memory storage, one file/two metadata fields, bounded parts/bytes, strict UTF-8 and MIME/extension/signature checks                                                |
| Admission       | One per user/two global before buffering; 10 attempts/user/15 minutes; deadline/abort teardown; slots held until relevant awaited work settles                                       |
| TXT             | Actual Kreuzberg Markdown-aware token chunker, pinned local artifact, 512/64 targets, final token check including prefixes; no bespoke splitter                                      |
| Provider        | Actual official SDK wire tests with mocked fetch; exact content counts capped at 2000, ordered batches at most 16, document task, dimension 768; bounded transient embedding retries |
| Vector          | UUID points, exact eight-field payload, completed wait/strong upsert/delete, exact scoped absence check; cap 64 (orchestration currently writes each at-most-16 embedding batch)     |
| Setup/Readiness | Explicit MongoDB/File and Qdrant setup code; no execution. Read-only index/collection/model/index verification, then bounded interrupted-ingestion reconciliation                    |
| Lifecycle       | Durable marker before upsert, acknowledged boundary before clearing, guarded ready activation, exact-state ambiguity resolution, safe settled-write compensation                     |
| Deletion        | Mark unavailable; exact owner/file all-revision cleanup and absence before guarded canonical removal; retain retryable metadata on failure                                           |
| Exclusions      | No original/text blob storage in MongoDB, document filesystem service, download/view/reconstruction, query embedding, retrieval, Ask, generation, SSE, client source or packaging    |

- Independent code exists and local regression checks pass; complete PDF ingestion is not implemented to the approved fidelity contract.
- PDF requests currently return safe 503 `SERVICE_UNAVAILABLE` before native/provider scheduling. A processing record, if already created by orchestration, becomes failed; original bytes remain memory-only.
- The prospective page/table adapter is retained behind this gate for review. Its successful table/header/long-PDF behavior is not claimed.
- Metadata edits preserve revision/vector identity. Mutation locks now include owner and file identity, preventing a foreign owner's collision from exposing a busy state.
- List input/output schemas are separate because the existing `validatedInput` helper reparses locals; transformed numeric pagination must use its output schema.

### Pinned Dependencies And Public Assets

| Package                 | Exact Installed Version          | License / Runtime                                               |
| ----------------------- | -------------------------------- | --------------------------------------------------------------- |
| @kreuzberg/node         | 4.10.2                           | MIT; native Windows x64 loaded on Node 26; Node >=22 declared   |
| @huggingface/tokenizers | 0.2.0                            | Apache-2.0; same local artifact used to verify final chunk size |
| @google/genai           | 3.9.0                            | Apache-2.0; Node >=22 declared; no live call                    |
| multer / @types/multer  | 2.5.0 / 2.3.0                    | MIT; route-scoped memory storage                                |
| Existing Qdrant SDK     | Locked 1.20.x selection retained | No unrelated dependency upgrade                                 |

- Installs used `--ignore-scripts`; no blanket install-script approval or global install.
- Public tokenizer: `Xenova/gpt-4o` / o200k_base, revision `7956d98f2a83b2751a98ea7136fdf7fe6cf54e69`, tokenizer.json SHA-256 `43a3ad4618a6a938f8c2614154ea10c31ad53a62d5683ae0b0e6133575cef07e`.
- `node server/scripts/setupTokenizer.mjs` executed successfully. Public cache is server/.cache/tokenizers; startup verifies artifact and refs/main. No document goes to Hugging Face.
- Native HF cache resolution originally panicked when Windows home was unavailable despite sizingCacheDir. The adapter sets HF_HOME to the public tokenizer cache; subsequent actual tests passed.
- The native package declares Linux GNU x64/arm64 optional bindings; no Linux or packaged execution is claimed.
- Native public wrapper drops Markdown chunker/heading, OCR-disable and resource-limit fields. Approved adapter loads the generated package-root NAPI entry and checks package version; internal layout is an explicit upgrade dependency.
- Supplementary PDF qualification acquired Kreuzberg's default local layout assets (Apache-2.0), not a replacement parser or embedding model. No fixture contents were transmitted.
- Layout model revision: `Kreuzberg/layout-models@127e2b5effb43c3fdcae9e5764019b92f67c9c92`.
- RT-DETR: 169089059 bytes, SHA-256 `3bf2fb0ee6df87435b7ae47f0f3930ec3dc97ec56fd824acc6d57bc7a6b89ef2`; TATR: 30158413 bytes, SHA-256 `c11f4033da75e9c4d41c403ef356e89caa0a37a7d111b55461e7d5ba856bb6b6`.
- Upstream RT-DETR manifest's size differed, but its SHA-256 matched. The qualification script pins the actual verified size and checksum.
- These assets live only in ignored server/.cache/kreuzberg and are not runtime prerequisites while PDF ingestion is gated.

### Actual Qualification Failure

| Fixture                       | Native Observation                                                                                                                                        | Acceptance                                                         |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Synthetic simple/two-page PDF | Native pages 1/2 and expected text observed; earlier page-local adapter worked                                                                            | Basis only; not full PDF qualification                             |
| Long Unicode TXT              | All 800 fact sentinels covered, deterministic output, actual token bound and overlap; invalid UTF-8/binary/empty rejected                                 | PASS local                                                         |
| Native Markdown table         | Library produces table chunks but does not repeat source headers                                                                                          | Thin header adapter required; PDF integration remains unqualified  |
| table_document.pdf            | One physical page, one result-wide structured table, zero page tables, native page content does not contain the exact table Markdown; nine layout regions | FAIL table/page/source-order qualification                         |
| table_curves.pdf              | One physical page, one result-wide structured table, zero page tables; exact Markdown cannot be found in native page content; four regions                | FAIL table/page/source-order qualification                         |
| Native malformed/textless     | Actual malformed bytes rejected; deterministic textless PDF returns no evidence with OCR disabled                                                         | PASS native basis                                                  |
| copy_protected.pdf            | Real permission-encrypted PDF extracts without a password but metadata.isEncrypted is true                                                                | Do not assume parser rejection; product currently rejects all PDFs |
| scanned.pdf                   | Public scan has an embedded text layer; native content remains nonempty with OCR disabled                                                                 | Not evidence of image-only scanned-PDF rejection                   |

- First runs without local layout assets yielded zero tables and zero processingWarnings. Layout initialization can silently degrade; empty warnings do not establish success.
- With checksum-verified RT-DETR/TATR loaded, structured tables appear only at the result-wide level, with no usable page-table spans for ordered chunking. Native page plain content and global Markdown are inconsistent for these fixtures.
- First structured header cells are blank in both outputs; header association remains unestablished. Blank cells alone are not a universal proof of lost content.
- `node server/scripts/qualifyPdf.mjs` executed and exited 1, reporting mapped:false for both fixtures. This is an outstanding failure, not an expected-success waiver.
- Per Amendment R01, stop affected PDF work; no fallback installed, tokenizer/model substituted, layout algorithm written or fidelity requirement waived.
- Outstanding: successful mixed text/table ordering, complete header/row coverage, split-table context, long/multi-column PDF evaluation and effective PDF page-limit/cancellation integration. Image-only scanned and password-required encrypted cases remain incomplete.
- Library/native limits do not establish a hard process memory/time ceiling. Await outstanding native work and discard late results; the single-process deadline cannot force-kill arbitrary native work.
- Extraction caches, OCR, extracted images and postprocessor diagnostics are disabled. Intentional public fixture PDFs and public model/tokenizer artifacts are distinct from uploaded originals.

### SDK And Recovery Decisions

- Installed Gemini Developer API SDK rejects autoTruncate:false before a request. The adapter instead calls the selected model's countTokens for exact content, rejects missing/nonpositive/overflow counts, then embeds. Live counting support and truncation behavior still need combined Stage 02 confirmation.
- Exact SDK wire tests verify batchEmbedContents shape, ordered model/content/task/dimensions, no unsupported autoTruncate, malformed vectors, permanent/transient failures and late-result cancellation.
- Local tokenizer counts are for deterministic chunk sizing; Gemini counts are a different embedding-space budget and cannot be inferred from local tokens.
- Qdrant is derived state and cannot authorize access. Canonical owner/null-project/status/revision predicates precede operations; future Ask must also require recoveryRequired:false.
- Unknown Qdrant transport completion may apply after an error. Durable uncertainty survives restart, prevents ready activation/successful deletion, and blocks startup for separately approved recovery. A delete/count observation does not fence a delayed upsert.
- A cancellation racing an already-dispatched canonical activation may leave a fully indexed ready record. The service now rechecks cancellation before returning success; it does not delete committed valid evidence. This is an explicit limit, not a guarantee that remote canonical writes can be cancelled. Strict no-late-commit acceptance remains unresolved.
- Confirmed completed writes permit exact-revision compensation. Lost canonical activation responses require an exact canonical read; committed ready records are not compensated.
- Reconciliation is capped at 100 processing records; over-limit startup fails before mutation. Failed/deleting metadata remains for explicit cleanup retry.
- Original-free recovery cannot resume parsing after restart. Re-parsing/rechunking and total index loss normally require re-upload; complete retained chunks may support suitable re-embedding.
- Qdrant stores sensitive text; Gemini processes it for embeddings. Provider retention, backups and already-delivered content are outside immediate delete guarantees.

### Executed Checks And Corrections

| Command / Boundary               | Observed Result                                                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dependency installation / audit  | Pinned installs succeeded with ignore-scripts; latest npm audit exited 0, zero vulnerabilities                                                    |
| Tokenizer setup                  | Exit 0; pinned public artifact/checksum cached                                                                                                    |
| Initial extraction suite         | 18 actual-library tests passed before later qualification cases                                                                                   |
| Initial full suite               | 5 failed / 145 passed: stale CORS expectation and unmocked File startup index boundary; corrected                                                 |
| Focused startup/extraction rerun | 24 passed                                                                                                                                         |
| New SDK tests                    | Exposed missing nonpositive provider-count rejection; corrected; wire tests passed                                                                |
| New API tests                    | Test Origin/status assumptions corrected to existing exact-origin and 422 validation contract; list reparsing defect corrected with output schema |
| New API rerun                    | 27 passed; actual Multer/JWT/TXT parsing, mocked stores/provider                                                                                  |
| Cancellation fixtures            | Real PassThrough/Multer premature close and deadline teardown pass; no listening server required                                                  |
| Public fixture corrections       | Symlink placeholders were followed to actual PDF bytes; table_curves is one page, renamed truthfully                                              |
| Negative PDF fixture assumptions | Permission encryption need not throw; public scanned fixture contains a text layer. Tests corrected to observed facts, not false rejection claims |
| Typecheck                        | Exit 0 before complete suite; later final result recorded below                                                                                   |
| Full server regression           | Exit 0: 14 files, 215 tests passed, 59.81 s; PDF qualification is separately failed                                                               |
| PDF qualification                | Exit 1: both fixtures fail page/table span mapping                                                                                                |
| Final checks                     | Build/import/format/hygiene results recorded below after execution                                                                                |

- Earlier focused Vitest command from repository root could not resolve server aliases; rerun from server/ succeeded.
- npm default cache encountered Windows EPERM; commands used the task cache under TEMP. No private values were read to resolve it.
- Several ad hoc fixture-edit command quoting/module-mode mistakes failed before execution; corrected using literal here-strings. No secret substitution occurred.
- Genuine AI mistakes: assuming the public wrapper preserved native options, assuming scanned/password fixture labels implied behavior, and reparsing transformed pagination through an input-only schema. Actual declarations, native execution and HTTP tests detected these; corrected source/evidence now distinguishes observations and unmet requirements.

### Amendment Acceptance Ledger

| ID  | Result At Stage 01 Stop                             | Evidence / Outstanding                                                                                                                                 |
| --- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A01 | PASS, platform limitation                           | Pinned artifacts/native Windows load/audit; declared Linux support only                                                                                |
| A02 | FAIL                                                | TXT/physical-page basis passes; representative PDF table/page/source fidelity fails                                                                    |
| A03 | BLOCKED                                             | Strict bytes/TXT/chunk limits pass; native malformed/textless/encryption basis observed; PDF page/scan/password integration incomplete                 |
| A04 | PASS local                                          | Actual File schema/index/DTO, strict input/output schemas, read-only startup and setup compatibility mocks                                             |
| A05 | PASS local                                          | HTTP auth-before-work, strict Multer, owner/global limits, rate/origin, real stream abort/deadline teardown                                            |
| A06 | PASS local                                          | Actual official SDK with mocked HTTP, model/task/count/order/dimension/retry/cancel checks                                                             |
| A07 | PASS local                                          | Exact vector filters/payload/UUID/ack/absence and explicit compatible setup mocks                                                                      |
| A08 | BLOCKED, partial local passes                       | TXT faults/recovery tests pass; canonical cancellation after update dispatch can still commit complete ready state; no hard cancellation fence claimed |
| A09 | PASS local                                          | Five APIs, two owners, identical missing/foreign errors, pagination and update allowlist                                                               |
| A10 | PASS local                                          | Metadata invariance, no download/storage module/raw original persistence; explicit public fixture/cache inventory                                      |
| A11 | Pending final checks below                          | Full regression pass; final build/import/format/hygiene recorded below                                                                                 |
| A12 | NOT RUN                                             | Combined Stage 02 isolated setup/native HTTP/provider indexing                                                                                         |
| A13 | NOT RUN                                             | Combined representative/provider limits; current PDF qualification must first be resolved                                                              |
| A14 | NOT RUN                                             | Real-store faults, recovery/restart and activation                                                                                                     |
| A15 | NOT RUN                                             | Native two-owner HTTP, invariance and non-retention                                                                                                    |
| A16 | NOT RUN                                             | Real restart/deletion/ledger cleanup and unrelated state                                                                                               |
| A17 | S1 reconciliation pending final hygiene; S2 NOT RUN | Eight documents reconciled; preserve independent status                                                                                                |

- PLAN A02.01–A02.09 retain approved revised semantics and remain NOT RUN for complete acceptance. Local contributions map through the Amendment Section 9 crosswalk.
- P03 remains unmet because PDF qualification/live embeddings are incomplete. P04 remains unmet because real lifecycle/isolation/restart evidence is unrun.
- A01's historical IMPLEMENTED & VERIFIED server-only acceptance and excluded client runtime remain unchanged; this is not a rerun of its live acceptance harness.

### Documentation Reconciliation And Inventory

| Document         | Reconciled Boundary                                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS      | Index-only architecture, parser/tokenizer, no originals, partial A02 maturity and separate-stage gate                                          |
| Server AGENTS    | Five APIs, File/recovery fields, native/provider/vector/setup/readiness/admission/lifecycle; no storage service                                |
| Client AGENTS    | Prospective metadata/citation excerpts only; removed original view/download; no source/runtime claims                                          |
| RAG SKILL        | Library-owned chunking, artifact, native qualification gate, provider counts, cache policy, model metadata and uncertainty/re-upload semantics |
| PLAN 01          | 12 API target, model/diagrams/stack, A02.01–09 supersessions, A03 exception, A04 volumes/UI and P03/P04                                        |
| Amendment 02     | Original matrix preserved; appended actual partial/failure status, approvals and linked evidence                                               |
| CONTEXT          | This chronological evidence and exact inventory                                                                                                |
| MANUAL           | Exercised local commands, offline qualification and unexecuted setup/combined Stage 02 boundary                                                |
| README / PLAN 02 | No-op: absent; no new PLAN 02 or evaluator-facing full application claims                                                                      |

- Exact changed/new paths at this snapshot (CONTEXT/MANUAL and later readiness test also updated):
- `.agents/skills/rag/SKILL.md`
- `.gitignore`
- `AGENTS.md`
- `client/AGENTS.md`
- `prompts/PLAN_01/PLAN_01.md`
- `server/.env.example`
- `server/AGENTS.md`
- `server/package-lock.json`
- `server/package.json`
- `server/scripts/setupDatabase.ts`
- `server/src/app.ts`
- `server/src/config/init.config.ts`
- `server/src/config/qdrant.config.ts`
- `server/src/constants/environment.ts`
- `server/src/errors/ApiError.ts`
- `server/src/validators/constants/env.validator.ts`
- `server/tests/api.test.ts`
- `server/tests/importSmoke.mjs`
- `server/tests/infrastructure.test.ts`
- `server/tests/setup.ts`
- `prompts/PLAN_01/AMENDMENTS/02_DOCUMENT_MANAGEMENT_AND_INGESTION.md`
- `server/scripts/qualifyPdf.mjs`
- `server/scripts/setupTokenizer.mjs`
- `server/scripts/setupVector.ts`
- `server/src/config/kreuzberg.config.ts`
- `server/src/constants/ingestion.ts`
- `server/src/controllers/file.controller.ts`
- `server/src/middlewares/upload.middleware.ts`
- `server/src/models/file.model.ts`
- `server/src/routes/file.routes.ts`
- `server/src/services/embedding.service.ts`
- `server/src/services/embedding/embedDocuments.ts`
- `server/src/services/file.service.ts`
- `server/src/services/file/get.ts`
- `server/src/services/file/inspect.ts`
- `server/src/services/file/list.ts`
- `server/src/services/file/lock.ts`
- `server/src/services/file/patch.ts`
- `server/src/services/file/remove.ts`
- `server/src/services/file/upload.ts`
- `server/src/services/ingestion.service.ts`
- `server/src/services/ingestion/extractDocument.ts`
- `server/src/services/ingestion/ingest.ts`
- `server/src/services/ingestion/reconcile.ts`
- `server/src/services/ingestion/validateUpload.ts`
- `server/src/services/vector.service.ts`
- `server/src/services/vector/compatibility.ts`
- `server/src/services/vector/persistence.ts`
- `server/src/types/file.ts`
- `server/src/utils/operation.ts`
- `server/src/validators/file/fields.ts`
- `server/tests/embedding.test.ts`
- `server/tests/extraction.test.ts`
- `server/tests/files.test.ts`
- `server/tests/fixtures/LICENSE.kreuzberg`
- `server/tests/fixtures/LICENSE.pdfplumber`
- `server/tests/fixtures/copy_protected.pdf`
- `server/tests/fixtures/fileStore.ts`
- `server/tests/fixtures/pdf.ts`
- `server/tests/fixtures/scanned.pdf`
- `server/tests/fixtures/sources.json`
- `server/tests/fixtures/table_curves.pdf`
- `server/tests/fixtures/table_document.pdf`
- `server/tests/lifecycle.test.ts`
- `server/tests/uploadAdmission.test.ts`
- `server/tests/vector.test.ts`
- `server/tests/qdrantReadiness.test.ts`

### Stop And Deferred Handoff

- Amendment 02 remains `NOT YET BUILT` because mandatory PDF qualification failed; do not promote it to IMPLEMENTED, UNVERIFIED.
- PLAN 01 remains `NOT YET BUILT`; A01 historical verified status is preserved.
- STOP after safe Stage 01 work. No A03 entry, standalone/combined Stage 02, Docker, real datastore/provider request, Git mutation or client implementation.
- A future approved combined Stage 02 must select isolated MongoDB database/Qdrant collection, exact synthetic/public fixture ledger, setup/cleanup ownership and provider count/embedding/generation budgets. No exact live targets or budgets are approved by this task.
- First resolve PDF qualification under a separately reviewed material decision: continue Kreuzberg remediation or explicitly approve qualification of the documented fallback. Neither substitution nor acceptance waiver has been made.

## 2026-12-11 — Amendment 02 Stage 01 Closure And Cosmetic Review

### Scope And Explicit User Decisions

- Continued only authorized Stage 01 work; mandatory PDF qualification remains failed. This is a partial implementation STOP, not successful Stage 01 acceptance.
- User clarified upload ownership: after the complete multipart body is received, the server owns ingestion through settlement, even if the client disconnects.
- Implemented that functional correction before beginning the separate cosmetic pass:
  - Before complete buffering, a disconnect rejects the incomplete upload and awaits Multer teardown.
  - After complete buffering, disconnect does not abort the ingestion operation or release admission early.
  - The server processing deadline, internal failure handling, safe compensation and durable recovery marker still apply.
  - The HTTP controller suppresses the success response when the response has closed; it still awaits lifecycle work and releases buffer references and admission afterward.
  - Added real JWT/Multer/native-TXT HTTP cases for successful and failed provider settlement after disconnect, holding capacity and recovering it afterward. Provider and stores remain mocked.
- This is awaited single-process execution, not a durable queue. A process crash loses memory-only bytes; startup reconciliation handles canonical interrupted state without re-extraction.
- No parser substitution was approved or performed. User-approved pinned native binding and durable recoveryRequired field remain in place.

### Cosmetic Review Method And Preservation

- Sole cosmetic authority: Section 5 of [server/AGENTS.md](../../server/AGENTS.md). No external cosmetic reference was consulted.
- Identified Amendment 02 scope using read-only Git history, status and diffs against A01 HEAD 62192dce1844ac76c858444393c60cf82ed8c7c3 on branch plan-01.
- Inventory: 69 tracked-modified/untracked paths, including 50 code/script/test files; the earlier implementation inventory above enumerates all paths.
- Captured an ignored local baseline after the functional disconnect correction, before cosmetic alignment. Reviewed each of the 50 affected code files against Section 5.
- Cosmetic changes are responsibility-based import spacing, logical stage/test separation, braced conditional bodies, readable model options/index keys and accurate structured JSDoc.
- Preserved identifiers, API messages/codes, exported contracts, schema rules, limits, middleware order, dependency/configuration values, assertions, mocks and lifecycle behavior.
- Compared normalized TypeScript syntax before/after, allowing comments, whitespace, trailing commas and braces around existing single-statement control-flow bodies. Remaining differences were inspected separately:
  - Existing/concurrent user edits reordered imports, constants, environment/error properties and the independent initialization index checks, and renamed unused controller parameters. Those edits were preserved; they are not attributed to this cosmetic pass.
  - The type-only Multer declaration in validateUpload moved below its Node import; it has no runtime initialization effect.
  - Updated controller parameter documentation to match the preserved unused parameter names.
- Applied Prettier only to files changed by this pass. No repository-wide formatting, AGENTS edits, dependency/configuration contract changes, or unaffected Amendment 01 rewrites.
- All three AGENTS files, dependency manifests/lockfile, .env.example and .gitignore remained byte-identical to the cosmetic baseline. Existing user modifications remain in the working tree.

### Files Modified By The Cosmetic Pass

- 43 affected code/script/test files received cosmetic alignment. These files may also contain earlier authorized functional work; the cosmetic comparison uses the separate post-functional baseline.
- `server/src/config/init.config.ts`
- `server/src/config/qdrant.config.ts`
- `server/src/validators/constants/env.validator.ts`
- `server/tests/infrastructure.test.ts`
- `server/scripts/qualifyPdf.mjs`
- `server/scripts/setupTokenizer.mjs`
- `server/scripts/setupVector.ts`
- `server/src/config/kreuzberg.config.ts`
- `server/src/constants/ingestion.ts`
- `server/src/controllers/file.controller.ts`
- `server/src/middlewares/upload.middleware.ts`
- `server/src/models/file.model.ts`
- `server/src/routes/file.routes.ts`
- `server/src/services/embedding.service.ts`
- `server/src/services/embedding/embedDocuments.ts`
- `server/src/services/file.service.ts`
- `server/src/services/file/get.ts`
- `server/src/services/file/inspect.ts`
- `server/src/services/file/list.ts`
- `server/src/services/file/lock.ts`
- `server/src/services/file/patch.ts`
- `server/src/services/file/remove.ts`
- `server/src/services/file/upload.ts`
- `server/src/services/ingestion.service.ts`
- `server/src/services/ingestion/extractDocument.ts`
- `server/src/services/ingestion/ingest.ts`
- `server/src/services/ingestion/reconcile.ts`
- `server/src/services/ingestion/validateUpload.ts`
- `server/src/services/vector.service.ts`
- `server/src/services/vector/compatibility.ts`
- `server/src/services/vector/persistence.ts`
- `server/src/types/file.ts`
- `server/src/utils/operation.ts`
- `server/src/validators/file/fields.ts`
- `server/tests/embedding.test.ts`
- `server/tests/extraction.test.ts`
- `server/tests/files.test.ts`
- `server/tests/fixtures/fileStore.ts`
- `server/tests/fixtures/pdf.ts`
- `server/tests/lifecycle.test.ts`
- `server/tests/qdrantReadiness.test.ts`
- `server/tests/uploadAdmission.test.ts`
- `server/tests/vector.test.ts`

### Files Intentionally Left Untouched By The Cosmetic Pass

| File / Group                                                                   | Reason                                                                                                                                                               |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `server/scripts/setupDatabase.ts`                                              | Already compliant within the affected Amendment 02 changes                                                                                                           |
| `server/src/app.ts`                                                            | Already compliant within the affected Amendment 02 changes                                                                                                           |
| `server/tests/api.test.ts`                                                     | Already compliant within the affected Amendment 02 changes                                                                                                           |
| `server/tests/importSmoke.mjs`                                                 | Already compliant within the affected Amendment 02 changes                                                                                                           |
| `server/tests/setup.ts`                                                        | Already compliant within the affected Amendment 02 changes                                                                                                           |
| server/src/constants/environment.ts                                            | Existing layout was compliant; preserved concurrent user property ordering without agent edits                                                                       |
| server/src/errors/ApiError.ts                                                  | Existing declarations were compliant; preserved concurrent user error-map ordering without agent edits                                                               |
| AGENTS.md, server/AGENTS.md, client/AGENTS.md                                  | Explicit user preservation boundary; no edits during this continuation/cosmetic pass                                                                                 |
| .agents/skills/rag/SKILL.md and PLAN_01.md                                     | Prior index-only reconciliation retained; server-owned disconnect decision is recorded here and in MANUAL/Amendment; server deadline cancellation remains applicable |
| .gitignore, server/.env.example, server/package.json, server/package-lock.json | No cosmetic change required; dependencies and configuration contracts preserved                                                                                      |
| Fixture PDFs, both LICENSE files and sources.json                              | Immutable public qualification assets and manifest; hashes unchanged                                                                                                 |
| Unaffected Amendment 01 files and client source                                | Outside authorized cosmetic scope                                                                                                                                    |

### Final Executed Checks

| Command / Check                            | Actual Result                                                                                                                                               |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm --prefix server run typecheck          | Exit 0                                                                                                                                                      |
| npm --prefix server test                   | Exit 0: 15 files, 219 tests passed, 60.86 seconds                                                                                                           |
| npm --prefix server run build              | Exit 0: tsc and tsc-alias                                                                                                                                   |
| npm --prefix server run test:import        | Exit 0: guarded compiled import; 190 emitted relative imports resolved                                                                                      |
| npm --prefix server run test:import:source | Sandbox exit 1: existing tsx uv_os_get_passwd ENOMEM limitation; reviewed outside-sandbox rerun exit 0, guarded source import, 190 emitted imports resolved |
| npm --prefix server run format:check       | Initial exit 1 on upload.middleware.ts; targeted formatting corrected it; final exit 0                                                                      |
| node server/scripts/qualifyPdf.mjs         | Exit 1, expected unresolved acceptance failure on both public table PDFs; no --setup or downloads in this rerun                                             |
| git diff --check                           | Exit 0; Git autocrlf advisory warnings only, actual changed files use LF                                                                                    |
| Changed/untracked text hygiene             | 65 files: LF, final newline and no trailing whitespace                                                                                                      |
| Local Markdown targets                     | 36 links resolved before this closure append; final recheck recorded below                                                                                  |
| Public fixture integrity                   | All four manifest byte lengths and SHA-256 checks pass                                                                                                      |
| Preservation / artifacts                   | Protected files unchanged during this pass; no .storage or .kreuzberg document directories                                                                  |

- Test-only correction preserved in history: first new disconnect test used Promise.withResolvers outside the configured TypeScript library target and Supertest's union request type lacked destroyed. Typecheck identified both; replaced with an explicit promise gate and request close event, without changing compiler settings. Focused reruns passed before the final full suite.
- Earlier complete regression evidence of 215, 216 and 217 passing tests remains historical; final count for this continuation is 219.
- Lockfile/dependency versions did not change during this continuation; the earlier dependency audit reported zero vulnerabilities. No new audit claim is inferred from test results.

### Acceptance Ledger Addendum

| Amendment Criterion | Final Stage 01 Position                                                                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01                 | Prior local dependency/tokenizer/native/platform evidence retained; no substitution                                                                                                                              |
| A02                 | FAIL: required PDF table/page/source-order fidelity remains unqualified; TXT and physical-page basis checks pass                                                                                                 |
| A03                 | BLOCKED / partial: gated PDF negative/overflow matrix and representative scan/encryption coverage remain incomplete                                                                                              |
| A04–A07             | PASS local only, with mocked persistence/provider boundaries                                                                                                                                                     |
| A08                 | BLOCKED / partial: guarded lifecycle passes; a server deadline racing an already-dispatched canonical activation can still leave a completely indexed ready record. No hard remote cancellation fence is claimed |
| A09–A10             | PASS local only; five protected APIs and index-only persistence contract                                                                                                                                         |
| A11                 | PASS applicable deterministic checks; guarded source import requires reviewed Windows execution outside sandbox                                                                                                  |
| A12–A16             | NOT RUN: separately approved combined Stage 02 only                                                                                                                                                              |
| A17                 | S1 documentation/hygiene reconciled with this addendum; S2 remains NOT RUN                                                                                                                                       |

- Client disconnect after completed upload is no longer a cancellation condition; server timeout/internal abort limitations remain explicit. This decision does not waive the remaining A08 criterion.
- PLAN A02.01–A02.09, P03 and P04 remain incomplete for full acceptance. A01 remains independently IMPLEMENTED & VERIFIED for its approved server-only boundary.
- Eight-document reconciliation: prior root/server/client AGENTS, RAG and PLAN index-only edits remain; current Amendment, CONTEXT and MANUAL append actual continuation evidence. No AGENTS file was edited by this continuation.

### Explain-Back And Verdict

- Implemented local surface: POST/GET /api/files and GET/PATCH/DELETE /api/files/:fileId, explicit metadata DTOs, strict owner/null-project predicates, manual setup code, bounded admission, TXT extraction/tokenization, provider/vector adapters and guarded lifecycle/recovery.
- Parser/tokenizer: Kreuzberg 4.10.2 through the approved pinned bundled binding, Hugging Face tokenizers 0.2.0 and the pinned Xenova/gpt-4o artifact/revision/checksum recorded above. Qualification ran against actual local documents; no private originals were persisted.
- Library-owned extraction/chunking avoids inventing PDF layout and table reconstruction algorithms. Local o200k_base sizing does not establish Gemini input length; the provider adapter separately counts exact content with the selected model before embedding.
- MongoDB authorizes owner/readiness/revision membership; Qdrant is only a derived index. Completed vector acknowledgements plus guarded canonical activation are required before successful ready metadata.
- Unknown remote writes retain recoveryRequired and remain unavailable across restart; delete cannot claim success from an observation that cannot fence a delayed write. Confirmed settled failures can clean exact revisions.
- Single-process slots bound actual outstanding work, not distributed throughput. Native work and dispatched remote writes cannot be forcibly killed by a JavaScript deadline; late settled work is awaited and handled explicitly.
- No-original persistence removes downloads and re-parsing recovery. Rechunking and index-loss recovery generally need re-upload; Qdrant still retains sensitive chunk text and Gemini processes it. Re-embedding from suitable complete retained chunks is a different operation.
- Cosmetic verdict: the reviewed Amendment 02 code has been aligned to Section 5 while preserving user edits and technical contracts. Formatting and deterministic verification pass.
- Parser verdict for user confirmation: do not accept the current Kreuzberg PDF integration. Recommend a separately approved local qualification of LiteParse plus Chonkie before deciding on substitution; that alternative has not been installed or qualified and is not claimed to pass.
- Status: Amendment 02 and PLAN 01 remain NOT YET BUILT because required Stage 01 scope is incomplete. This is a STOP for review, not successful Stage 01 approval.
- No Stage 02, Amendment 03, Docker action, real datastore mutation, live Gemini request, Git mutation or client implementation occurred. Future combined Stage 02 still needs exact isolated targets, fixture/setup/cleanup ledger and provider budgets; none are authorized here.

- Final closure hygiene recheck: 65 text files pass LF/EOF/trailing-whitespace checks; 37 local Markdown targets resolve; protected AGENTS/manifests/config examples remain byte-identical to the cosmetic baseline.

## Amendment 02 Focused Extraction And Chunking Replacement — 2026-12-11

### Authorization And Preservation

- Explicit user correction superseded Kreuzberg with pdf-parse 2.4.5, native strict TextDecoder and @langchain/textsplitters 1.0.2; preserve tokenizer, 512/64 targets, index-only persistence and downstream contracts.
- Before edits: read Section 5 of server/AGENTS.md completely; inspect status, history, extraction/config/startup/tests/scripts and previous qualification evidence. No external cosmetic reference or repository-wide formatting.
- Baseline captured hashes and copies of 139 tracked/untracked repository files. The existing auth.service.ts user edit is preserved. No Git mutation occurred.
- Follow-up document edits change parser-specific contracts only. Section 5 remains byte-identical. Client AGENTS is intentionally unchanged: it contains no superseded parser-specific instruction.

### Exact Focused File Inventory

| Change                            | Files                                                                                                                                                                                                           |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Added                             | server/src/config/document.config.ts; server/tests/fixtures/extraction.ts                                                                                                                                       |
| Removed                           | server/src/config/kreuzberg.config.ts                                                                                                                                                                           |
| Modified — Runtime / Dependencies | server/package.json; server/package-lock.json; server/src/config/init.config.ts; server/src/services/ingestion/extractDocument.ts                                                                               |
| Modified — Verification           | server/scripts/qualifyPdf.mjs; server/tests/extraction.test.ts; server/tests/infrastructure.test.ts; server/tests/lifecycle.test.ts                                                                             |
| Modified — Documentation          | AGENTS.md; server/AGENTS.md; .agents/skills/rag/SKILL.md; prompts/PLAN_01/PLAN_01.md; prompts/PLAN_01/AMENDMENTS/02_DOCUMENT_MANAGEMENT_AND_INGESTION.md; prompts/PLAN_01/CONTEXT.md; prompts/PLAN_01/MANUAL.md |

- Deliberately unchanged: client source/AGENTS, .gitignore, environment/validator configuration, tokenizer setup/assets, File model/types/APIs/controllers/validators, upload/admission, authentication/session code, Gemini embedding, vector contracts, ingest/recovery/deletion orchestration and infrastructure.
- Remove obsolete ignored dist/config/kreuzberg.config.js and its map only; no recursive build-directory cleanup. Existing unused public layout assets remain untouched. Fixture PDFs/licenses/source manifest remain unchanged.

### Dependencies And Implementation

- Executed from server: npm install --save-exact --ignore-scripts @langchain/textsplitters@1.0.2 pdf-parse@2.4.5 --cache temporary npm cache --no-fund --no-audit. npm reported 14 packages added and 6 removed on this platform.
- Direct removal: @kreuzberg/node 4.10.2. Lockfile removal also covers its four platform packages, nested which/isexe, @emnapi/runtime and tslib where exclusively owned.
- Lockfile additions include pdfjs-dist 5.4.296, @napi-rs/canvas 0.1.80 and platform bindings; splitter dependencies include @langchain/core 1.5.4, js-tiktoken 1.0.21 and their transitive dependencies. No pre-existing retained dependency entries changed; only root dependency metadata changed. The subsequent npm audit reported zero vulnerabilities.
- Preserved @huggingface/tokenizers 0.2.0, Xenova/gpt-4o revision 7956d98f2a83b2751a98ea7136fdf7fe6cf54e69 and SHA-256 43a3ad4618a6a938f8c2614154ea10c31ad53a62d5683ae0b0e6133575cef07e. Offline cache verifies revision and checksum; no HF_HOME mutation or ingestion download.
- Public extraction signature remains extractDocument(bytes, mimeType, operation): Promise<DocumentChunk[]>; the chunk interface and downstream vector payload remain unchanged. Private loadDocumentLibraries is now async for lazy public-library imports; startup awaits it.
- PDF getInfo preflights physical page count and PDF.js EncryptFilterName metadata, rejecting permission encryption too. Page-local getText(partial) results are validated and split independently; await destroy in finally. TXT uses strict native UTF-8 decoding.
- RecursiveCharacterTextSplitter uses configured 512/64 targets and countDocumentTokens as lengthFunction; every final chunk is checked. All chunks use contentType text; no fabricated table classification, numerical repair, header reconstruction or custom splitting.
- Preserved 20 MiB upload/extracted-text bounds, 300 pages, 1000 chunks and cooperative operation checks. PDF gate removed after integrated qualification passed. Server ownership after complete multipart receipt, durable recoveryRequired and unrelated lifecycle code are unchanged.

### Actual Qualification And Checks

| Check / Command From server                         | Actual Result                                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| npm run qualify:documents                           | PASS via reviewed execution; 19/20 sampled facts, PDF 11/12; zero JS network attempts, temporary file events or remaining files |
| npm test                                            | PASS: 15 files / 235 tests; 64.92 s                                                                                             |
| npm run typecheck                                   | PASS                                                                                                                            |
| npm run build                                       | PASS                                                                                                                            |
| npm run test:import                                 | PASS: 190 emitted relative imports; no store connection/listener                                                                |
| npm run test:import:source                          | PASS via reviewed execution: 190 emitted relative imports; no store connection/listener                                         |
| npm run format:check                                | PASS; only touched code was formatted                                                                                           |
| npm audit --ignore-scripts --json (temporary cache) | PASS: zero reported vulnerabilities                                                                                             |

| Fixture              | Retained Facts | Chunks / Maximum Actual Tokens | Physical Pages |
| -------------------- | -------------- | ------------------------------ | -------------- |
| Scientific table PDF | 3/4            | 2 / 494                        | 1              |
| Clinical table PDF   | 4/4            | 2 / 494                        | 1              |
| Synthetic PDF        | 4/4            | 2 / 29                         | 1, 2           |
| Unicode TXT          | 4/4            | 1 / 35                         | null           |
| Long TXT             | 4/4            | 30 / 480                       | null           |

- Additional regression evidence: all 800 TXT records retained; deterministic repeated output; physical page coverage across 20 content pages plus one empty physical page; permission-encrypted PDF rejected; existing scanned fixture text layer accepted without OCR; malformed/textless PDFs rejected.
- Boundaries: 301-page PDF fails before getText and still destroys parser; byte/extracted-text/chunk overflow fails without truncation; long Unicode, emoji and single-sentence spans stay within token bounds and round-trip UTF-8; cancellation stops later page scheduling and awaits cleanup. PDF success/malformed failure run through real parsing and mocked Mongo/provider/vector ingestion.
- Initial targeted verification: 51/52 tests passed; the added PDF lifecycle assertion incorrectly expected upsertPoints to accept scope/chunks/vectors rather than its existing point array. Corrected the assertion to the existing payload contract; production downstream code was not changed.
- Initial typecheck rejected String.isWellFormed under ES2023. Replaced only the test assertion with a native UTF-8 round-trip check; compiler/runtime configuration remains unchanged.
- First qualification-script write used a duplicated server/server path and did not write a file; corrected the command path. An initial apply_patch attempt rejected overlapping delete/add operations; no partial code edit from that rejected patch.
- Qualification and source import initially failed inside the Windows sandbox on tsx uv_os_get_passwd ENOMEM before app code. Reviewed execution outside the sandbox passed; no runtime workaround was added. RAG SKILL write required reviewed execution because .agents is sandbox read-only; the explicitly requested targeted edit completed. No automatic approval rejection occurred.

### Accepted Limits And Remaining Acceptance

- Exact known loss: visible scientific-table -0.9393 extracts as U+0003 followed by 0.9393. Preserve raw library text and disclose the loss; no guessed replacement. Other numerical errors may exist beyond the sample.
- Headers may not repeat across chunks; overlap follows library boundaries. getTable produced no useful structured tables in the standalone experiment and is not used in the pipeline. PDF evidence remains plain text.
- The small 19/20 sample exceeds the approved relaxed exploratory floor; it is not a general extraction or retrieval-accuracy guarantee. No live retrieval/generation evaluation was performed.
- Parser deadline remains cooperative, with no hard process-memory/time guarantee. Linux/Node 24 execution and representative complex multi-column retrieval remain unverified. No password-required fixture was added; the permission-encrypted fixture exercises encryption rejection and parser password errors map to the same safe extraction failure.
- A01/A02/A03 extraction-related local ledger items are updated by this evidence; accepted table/header limits supersede their former strict-fidelity requirement. Existing unrelated A04–A07/A09–A11 local evidence remains; A08 remains partial because the previously recorded deadline can race already-dispatched canonical activation. This task does not repair or waive it.
- A12–A16 combined Stage 02 remain NOT RUN; A17 targeted documentation reconciliation is local only. Amendment 02 and PLAN 01 remain NOT YET BUILT. The focused replacement itself is locally implemented and checked.
- No Docker/service startup, real datastore access, live Gemini calls, client implementation, Git mutation or Amendment 03 work occurred. STOP for review within Stage 01.

- Final focused preservation/hygiene: exactly 2 added, 15 modified and 1 removed repository files; all 123 other baseline files byte-identical, including the user auth edit and client AGENTS. No unexpected changes. All 17 added/modified text files pass LF/final-newline/trailing-whitespace/BOM checks; all 33 local Markdown links resolve; server AGENTS Section 5 remains byte-identical. git diff --check passes (existing Git autocrlf advisories only). Final typecheck/build/format and compiled-import reruns also pass.

- Installed metadata review: pdf-parse/pdfjs-dist and the unchanged tokenizer are Apache-2.0; standalone splitter/core and canvas are MIT. Declared Node engine ranges permit Node 24/26; only Windows x64 Node 26.9.0 was executed here. No Linux/Node 24 runtime claim.

## Amendment 02 Activation Completion And Stage 01 Closure — 2026-12-11

### Approved Rule And Exact Change

- User approved the proposed simple lifecycle plan: the deadline gates activation dispatch; a dispatched activation and its confirmation are awaited. Exact canonical ready state with recoveryRequired false completes successfully even if the deadline expires meanwhile.
- This is an explicit contract correction, not a claim that MongoDB writes can be cancelled or fenced by JavaScript timers. It supersedes the former strict no-completion-after-deadline A08 requirement. The five-minute timeout and server ownership after complete multipart receipt are unchanged.
- Production change: remove two operation.check calls after successful canonical confirmation in server/src/services/ingestion/ingest.ts, including its committed-ready recovery branch. Add concise contract documentation. Retain all pre-activation checks and acknowledgement, identity/revision/state and uncertainty guards.
- Verification change: server/tests/lifecycle.test.ts adds controlled Date.now boundary tests. Expiry after the final uncertainty clear prevents activation dispatch and cleans settled points; expiry/abort during activation acknowledgement succeeds after confirmed ready; lost acknowledgement succeeds only after exact canonical confirmation, with/without expiry; unavailable canonical confirmation returns SERVICE_UNAVAILABLE and does not compensate potentially committed evidence.
- Existing partial/unknown-write, timeout-before-activation, cleanup, restart, deletion, metadata and disconnect tests remain. No schema, dependency, configuration, API, tokenizer, parser, vector or embedding change.
- First focused run: 16/17 lifecycle cases passed, including all new race cases. Cold real PDF/parser/tokenizer initialization took 5.44 seconds and exceeded the original test's five-second harness limit. Set only that integration test's timeout to 30000 ms, matching its existing operation budget; no production timeout change or global test-timeout relaxation.

### Actual Local Verification

| Command From server        | Result                                                                            |
| -------------------------- | --------------------------------------------------------------------------------- |
| npm run typecheck          | PASS                                                                              |
| npm test                   | PASS: 15 files / 238 tests; 62.08 seconds                                         |
| npm run build              | PASS                                                                              |
| npm run test:import        | PASS: 190 emitted relative imports; no connection/listener                        |
| npm run test:import:source | PASS via reviewed execution: 190 emitted relative imports; no connection/listener |
| npm run format:check       | PASS; only the two changed code/test files were formatted                         |

- Source import first failed before Scope code inside the Windows sandbox with tsx uv_os_get_passwd ENOMEM. The existing guarded check passed outside the sandbox through reviewed execution. No application workaround or host-account change.
- RAG SKILL reconciliation required reviewed execution because .agents is sandbox read-only; the explicit approved documentation change completed. No automatic approval rejection occurred.
- Parser qualification was not redesigned or researched again: the earlier actual-interface 19/20 sample evidence remains; the full suite reran the real extraction fixtures and limits. Numerical table/header/overlap limitations remain accepted and documented.

### Current Amendment-Local Acceptance Ledger

| ID      | Current Result                                            | Evidence / Remaining Boundary                                                                                                                            |
| ------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01     | PASS, local platform scope                                | Exact dependencies/tokenizer preserved; prior metadata/license/audit qualification; Windows Node 26 approved; Linux/Node 24 execution remains unverified |
| A02     | PASS, approved extraction limitations                     | Actual PDF/TXT/page/Unicode/long/token/coverage cases; 19/20 sampled facts; no general table-accuracy claim                                              |
| A03     | PASS, applicable local matrix                             | Invalid encoding/type, malformed/permission-encrypted/textless PDF, byte/text/page/chunk limits and cancellation cleanup                                 |
| A04     | PASS local                                                | File model/index/DTO/schema and explicit setup/startup compatibility mocks                                                                               |
| A05     | PASS local                                                | Admission, multipart bounds, origin/rate/auth, disconnect and incomplete-transfer teardown                                                               |
| A06     | PASS local                                                | Actual provider SDK with mocked HTTP: model/task/count/order/dimensions/retries/timeouts                                                                 |
| A07     | PASS local                                                | Vector payload/filter/identity/acknowledgement/absence/setup compatibility tests                                                                         |
| A08     | PASS, approved completion rule                            | Deadline blocks activation dispatch; confirmed ready wins after dispatch; uncertainty and compensation regressions pass                                  |
| A09     | PASS local                                                | Five protected file APIs, ownership isolation, pagination, allowlisted metadata and safe errors                                                          |
| A10     | PASS local                                                | No original storage/download/cache; prior qualification inventory plus persistence/invariance regressions                                                |
| A11     | PASS implementation checks; concurrent formatting warning | Full tests/typecheck/build/import and scoped formatting pass; latest global format check flags concurrent file/inspect.ts indentation                    |
| A12–A16 | NOT RUN                                                   | Separate combined Stage 02: actual stores, native HTTP/provider work, restart, deletion and fixture cleanup                                              |
| A17     | PASS S1; S2 NOT RUN                                       | Targeted contracts/status/evidence reconciliation; no runtime acceptance claim                                                                           |

- PLAN A02.01–A02.09 retain their full acceptance criteria except the explicitly approved storage/extraction/completion supersessions. Their local S1 contributions are complete; real integrated acceptance and P03/P04 remain unmet. No live provider or real-datastore evidence is inferred from mocks.
- Amendment 02 status: IMPLEMENTED, UNVERIFIED. Stage 01 implementation/local checks are complete under recorded user decisions; this is a STOP for review, not IMPLEMENTED & VERIFIED and not permission to start A03.
- PLAN 01 remains NOT YET BUILT overall. Amendment 01 remains independently IMPLEMENTED & VERIFIED for its approved server-only scope. A03 implementation and combined Stage 02 both need separate authorization.

### Focused Inventory And Preservation

- Modified code/tests only: server/src/services/ingestion/ingest.ts; server/tests/lifecycle.test.ts.
- Modified documentation only: AGENTS.md; server/AGENTS.md; .agents/skills/rag/SKILL.md; prompts/PLAN_01/PLAN_01.md; prompts/PLAN_01/AMENDMENTS/02_DOCUMENT_MANAGEMENT_AND_INGESTION.md; prompts/PLAN_01/CONTEXT.md; prompts/PLAN_01/MANUAL.md.
- No files added or removed. Baseline captured 140 tracked/untracked files before this correction. All user modifications, including auth.service.ts, remain protected; exact final hash comparison follows.
- Client AGENTS is an intentional no-op: no changed client contract or parser-specific instruction. Server Section 5 cosmetic conventions remain unchanged. Earlier failure records and verification counts are preserved.
- No Stage 02, Amendment 03, Docker/service startup, real datastore access, live Gemini request, client code, Git mutation or timeout increase occurred.

- Final preservation review found concurrent user changes in server/src/controllers/file.controller.ts (logical spacing) and server/src/routes/file.routes.ts (equivalent chained route declarations). They were inspected and left untouched; they are excluded from the nine-file agent change inventory. No accidental rewrite or unsafe overlap was found.
- Reran complete verification against that current workspace: 15 files / 238 tests PASS in 62.42 seconds; typecheck/build/format PASS; compiled and reviewed source imports PASS with 190 resolved relative imports each. Earlier 62.08-second run remains historical evidence.
- Final owned scope: 9 modified files, no additions/removals; 129 other baseline files are byte-identical, plus the two preserved concurrent user edits. Server AGENTS Section 5 is byte-identical; 33 local Markdown links resolve; changed text passes LF/newline/trailing-whitespace/BOM checks. git diff --check passes with existing autocrlf advisories only. The comparison snapshot is removed after final review.

- Later concurrent edits continued after the passing rerun: embedding/embedDocuments.ts and file/list.ts/patch.ts received layout/comment changes; file/inspect.ts and the same ingestion file received lean({ versionKey: false }) options. These are user changes, not part of the activation implementation. Preserved all options and unrelated edits. The subsequent global format check flagged indentation in ingest.ts and inspect.ts; formatted only the already-owned ingest.ts, preserving the user options, and left inspect.ts untouched. Final verification results below distinguish this concurrent workspace from the earlier all-pass snapshot.

- Latest final verification snapshot: 15 files / 238 tests PASS in 61.48 seconds; typecheck/build and compiled/reviewed source imports PASS; scoped formatting of ingest.ts and lifecycle.test.ts PASS. Global format:check currently exits 1 solely for src/services/file/inspect.ts, changed concurrently by the user and intentionally untouched. This supersedes earlier all-green formatting snapshots for the current workspace; resolve that cosmetic warning before Stage 01 review approval. Amendment 02 remains IMPLEMENTED, UNVERIFIED because the required implementation exists and live acceptance remains outstanding.

## 2026-12-11 — Amendment 03 Stage 01

### Authorization And Checkout

- User explicitly authorized A03 Stage 01 and the implementation plan after initial Plan Mode exploration; retained `fileId` after withdrawing the proposed `fid` rename.
- Branch `plan-01`; initial HEAD and A02 checkpoint `47434491a6720d3532fcd9fd11385becbe961f18` (`feat(server, files): complete document management and ingestion`). HEAD remains unchanged; no staged changes or Git mutations.
- Initial working tree had only the untracked authored A03 amendment. Read it completely and preserved its specification/history; appended the local disposition only. No overlapping tracked user edits were present at execution entry.
- Applied root/server instructions, server Section 5 from the beginning and the repository RAG skill. No external cosmetic repository reference or delegated agent work.
- Environment remains Windows x64, Node 26.9.0/npm 12.2.3 under the approved exception. Installed SDKs: `@google/genai` 3.9.0, `@qdrant/js-client-rest` 1.20.0. No dependency/package/lockfile/runtime change; Node 24/Linux remains unverified.

### Implementation And Preserved Behavior

| Boundary   | Actual Change                                                                                                                                                                                  |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HTTP       | Twelfth API, `POST /api/files/:fileId/ask`; strict question-only body, Unicode code-point limit and existing session/Origin/JSON/path/query protections                                        |
| Admission  | Independent 60 attempts/user/15-minute rate budget, 2/user and 6/process slots; disconnect aborts but slots remain held until controller/provider teardown settles                             |
| Scope      | Bulk owner/null-project/ready/recovery-false resolution, normalized/deduplicated IDs, all-or-nothing snapshot, safe missing/foreign 404 and non-ready 409                                      |
| Embedding  | New query operation counts the actual question, caps 2000 tokens and uses locked RETRIEVAL_QUERY/768; finite nonzero cardinality validation and at most two transient embedding retries        |
| Retrieval  | One global Query Points call with exact owner AND OR-of-pairs filter, selected payload/no vectors/no threshold; fail entire response on malformed or wrong-pair evidence                       |
| Context    | Rank-preserving whole chunks, source IDs after selection, JSON-encoded untrusted question/filename/text; identity mapping retained server-side                                                 |
| Generation | Gemini 3.8 Flash, File MEDIUM, controlled internal HIGH, one candidate/8192 output tokens, remaining total deadline, no retries or automatic continuation, tools, history or thought summaries |
| Completion | Incremental provisional text; fragmented reserved sentinel withholding, canonical source markers, trusted eight-field citations, STOP plus iterator termination required                       |
| Lifecycle  | Canonical rechecks before evidence counts, generation and completion; no mutation lock, distributed guarantee or per-delta polling; snapshot names survive rename                              |

- Original bytes remain memory-only; no original storage/view/download, raw private text logging or conversation persistence.
- A01 auth/session code and all A02 parsing/chunking, ingestion activation/recovery, document embedding, vector writes/deletes, file schema and existing tests are unchanged. Preserved A02 accepted minus-sign/header/overlap limitations and server-owned upload completion.
- New API settings are validated locked `GENERATION_MODEL` (default `gemini-3.8-flash`) and `ASK_TIMEOUT_MS` (positive, at most/default 120000). Existing A02 configuration loads with defaults; private `.env` files were not read or changed for this task.
- No collection/index/schema migration or provider probe at startup/import. The shared internal array/policy interface supports controlled K=12/HIGH tests without implementing projects.

### Provider Qualification And Bounds

- Inspected installed SDK declarations and Developer API serializers, not examples from a different release. Actual SDK HTTP-wire tests cover request bodies and stream decoding.
- Public primary references: [Models](https://aistudio.google.com/docs/models), [Thinking](https://aistudio.google.com/docs/thinking?generate-content=true), [Counting](https://aistudio.google.com/docs/tokens?generate-content=true). Public documentation identifies Gemini 3.8 Flash and MEDIUM/HIGH support; this is not account access evidence.
- The installed counting adapter rejects `config.systemInstruction` in Developer API mode. Count all fixed instruction and exact JSON data text through supported user content parts. Reserve max(512, ceil(count \* 0.05)) additional tokens within 16384; this conservative margin covers representation/framing differences but is not a proof of exact generation request counting.
- Generation keeps the fixed system instruction separate. Drop whole trailing chunks and recount at most initial chunk count plus one; inability to fit evidence is a safe failure, not a no-evidence answer.
- Defensive caps: 64 KiB chunk text, 1 MiB serialized input and 256 KiB accumulated answer. Deltas are capped at 4096 code points; one awaited write/drain at a time. No silent truncation or unbounded output queue.
- Query/count attempts retain the existing 30000 ms AI limit within remaining Ask budget; generation uses remaining total budget. Counting has no automatic retry, query embeddings permit two transient retries, generation has neither retry nor SDK automatic continuation. Qdrant keeps its existing 5000 ms client bound; late results are awaited/discarded.
- Remote cancellation, billing cessation, account/model access, real embedding/counting behavior, privacy/retention, quota and live model quality remain unverified. No real Gemini request was made.

### Chronological Checks, Failures And Corrections

- Baseline exploration: typecheck and global formatting passed. Full baseline failed one inherited five-second cold parser/tokenizer test: 237/238 passed, 63.34 seconds. A focused actual extraction rerun passed 32/32 in 7.66 seconds; no timeout/test weakening or parser change.
- An attempted npm focused invocation used an unsupported npm 12 flag and exited 1 before tests; corrected to the installed Vitest entry point from `server/`.
- First new-suite run: 81/87 passed; new test array cases were accidentally spread by `it.each`, a fake-clock retry test advanced beyond the operation deadline, and a cancellation fixture called its deferred resolver before SDK fetch dispatch. Typecheck exposed the array case signatures. Corrected fixture case objects/timing without weakening production checks or assertions. This is an actual AI-generated test mistake detected by execution/typechecking.
- Corrected six-suite run passed 119/119 (24.12 seconds); first full regression passed 21 files/362 tests (83.99 seconds), preserving all 238 original cases.
- Added explicit wrong-pair multi-file, physical PDF provenance, shared global K=12/HIGH, generation remaining-budget and terminal reserved-protocol regressions. Review tightened incomplete sentinel EOF handling and multiline malformed source markers. Expanded full regression passed 21 files/368 tests in 85.50 seconds.
- Final review clamped MongoDB maxTimeMS to at least 1 ms because zero would mean unbounded execution; this does not change authorized scope or normal behavior. Repeated final checks are recorded in the closure addendum below.
- Source import initially exited 1 in Windows `tsx` user-info lookup (`uv_os_get_passwd ENOMEM`) before Scope code. Reviewed outside-sandbox rerun of the same synthetic, connection/listener-blocking script passed, resolving 244 emitted imports. No runtime workaround or account change.
- The protected RAG skill update used reviewed filesystem access for the explicitly required Section 10 reconciliation. No automatic approval rejection occurred.

### Verification And Acceptance Ledger

| ID      | Stage 01 Disposition   | Evidence / Remaining Limit                                                                                                                                               |
| ------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A01     | PASS                   | Correct branch/checkpoint/status; installed SDK inspection; no dependency change                                                                                         |
| A02     | PASS                   | askApi: real JWT/session middleware, strict body/path/query/Origin/JSON/size and Unicode rejection with zero AI/vector work                                              |
| A03     | PASS                   | askTransport/askApi: 2/user, 6/process, independent 60 attempts; exactly-once release, retained capacity on disconnect and listener cleanup                              |
| A04     | PASS                   | ragScope: empty/invalid/duplicate/mixed/foreign/non-ready/recovery scope and canonical snapshot/rechecks                                                                 |
| A05     | PASS, offline          | ragProvider plus unchanged document embedding suite: actual query wire/count/task/768, malformed/permanent/transient/cancel behavior                                     |
| A06     | PASS, offline          | ragRetrieval: actual SDK paired filter/body, global K, selected payload, wrong pair/owner/revision, malformed/duplicate/pages fail closed; actual Qdrant ranking NOT RUN |
| A07     | PASS, offline          | ragProvider: complete text representation/margin, whole-chunk recount, finite buffers, lifecycle recheck; askApi zero-hit no-generation                                  |
| A08     | PASS, offline          | Actual SDK streaming request, MEDIUM/HIGH, remaining deadline, one candidate, no retry/continuation and abnormal finish/EOF/tool rejection                               |
| A09     | PASS, offline          | Trusted DTO/first-use order, split markers/sentinel, malformed/unknown/missing citations and mixed/incomplete sentinel rejection                                         |
| A10     | PASS, local mocked I/O | Actual loopback HTTP incremental SSE plus request/SDK pipeline; safe pre-header JSON and post-header error/no done                                                       |
| A11     | PASS, local mocked I/O | Real HTTP disconnect, controlled late-deadline/deletion invalidation, SDK abort, native drain/close/error cleanup; no long file mutation lock                            |
| A12     | PASS                   | Full regression/type/build/import/format evidence; final closure below; inherited failures preserved                                                                     |
| A13     | PASS, plan only        | EVALUATION.md: 20 cases with expected passages/pages, conflict, abstention, injection and accepted extraction limitations; semantic scores NOT RUN                       |
| A14–A17 | NOT RUN                | Separately approved combined real-store/provider Stage 02 required; no live acceptance claimed                                                                           |
| A18     | PASS, Stage 01 only    | Targeted documentation edit/no-op ledger and reproducible commands; Stage 02 documentation/evidence remains deferred                                                     |

- PLAN A03.01: local A04–A10 establish pipeline/protocol; actual relevant retrieval and answer support remain unverified.
- PLAN A03.02: local shared K=12/HIGH and one global paired query pass; actual multi-file Qdrant ranking remains unverified.
- PLAN A03.03–A03.04: local rejection and actual SDK filter/response checks pass; real-store two-owner/pre-ranking acceptance remains unverified.
- PLAN A03.05–A03.06: trusted citation/abstention/injection prompt mechanics pass locally; actual entailment, model abstention/injection and semantic corpus are NOT RUN.
- PLAN A03.07–A03.08: local native HTTP cancellation/failure and snapshot invalidation pass with mocked external I/O; real-store/provider lifecycle acceptance remains unverified.
- PLAN A03.09, P05/P06 remain unmet until full live acceptance. A02 has independent acceptance/P03/P04 and remains `IMPLEMENTED, UNVERIFIED`. A01 retains historical `IMPLEMENTED & VERIFIED` server-only scope. PLAN 01 remains `NOT YET BUILT` overall.

### Documentation Ledger

| Document               | Actual Edit Or Reasoned No-Op                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS            | A03 maturity, locked approved model/thinking and separate Stage 02 gate; no governance rewrite                                                                         |
| Server AGENTS          | A03 maturity/config/route/limits; Section 5 unchanged and applied to affected code                                                                                     |
| Client AGENTS          | Reviewed existing question/SSE/eight-field citation contract; no-op because compatible, no client implementation                                                       |
| RAG skill              | Concrete provider/count/margin/caps/marker/finish/recheck policies, internal operation contract and current status; retained extraction/activation limitations         |
| PLAN                   | Locked model and A03 local status, internal policy/operation signature, corrected original-retention wording and five A02 endpoint count; acceptance IDs unchanged     |
| Current A03 amendment  | Appended disposition/evidence links; initial specification/history and Stage 02 gate retained                                                                          |
| CONTEXT / MANUAL       | Actual chronology, failures/corrections, acceptance/crosswalk/inventory and reproducible local checks; historical records retained                                     |
| EVALUATION             | Added concrete deferred 20-case corpus with expected evidence/pages; no fabricated runtime result                                                                      |
| A02 amendment / README | Reviewed inherited lifecycle/setup/status boundaries; no-op because no direct affected contradiction requiring changes; evaluator README submission remains downstream |

### Exact Path Inventory

- Modified existing source/config only to add Ask wiring and validated defaults; no removed paths or dependency changes:

```text
server/.env.example
server/src/constants/environment.ts
server/src/controllers/file.controller.ts
server/src/routes/file.routes.ts
server/src/services/embedding.service.ts
server/src/services/file.service.ts
server/src/services/vector.service.ts
server/src/validators/constants/env.validator.ts
```

- Added production/test files:

```text
server/src/config/gemini.config.ts
server/src/constants/rag.ts
server/src/middlewares/ask.middleware.ts
server/src/services/embedding/embedQuery.ts
server/src/services/file/ask.ts
server/src/services/rag.service.ts
server/src/services/rag/ask.ts
server/src/services/rag/buildContext.ts
server/src/services/rag/generate.ts
server/src/services/rag/resolveCitations.ts
server/src/services/rag/resolveScope.ts
server/src/services/vector/retrieve.ts
server/src/types/rag.ts
server/src/utils/sse.ts
server/src/validators/rag/ask.validator.ts
server/tests/askApi.test.ts
server/tests/askTransport.test.ts
server/tests/fixtures/rag.ts
server/tests/ragCitations.test.ts
server/tests/ragProvider.test.ts
server/tests/ragRetrieval.test.ts
server/tests/ragScope.test.ts
```

- Documentation changes: `AGENTS.md`, `server/AGENTS.md`, `.agents/skills/rag/SKILL.md`, `prompts/PLAN_01/PLAN_01.md`, `CONTEXT.md`, `MANUAL.md`, the pre-existing untracked `AMENDMENTS/03_SHARED_RAG_PIPELINE_AND_FILE_ASK.md`; added `prompts/PLAN_01/EVALUATION.md`.

### Stage 02 Proposal And STOP

- Proposed later targets, subject to explicit approval and identity checks: isolated MongoDB database `scope_a02_a03_acceptance`, isolated Qdrant collection `scope_a02_a03_acceptance_chunks`, existing Scope-owned infrastructure and one owned loopback API port (proposed 8180). Do not apply these settings or start services now.
- Proposed capped provider budget: at most 64 ingested chunks, 64 document counts, 6 embedding-batch dispatches including retries, 30 query counts, 90 query embedding attempts, 120 generation-input counts/recounts and 25 generation attempts; at most 512000 counted input tokens, 204800 generation output/thinking tokens and USD 15 spend, stopping at the first cap. Account pricing/support/privacy and adequacy of this budget must be confirmed before approval; no cost promise.
- A02 acceptance runs first with its own ledger: formats/limits/extraction and provenance, real finite embeddings/acknowledgements, lifecycle/uncertain-write/activation/recovery/delete faults, isolation and non-retention. Preserve approved fixtures until dependent A03 acceptance finishes.
- A03 acceptance then proves real pre-ranking isolation against more-similar foreign/stale/wrong-pair points, global multi-file ranking, actual counting/generation/native HTTP stream semantics, disconnect/deadline/lifecycle failures and the 20 semantic cases within the approved budget.
- Record initial service/data/index/configuration state and fixture IDs; clean only ledgered revisions before canonical metadata; verify absence and unrelated-state preservation, restore initial process/container states. No drop/prune/recreate/volume removal or old A01 harness substitution.
- No material model/architecture substitution was required. The counting representation/margin and remote-cancellation/snapshot limits remain explicit live qualification risks, not verified guarantees.
- STOP: no Stage 02, Docker startup, real datastore operations, live Gemini request, Git mutation, client/A04/PLAN 02 or application image build occurred.

### Final Closure Checks

| Command / Check                              | Actual Result                                                                                                                                                                      |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm --prefix server run typecheck`          | Exit 0 after final bounded-DB correction                                                                                                                                           |
| `npm --prefix server test`                   | Exit 0: 21 files / 368 tests, 85.57 seconds after final bounded-DB correction; all 238 original cases retained                                                                     |
| `npm --prefix server run build`              | Exit 0; strict compilation and emitted alias rewriting                                                                                                                             |
| `npm --prefix server run test:import`        | Exit 0; compiled app blocked connections/listeners, 244 relative imports resolved                                                                                                  |
| `npm --prefix server run test:import:source` | Initial sandbox exit 1/ENOMEM preserved above; reviewed guarded rerun exit 0, 244 relative imports resolved                                                                        |
| `npm --prefix server run format:check`       | Exit 0 globally; affected code also formatted/reviewed against Section 5                                                                                                           |
| `git diff --check`                           | Exit 0; Git warns LF will become CRLF on future checkout for some documentation; no whitespace error or Git mutation                                                               |
| Changed/untracked text hygiene               | 38 text paths: final newlines, LF TypeScript, balanced Markdown fences; 40 local link targets exist; no generated/secret artifacts in changed path inventory                       |
| Final source/diff review                     | Only eight existing config/source surfaces changed for Ask wiring/defaults; 15 production modules and seven fixture/test modules added; no removals or dependency/lockfile changes |

- Final import grouping review moved only the new Ask validator import beside existing validators. Mechanical type/build/import/format checks were repeated afterward; no behavior or contract changed.
- Final checkout: branch `plan-01`, HEAD `47434491a6720d3532fcd9fd11385becbe961f18`, no staged paths, 14 tracked modified and 24 untracked paths. One untracked path is the pre-existing authored amendment, preserved and appended rather than replaced; 23 files were newly created by this task.
- A03 Stage 01 local acceptance is complete, status `IMPLEMENTED, UNVERIFIED`; Stage 02 remains NOT RUN. No exception to mandatory A03 local behavior was needed. Retain all historical failures and live/platform limitations above. STOP.
- Concurrent edits also reached session.service.ts, env.validator.ts, file.service.ts, file/remove.ts, ingestion/reconcile.ts and ingestion/validateUpload.ts. The inspected Section 5 change was user-added lean options in existing examples; preserved it. No agent edit to cosmetic conventions. Final comparison: nine agent-owned files, twelve additional concurrently changed files and 119 byte-identical baseline files; the shared ingest.ts/server AGENTS files also contain preserved user changes. No files were added/removed by this task. All 33 local links resolve and the nine owned text files pass LF/newline/trailing-whitespace/BOM checks.

## 2026-12-11 — Evaluation Documentation Consolidation

- User approved moving the complete deferred evaluation dataset into MANUAL and removing the standalone EVALUATION.md file. This is documentation-only consolidation.
- Transferred fixtures, all 20 questions and expected supporting passages/physical pages, known extraction limitations and later recording rules into [MANUAL — Amendment 03 Stage 02 Semantic Evaluation](MANUAL.md#amendment-03--stage-02-semantic-evaluation). Preserved the complete dataset text; only heading levels changed for nesting.
- Updated active references in PLAN, the A03 amendment, MANUAL and the RAG skill. Earlier CONTEXT entries recording EVALUATION.md creation remain historical evidence; the current reproduction location is MANUAL. Preserved concurrent user additions and all implementation/verification history.
- A03 remains IMPLEMENTED, UNVERIFIED; Stage 01 local acceptance is unchanged and Stage 02 remains NOT RUN. No application code, cosmetic conventions or dependencies changed. No runtime checks, service operations, real datastore/provider access or Git mutations were performed.
- Verification: complete dataset text preserved after reversing only the heading-level adjustment; all 20 distinct cases retained (6 fact, 4 table, 3 multi-passage, 4 unanswerable, 3 injection). All 30 local links in the five affected documents resolve, including the new MANUAL section anchors; Markdown fences/final newlines pass. Removed the standalone EVALUATION.md only after content/reference validation. Historical references in earlier CONTEXT entries intentionally remain.

### Skill Link Diagnostic Correction

- The prompts diagnostic treated the Markdown section fragment as part of the MANUAL filename. The previous standard Markdown link check resolved the file and heading separately, so it did not detect this stricter consumer behavior.
- Changed only the RAG skill reference to the literal MANUAL.md file and named the evaluation section in adjacent prose. Verified the complete literal relative target exists and the named section remains present. Evaluation content, application code and acceptance statuses are unchanged.

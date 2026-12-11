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

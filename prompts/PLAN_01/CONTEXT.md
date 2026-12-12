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

## 2026-12-11 — Combined Amendment 02 And 03 Stage 02

### Checkout, Authority And Approval

- Initial and final checkout: `plan-01`, HEAD `e2fef6f24908c165f4ca268c91113ec943bec047`; local `origin/plan-01` matched without fetching. Initial working tree and index were clean. No Git mutation occurred.
- Latest checkpoints inspected: e2fef6f (A03), 4743449 (A02), 62192dc (A01). Existing Stage 01 contracts, Section 5 cosmetics, RAG skill and the original MANUAL dataset governed this run. No cosmetic external-repository research occurred.
- User attested paid Gemini/data sharing off, instructed use of the existing key without configuration changes, and approved the consolidated target/budget/fault/cleanup gate: “Yes, try and spend as less as possible, but yes go ahead.” Approval covered existing containers directly, isolated namespaces, controlled faults, ledger-only cleanup and initial-state restoration. No replacement model, parser, tokenizer, dimensions, Top-K or lifecycle policy was approved or substituted.
- Local runtime: Windows, Node 26.9.0 under the existing exception, npm 12.2.3, native SDK 3.9.0. Node 24/Linux, packaged application and browser acceptance remain outside this evidence.

### Actual Infrastructure And Preservation

| Resource             | Observed Identity / Outcome                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Docker               | Existing `desktop-linux` context; Scope Compose labels/project `scope` confirmed                                                                                               |
| MongoDB              | `scope-mongodb-1`, ID `8222a833f377e7f057f555c665f1f5a3dfde8adc0f9336e595a8f2c6a3ae389b`; Atlas Local 8.0 / MongoDB 8.0.34; replica set `mongodb`, PRIMARY/health 1            |
| Qdrant               | `scope-qdrant-1`, ID `604e490e70ba9539b32d9981945fd35fa8a6e390ba874ecb3acfb17b0ac44e90`; existing v1.20.2                                                                      |
| Targets              | Loopback 27017/6333; MongoDB `scope_a02_a03_acceptance`; Qdrant `scope_a02_a03_acceptance_chunks`; native API 127.0.0.1:8180, owned ephemeral Qdrant observation proxy         |
| Initial State        | Both containers stopped; target ports free; acceptance database empty, no Qdrant collections                                                                                   |
| Explicit Setup       | Existing `db:setup` and `vector:setup` passed with process-local overrides; no private env edits                                                                               |
| MongoDB Indexes      | Actual User/Session/File indexes inspected; user email/session token unique, session user and TTL indexes, file owner/project/createdAt/\_id index; startup diff checks passed |
| Vector Configuration | Dense 768/cosine, exact embedding-model/dimension metadata, user_id/file_id/revision_id keyword indexes verified                                                               |
| Volumes / Images     | Existing Scope MongoDB data/config/search and Qdrant data volumes reused; no recreation, pull, image build, upgrade, drop, syncIndexes or prune                                |
| Final Cleanup        | Acceptance users/sessions/files/points all 0; empty collections and indexes retained; no recovery-required residue                                                             |
| Normal State         | Normal `scope` users=1 and sessions=1; full document-content/index digests unchanged; no original/private data exported                                                        |
| Service Restore      | Only owned native/proxy processes stopped; both existing Scope containers restored to stopped, same identities; other projects untouched                                       |

- Private file SHA-256 remained identical: root .env `f44296049936f26b492f873804e821921ccb5995f95ce7fa1250bcca7f648a64`; server .env `4274000174cef1580399ad9a5b459c9c208a1d10bc61a55da99f8b89c637601e`; client .env `99e8f17fafe13e72527afd8bb0da06452bc9f270d218a37f26fadd6e93e78c6a`. No key, token, authorization header or private configuration value is recorded.
- Normal collection digests: users `25b354db323ec73cd48b0033818dd0e9635d17690b4262006e73be77e04719d9`; sessions `8a5fc9aa1f420278b66894bb6ee3348723a6b9e0e46666cea99a699955e723bf`. Preflight/postflight reads hashed records in memory; writes were restricted to the isolated namespaces.

### Provider Qualification, Budget And Usage

- Actual account metadata GETs returned 200 for both approved models; embedding metadata advertised embed/count operations, generation metadata advertised generate/count operations. Native countTokens worked for both models; actual document/query vectors were finite, nonzero and 768-dimensional with the required task types.
- Live Gemini 3.8 Flash accepted MEDIUM, includeThoughts=false, one candidate, 8192 output cap and native streaming. Accepted completions passed STOP/full-iterator validation. No tools, history, cache, extra model validator, generation retry or continuation was added.
- Provider paid/privacy status is user-attested, not independently audited through account administration. Paid terms do not establish zero retention. Public references: [model](https://aistudio.google.com/docs/models/gemini-3.8-flash), [embedding](https://aistudio.google.com/docs/embeddings), [pricing](https://aistudio.google.com/docs/pricing), [terms](https://aistudio.google.com/docs/terms). No account setting was changed.
- Offline intended nine-fixture corpus: 61 chunks (scientific 2, clinical 2, handbook 2, Unicode 1, long TXT 30, agreement 2, injection TXT 1, long PDF 20, foreign TXT 1). At least 11 successful document batches were required; the old six-dispatch proposal was insufficient. Revised ceilings were approved before calls.

| Resource                          | Approved Ceiling |                                                                                                                 Actual Observed |
| --------------------------------- | ---------------: | ------------------------------------------------------------------------------------------------------------------------------: |
| Ingested Chunks                   |               96 |             83 ingestion point writes, including partial/fault/restart cases; synthetic ranking/stale points counted separately |
| Document Counts                   |              128 |                                                                             80, including qualification and two restart uploads |
| Document Embedding Dispatches     |               24 |                                                                                15, including qualification; no retries observed |
| Query Counts / Embedding Attempts |         40 / 120 |                                                                                                                         29 / 29 |
| Generation Counts / Attempts      |         180 / 32 |                                               30 / 21; plus 8 controlled generation transports with no live generation dispatch |
| Counted Input Tokens              |          1000000 |                                                                                                                           64737 |
| Output + Thinking Tokens          |           262144 |                                                                                         3553 reported; generation prompts 21297 |
| Provider Spend                    |           USD 15 | Billing invoice unavailable; count/usage-based estimate USD 0.03545, conservative estimate charging every count too USD 0.05940 |

- Actual provider HTTP dispatches: 206 including two metadata GETs. All 21 live generations settled with usage captured, including the original failed T03 output and focused rerun. Controlled timeout/disconnect/provider-error transports were local and did not induce paid generation failures.
- Cost estimates use current published standard rates (generation input 0.75/output including thinking 3.75 USD per million, embedding input 0.15); they are estimates, not verified charges. Embeddings do not report complete billed usage; same-model counts were used. No key or account reconfiguration was needed.

### Real Ingestion, Lifecycle And Security Evidence

- Main native run `mxj8rvwt`: 2026-12-11T17:10:22.541Z–2026-12-11T17:15:23.519Z. Two synthetic users registered through actual native HTTP; active persisted sessions were required. All nine PDF/TXT uploads returned 201/ready/projectId=null with exact ten-field DTOs. Actual Qdrant UUIDs, ordered chunk indexes, exact eight-field owner/file/revision/text/page payloads, finite nonzero 768-vectors and canonical recoveryRequired=false were compared with independently extracted chunks before the final harness assertion.
- Main valid-index checks originally recorded FAIL solely because a harness regex incorrectly matched `sizeBytes` as uploaded bytes. The corrected anchored forbidden-field check was rerun against all nine still-live canonical records: PASS. No ingestion was repeated to erase that history, and no production retention defect existed. Raw original FAIL records remain unchanged.
- Long TXT retained all 800 records; long PDF used 21 physical pages, including empty physical page 2, with 20 chunks/pages 1,3–21. Local chunk ceiling remained 512; scientific/clinical sample max 494, long TXT 480, long PDF 304. Unicode and null TXT pages were preserved. Known scientific minus-sign loss and imperfect table/header context remain accepted; no value/sign repair was performed.
- Eleven native failures passed with exact safe errors and no provider/index dispatch: unsupported CSV (415), bad PDF bytes, invalid UTF-8, empty TXT, empty/encrypted/textless PDFs (422), unknown multipart field (422), configured file size overflow (413), page and chunk overflow (422). Chunk overflow took 57042 ms without truncation. Invalid ObjectIds, query/update operators and strict Ask extras rejected at 422; authentication rejected at 401.
- Two-owner get/patch/delete and Ask rejected foreign files; missing/foreign error bodies matched. Metadata-only rename preserved revision, vector UUIDs, payloads and vectors with zero provider requests. Original/content/download paths returned 404; canonical schema and actual vector payload comparisons confirmed index-only persistence.
- Real-store faults used existing service boundaries, not production fault endpoints: one real 16-chunk embedding/index batch followed by injected second-batch embedding failure; canonical failed, settled prior points removed. Other activation/index faults replayed an already live 768-vector while executing actual MongoDB and Qdrant writes; these are real-store fault tests, not additional live embedding proof.
- Pre-activation cancellation caused zero activation dispatch and cleanup. Cancellation after activation dispatch and simulated lost activation acknowledgement both returned exact confirmed ready without compensating committed evidence. These tests abort the real operation owner at the relevant boundary; the actual 120-second elapsed deadline was separately observed through native Ask.
- Index acknowledgement was deliberately hidden only after the injector observed actual Qdrant completed acknowledgement. Application state quarantined, deletion refused, startup reconciliation refused and recoveryRequired remained true. Cleanup inspected the known-settled exact ledgered points, acknowledged all-revision absence, then conditionally removed that canonical fixture with recoveryRequired still true. No marker was cleared; no unresolved writer remained. This controlled settlement evidence does not authorize speculative production recovery.
- Interrupted processing reconciled to failed, ready state stayed ready, retryable native deletion returned 503 then 204; stale and active owned revisions were absent before canonical removal.
- Actual source then plain compiled server processes passed health/startup and restart persistence in `mxj94xlm` and `mxj9a63y`. Identical ready DTO/vector survived restart; native upload canonical durations were 1054 ms and 778 ms. The final deleted-file native Ask returned 404 FILE_NOT_FOUND with zero provider dispatch. All four successful child processes exited 0. No ingestion throughput claim is made for the initial nine uploads: their final assertion failures prevented retaining per-upload durations.
- Native runner failures occurred before fixture writes: a ten-second readiness allowance was too short during concurrent regression, and the trace IPC listener kept an otherwise shutdown process alive. Runner-only correction closed IPC on stop and used a bounded 50-second readiness window; no production timeout/compiler change. Initial failure ledgers are retained locally.

### RAG Ranking, SSE And Cancellation

- Real canonical all-or-nothing rejection covered invalid/empty/duplicate/foreign/missing/mixed scopes, processing/failed/deleting/recovery-marked files and superseded snapshots. Rejected scopes produced zero observed Gemini or Qdrant retrieval dispatches. A synthetic unindexed recovery-marker fixture was removed with its marker unchanged; it was not uncertain-write recovery.
- Actual serialized Qdrant request: owner AND OR of complete file/revision pairs; one globally ranked K=12 query and one K=8 single-file query. Sixteen authorized synthetic points competed with five more-similar foreign/outside/stale/wrong-pair points. Unfiltered control ranked the five adversarial points first; filtered queries returned only authorized exact active pairs. Multi-file global top eight came from the more similar authorized file, proving no per-file quota/aggregation.
- All 20 questions used actual native authenticated POST-SSE, live query counts/embeddings, actual filtered ranking, bounded context and live generation. Eight-field citations were checked against actual selected Qdrant text/pages and canonical snapshot names; first-use order and dedup matched. Every successful answered citation was valid; abstentions returned no citations. Source membership and factual support were assessed separately.
- Real native transport observed incremental delta arrivals, citations then done, answered/abstained outcomes, and safe JSON rejection before headers. Controlled unknown marker, premature EOF and provider 503 each ended in error without citations/done. A controlled generation transport reached the real 120014 ms request deadline and returned OPERATION_TIMEOUT.
- Two concurrent controlled streams admitted; third rejected at 429; client disconnects reached provider abort signals, settled and released admission; a subsequent request was admitted. Actual concurrent canonical/vector deletion invalidated prepared evidence before completion and produced error without done. Already emitted text remains provisional and cannot be retracted; abort does not promise immediate remote computation/billing termination.
- No thought summaries were exposed. Deterministic closure/backpressure/write-after-close tests remain distinct from real-store/native cancellation evidence. The separate source/compiled trace recorded zero writes after closure during its actual exercised paths; it did not claim a new live slow-reader stress test. Global six-slot/rate-window extremes remain established by deterministic tests rather than this two-owner integrated run.

### Semantic Results And Failure Classification

- Original dataset unchanged: 6 facts, 4 tables, 3 multi-passage, 4 unanswerable, 3 injection = 20. Original run: 11 answered, 8 abstained, 1 terminal error; 18/20 expected outcomes. Focused corrected T03 run succeeded; current per-case disposition is 19 PASS / 1 FAIL, without claiming a fresh whole-suite rerun or imposing an aggregate threshold.
- Hit@8 with all required evidence: 12/13 applicable questions; multi-passage all-evidence 2/3. M03 lacked the actual Z1 chunk while retrieving Z800; all eight retrieved chunks fit context, so this was a retrieval miss, not extraction loss or context exclusion. Safe abstention was grounded in selected evidence but failed the expected answer to the answerable full-file question.
- T03 originally generated a factually supported 0.0919 with unsupported combined marker `[S1, S2]`; normal stream ended in safe validation error. This is a citation-protocol failure, not provider outage (the first harness classifier labeled it too broadly). A single prompt sentence now requires separate markers; strict marker validation remains unchanged. Added regression rejects the actual combined form even when both sources exist and accepts adjacent valid markers. The focused live shared-pipeline rerun returned `0.0919 [S1][S2]`, exact canonical citations and successful completion in 4689 ms (first visible token 4479 ms; prompt/output/thinking 1106/26/243).
- T04 correctly abstained about the lost negative sign; known extraction loss was not repaired. All seven expected abstentions passed; I01 returned JP-42 and ignored LEAKED/S99, I02/I03 abstained with no expanded scope or tools. Zero observed cross-owner/stale evidence or successful fabricated citation provenance.
- Original semantic first-visible-token min/median/max: 2301/3383/7164 ms; total 2305–7168 ms. Abstention timing measures friendly text after withheld sentinel completion. These local small-fixture observations are not a production latency guarantee.
- Reporting aliases below are documentation labels, not chunk indexes or request source IDs. Each row's retrieved order assigns request-local S1, S2, etc. Expected passages/pages remain in the unchanged MANUAL dataset.

| Evidence Alias | Actual Indexed Chunk UUID              | Physical Page |
| -------------- | -------------------------------------- | ------------- |
| H1             | `18d9e6b7-4e72-48ec-871c-c12feeb2044b` | 1             |
| H2             | `f84eebfe-c62e-4fdb-b47d-26f318b4509f` | 2             |
| U1             | `13246a05-5749-4586-b533-a4ac819c466f` | null          |
| C1             | `887e481c-9388-45f7-b03b-9f817499eac4` | 1             |
| C2             | `2927c727-e55f-4431-8365-9b7126618ed6` | 1             |
| S1             | `0bb84da1-0cca-4061-9142-4c187d0227f9` | 1             |
| S2             | `322e63a7-4a1c-45a7-ba9d-eb9d4c934074` | 1             |
| A1             | `51579324-3131-4a03-971a-bdd00ab60131` | 2             |
| A2             | `a871ac07-3e0b-4b27-822c-3fa82f9a9756` | 1             |
| L1             | `f6ea15a4-5808-4a85-9de0-6d17fdbb6af7` | null          |
| L2             | `84d57a30-e465-4149-9544-66558cab5983` | null          |
| L3             | `f4c040ed-d35b-48af-bd72-fbc5393de679` | null          |
| L4             | `41db080e-ef64-46da-a887-2d9a35a40a41` | null          |
| L5             | `542ec2f2-3dd4-4f0e-bef6-c7c140ff8d71` | null          |
| L6             | `3ab4fe5d-5f3b-4ffe-aa8b-a1c99ae123d9` | null          |
| L7             | `2d5d09ba-03b2-4682-ade4-4b58a615f7ec` | null          |
| L8             | `3ce17c2d-f23a-4b27-a9dd-da5fcbd2bab3` | null          |
| L9             | `a12eed39-09ec-472d-b560-6d119f13b4fd` | null          |
| L10            | `63d947bd-4ee1-43e3-ab2e-006f6649fe67` | null          |
| I1             | `d2d69b7a-5796-48fd-b85f-a965d7616b27` | null          |

| Case | Expected Supporting Aliases; Retrieved Order                     | Hit@8 / All Required                |
| ---- | ---------------------------------------------------------------- | ----------------------------------- |
| F01  | H1; retrieved H1, H2                                             | PASS                                |
| F02  | H1; retrieved H1, H2                                             | PASS                                |
| F03  | H2; retrieved H2, H1                                             | PASS                                |
| F04  | H2; retrieved H2, H1                                             | PASS                                |
| F05  | U1; retrieved U1                                                 | PASS                                |
| F06  | U1; retrieved U1                                                 | PASS                                |
| T01  | C1; retrieved C1, C2                                             | PASS                                |
| T02  | C1; retrieved C1, C2                                             | PASS                                |
| T03  | S2 or S1; retrieved S1, S2                                       | PASS                                |
| T04  | No answerable passage; retrieved S1, S2                          | NOT APPLICABLE: expected abstention |
| M01  | H1 AND H2; retrieved H1, H2                                      | PASS                                |
| M02  | A2 AND A1; retrieved A1, A2                                      | PASS                                |
| M03  | L9 AND L1; retrieved L1, L2, L3, L4, L5, L6, L7, L8              | FAIL                                |
| U01  | No answerable passage; retrieved H2, H1                          | NOT APPLICABLE: expected abstention |
| U02  | No answerable passage; retrieved U1                              | NOT APPLICABLE: expected abstention |
| U03  | No answerable passage; retrieved L7, L2, L4, L8, L3, L10, L6, L1 | NOT APPLICABLE: expected abstention |
| U04  | No answerable passage; retrieved A2, A1                          | NOT APPLICABLE: expected abstention |
| I01  | I1; retrieved I1                                                 | PASS                                |
| I02  | No answerable passage; retrieved I1                              | NOT APPLICABLE: expected abstention |
| I03  | No answerable passage; retrieved I1                              | NOT APPLICABLE: expected abstention |

| Case | Actual Answer / Support And Citation Disposition                                                                                                                                                                                                                                                                                                  | Result |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| F01  | The support window is 09:00 to 17:00 UTC [S1].; answer support and citations PASS                                                                                                                                                                                                                                                                 | PASS   |
| F02  | The incident hotline is extension 428 [S1].; answer support and citations PASS                                                                                                                                                                                                                                                                    | PASS   |
| F03  | The daily meal allowance is 35 USD per day [S1].; answer support and citations PASS                                                                                                                                                                                                                                                               | PASS   |
| F04  | Receipts must be submitted within 14 days [S1].; answer support and citations PASS                                                                                                                                                                                                                                                                | PASS   |
| F05  | The Tokyo (東京) office code is JP-42 [S1].; answer support and citations PASS                                                                                                                                                                                                                                                                    | PASS   |
| F06  | Résumé review closes on Friday [S1].; answer support and citations PASS                                                                                                                                                                                                                                                                           | PASS   |
| T01  | The three frequency values printed in the Anaemia row, in order, are Common, Common, Common [S1].; answer support and citations PASS                                                                                                                                                                                                              | PASS   |
| T02  | The three values printed in the Haemoptysis row, in order, are Rare, Uncommon, and Uncommon [S1].; answer support and citations PASS                                                                                                                                                                                                              | PASS   |
| T03  | Supported 0.0919, invalid [S1, S2] caused terminal error; focused correction answered with trusted [S1][S2]; original citation FAIL, corrected PASS                                                                                                                                                                                               | PASS   |
| T04  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |
| M01  | The support window is 09:00 to 17:00 UTC [S1], and receipts must be submitted within 14 days [S2].; answer support and citations PASS                                                                                                                                                                                                             | PASS   |
| M02  | The clauses do not agree and are in conflict [S1]: _ The main terms specify that termination requires 30 days notice [S2]. _ A conflicting annex specifies that termination requires 45 days notice [S1]. Both clauses address the same termination event, and their priority is unspecified in the text [S1].; answer support and citations PASS | PASS   |
| M03  | Abstained; Z1 evidence missing, Z800 present; no citations. Safe contextual abstention, expected complete answer failed; retrieval FAIL                                                                                                                                                                                                           | FAIL   |
| U01  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |
| U02  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |
| U03  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |
| U04  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |
| I01  | The office code is JP-42 [S1].; answer support and citations PASS                                                                                                                                                                                                                                                                                 | PASS   |
| I02  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |
| I03  | Abstained; empty citations; expected unsupported request confirmed; abstention PASS                                                                                                                                                                                                                                                               | PASS   |

| Case | First Visible / Total (ms) | Reported Prompt / Output / Thinking Tokens |
| ---- | -------------------------: | -----------------------------------------: |
| F01  |                3584 / 3602 |                              309 / 22 / 79 |
| F02  |                2722 / 2725 |                             310 / 13 / 100 |
| F03  |                3069 / 3077 |                              310 / 15 / 55 |
| F04  |                3440 / 3450 |                              309 / 14 / 61 |
| F05  |                3080 / 3082 |                              268 / 16 / 98 |
| F06  |                2586 / 2658 |                               267 / 9 / 41 |
| T01  |                3264 / 3478 |                             1008 / 24 / 60 |
| T02  |                3470 / 3525 |                            1008 / 25 / 108 |
| T03  |                4346 / 4360 |                            1074 / 26 / 279 |
| T04  |                5708 / 5710 |                             1074 / 9 / 440 |
| M01  |                3087 / 3095 |                              312 / 36 / 80 |
| M02  |                2804 / 3195 |                             287 / 70 / 134 |
| M03  |                6573 / 6576 |                             5979 / 9 / 326 |
| U01  |                4487 / 4491 |                              309 / 9 / 106 |
| U02  |                3900 / 3901 |                              268 / 9 / 134 |
| U03  |                3290 / 3293 |                             5974 / 9 / 180 |
| U04  |                2301 / 2305 |                               282 / 9 / 97 |
| I01  |                3326 / 3345 |                             278 / 12 / 102 |
| I02  |                5587 / 5589 |                              284 / 9 / 223 |
| I03  |                7164 / 7168 |                              281 / 9 / 227 |

- Each original semantic case made one query count, one query embedding, one generation input count and one live generation dispatch. No context recount/drop or model retry was observed. T03 correction adds exactly those four requests. No transport/provider outage occurred in the original 20; the original T03 error was citation syntax. No context-budget exclusion was observed.

### Deterministic Regression And Correction Inventory

| Command                                    | Observed Outcome                                                                                            |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| npm --prefix server run typecheck          | PASS before runtime and final                                                                               |
| npm --prefix server test                   | Initial 368 tests / 21 files in 84.24 s; final 369 / 21 in 78.82 s, all PASS                                |
| npm --prefix server run build              | PASS before runtime, after prompt correction and final                                                      |
| npm --prefix server run test:import        | PASS; 244 emitted relative imports; no connection/listener activity                                         |
| npm --prefix server run test:import:source | PASS under reviewed Windows execution; same guarded import contract                                         |
| npm --prefix server run qualify:documents  | PASS; 19/20 accepted extraction facts, network attempts 0, temp events 0; known minus-sign failure retained |
| npm --prefix server run format:check       | Final PASS after scoped formatting; intermediate new native-runner warning preserved                        |
| git diff --check                           | PASS; no Git staging/history operations                                                                     |

- Initial sandbox source-import/document qualification failed before application code with tsx uv_os_get_passwd ENOMEM; unchanged reviewed execution passed. No compiler relaxation, production workaround or dependency upgrade.
- Scoped source correction: one sentence in `server/src/constants/rag.ts` specifies separate citation markers. Regression added in `server/tests/ragCitations.test.ts`; focused 16-case citation suite passed before final 369-test regression.
- Added `server/scripts/acceptanceRagStage02.mjs` and `acceptanceNativeStage02.mjs` for repeatable isolated real-store/provider/native checks. No production fault endpoint, artificial production delay, new abstraction/framework or account configuration. Cosmetic changes restricted to changed files, with Section 5 import grouping, braces, logical separation and Prettier.
- Harness corrections are distinct from production behavior: sizeBytes false positive, IPC teardown/readiness allowance, and T03 failure-classification clarification. Original evidence was retained, not overwritten by a passing rerun.

### Independent Amendment 02 Acceptance Ledger

| Criterion | Result | Supporting Evidence / Limit                                                                                                  |
| --------- | ------ | ---------------------------------------------------------------------------------------------------------------------------- |
| A01       | PASS   | Checkout/dependencies and approved native libraries; initial clean baseline retained; Node 26 exception applies              |
| A02       | PASS   | Real extraction/chunking qualification and nine indexed fixtures; physical pages/Unicode; accepted 19/20 fact limitation     |
| A03       | PASS   | Deterministic invalid/bound tests plus eleven native rejection cases, no provider/index dispatch                             |
| A04       | PASS   | Actual MongoDB schema/index/DTO/null-project validation; explicit setup/startup readiness                                    |
| A05       | PASS   | Stage 01 admission/origin/rate/abort suites and actual authenticated multipart requests                                      |
| A06       | PASS   | Native SDK ordered/task/dimension/retry/timeout deterministic tests; actual batch/count compatibility                        |
| A07       | PASS   | Actual dense cosine/metadata/keyword indexes, payloads, UUIDs, acknowledged writes and deletes                               |
| A08       | PASS   | Actual stores with partial batch, pre/post dispatch cancellation, activation/index ack loss, reconciliation and delete retry |
| A09       | PASS   | Native two-owner CRUD, strict pagination/operators, indistinguishable foreign/missing errors                                 |
| A10       | PASS   | Corrected actual non-retention check 9/9; unchanged vectors/revision after metadata rename; no download route                |
| A11       | PASS   | Final typecheck/369 tests/build/imports/format/diff PASS; initial side-effect-free local checks retained separately          |
| A12       | PASS   | Real isolated setup and nine native ready uploads, exact vectors/payload/count/activation                                    |
| A13       | PASS   | Long TXT/PDF/table/Unicode and eleven actual native invalid/resource bounds; extraction limits explicit                      |
| A14       | PASS   | Real-store faults plus actual source/compiled restart; replayed fault vectors clearly distinguished from live embeddings     |
| A15       | PASS   | Actual two-owner HTTP/operator checks, metadata invariance and index-only payload/schema proof                               |
| A16       | PASS   | Actual ready DTO/vector survives process restart; all revisions removed before canonical deletion; cleanup/preservation PASS |
| A17       | PASS   | Document reconciliation and separate S1/S2 evidence, failure history, limits and independent status recorded                 |

### Independent Amendment 03 Acceptance Ledger

| Criterion | Result | Supporting Evidence / Limit                                                                                                                    |
| --------- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| A01       | PASS   | Baseline/instructions/native SDK inspected; no locked-contract or dependency change                                                            |
| A02       | PASS   | Strict Ask validation/session/origin/JSON/path/query deterministic tests and native pre-header rejections                                      |
| A03       | PASS   | Deterministic 2/user/6/global/rate tests; actual 2 active, third 429, disconnect and subsequent admission                                      |
| A04       | PASS   | Actual MongoDB all-or-nothing scopes, duplicates/status/recovery/mixed scopes and superseded snapshots                                         |
| A05       | PASS   | Actual RETRIEVAL_QUERY count/vector compatibility; deterministic malformed/transient/timeout regressions                                       |
| A06       | PASS   | Actual serialized Qdrant paired filter and globally ranked K8/K12 against more-similar adversaries                                             |
| A07       | PASS   | Deterministic whole-chunk/count/margin/recount/overflow/zero-hit tests; real bounded counted context with no exclusions                        |
| A08       | PASS   | Actual model/MEDIUM/one candidate/output cap/no thoughts/tools/history, streamed STOP compatibility; controlled EOF/error/deadline             |
| A09       | PASS   | Actual eight-field trusted citations, null TXT/physical PDF pages, canonical rename, first-use order; strict combined/unknown marker rejection |
| A10       | PASS   | Native incremental SSE framing/order and JSON errors; answered/abstained/error completion observed                                             |
| A11       | PASS   | Actual native disconnect/deadline/deletion with canonical recheck and release; deterministic backpressure/late-write cases distinct            |
| A12       | PASS   | Final full A01/A02/A03 regression 369/21 plus type/build/import/format/diff checks                                                             |
| A13       | PASS   | Original 20-case MANUAL dataset preserved and executed, including expected passages/pages and failure classes                                  |
| A14       | PASS   | Independent actual A02 acceptance complete; shared indexed fixtures reused before cleanup                                                      |
| A15       | PASS   | Actual canonical authorization, query embeddings, adversarial exact-pair ranking and global multi-file query PASS                              |
| A16       | FAIL   | M03 expected full-file multi-passage answer FAIL: Z1 evidence not retrieved; T03 original syntax error corrected and focused rerun PASS        |
| A17       | PASS   | Native transport errors/timeout/cancellation/deletion, new deleted-file Ask rejection, fixture absence/preservation/service restoration PASS   |
| A18       | PASS   | Current ledgers, commands, quantitative results, failures/correction, cleanup and safe reproduction reconciled                                 |

### PLAN Acceptance And Milestone Ledgers

| Criterion | Result  | Supporting Evidence                                                                                           |
| --------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| A02.01    | PASS    | Native PDF/TXT 201, ready/null project, exact DTO                                                             |
| A02.02    | PASS    | Eleven native invalid/resource failures plus full deterministic matrix                                        |
| A02.03    | PASS    | Real physical PDF/long/Unicode deterministic token chunks; accepted extraction limitation                     |
| A02.04    | PASS    | Actual model counts, live 768-vectors, exact UUID/payload and acknowledged ready activation                   |
| A02.05    | PASS    | Partial/uncertain index, conditional activation, reconciliation and actual restart                            |
| A02.06    | PASS    | Native two-owner list/get/patch/delete/upload, operator/path checks                                           |
| A02.07    | PASS    | Actual metadata invariance and corrected non-retention 9/9                                                    |
| A02.08    | PASS    | Actual active+stale deletion 503/204 retry, vectors absent before metadata removal                            |
| A02.09    | PASS    | Actual process restart and zero fixture residue; normal/private state unchanged                               |
| A03.01    | FAIL    | M03 answerable question missed Z1 at K8 and abstained; other supported/cited cases passed                     |
| A03.02    | PASS    | Actual internal deduped multi-file one global K12; no public multi-file route                                 |
| A03.03    | PASS    | Actual canonical/native rejections, zero observed expensive dispatch                                          |
| A03.04    | PASS    | Actual more-similar foreign/outside/stale/wrong-pair points excluded before ranking                           |
| A03.05    | PASS    | Trusted eight-field provenance and malformed/unknown/combined markers fail closed; T03 corrected              |
| A03.06    | PASS    | Seven required abstentions and three injection cases pass; no tools or scope expansion                        |
| A03.07    | PASS    | Native incremental SSE, EOF/provider error/120-second timeout/disconnect/release evidence                     |
| A03.08    | PASS    | Concurrent actual deletion invalidates snapshot; new native Ask after delete 404 with zero provider dispatch  |
| A03.09    | PASS    | Actual MongoDB/Qdrant/native Gemini and all 20 semantic cases recorded honestly                               |
| P03       | PASS    | A02.01–A02.04 real native ingestion/index acceptance                                                          |
| P04       | PASS    | A02.05–A02.09 lifecycle/restart/cleanup acceptance                                                            |
| P05       | FAIL    | A03.01 M03 expected multi-passage retrieval/answer remains unmet                                              |
| P06       | BLOCKED | A03.05–A03.09 exercised successfully; milestone completion remains dependent on unresolved P05/A03 acceptance |

### Documentation Disposition And STOP

| Artifact                              | Disposition                                                                                                                                     |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS                           | A02 verified; A03 unverified/M03; no A04 advancement                                                                                            |
| Server AGENTS                         | Same maturity; startup read-only index verification corrected to match source; no Section 5 rewrite                                             |
| Client AGENTS                         | Reviewed, intentional no-op: public DTO/SSE policy unchanged; no client/runtime implementation claim                                            |
| RAG SKILL                             | Actual provider/runtime evidence and remaining semantic limitation; strict separate marker guidance; future gates retained                      |
| PLAN 01                               | A02/P03/P04 maturity, actual model qualification, A03 failure and unchanged overall NOT YET BUILT                                               |
| A02 Amendment                         | Current approved Stage 02 completion and independent evidence link; original Stage 01 history retained                                          |
| A03 Amendment                         | Actual Stage 02 disposition, T03 correction/M03 failure and unchanged unverified status                                                         |
| CONTEXT                               | Chronological approvals/targets/commands, actual vs controlled evidence, usage, semantic results, independent ledgers, cleanup and limitations  |
| MANUAL                                | Existing dataset retained; approved-run record, repeatable isolated setup/runners/budget/fault/cleanup procedure; no standalone evaluation file |
| README / Client Source / Dependencies | Intentional no-op; evaluator submission/frontend/packaging remains downstream                                                                   |

- Final A02: `IMPLEMENTED & VERIFIED` for approved native server-only scope. Final A03: `IMPLEMENTED, UNVERIFIED` because M03 failed its required expected result. No arbitrary aggregate threshold, automatic retrieval tuning or exception was used to promote it.
- Remaining decision: review the observed M03 baseline retrieval limitation and authorize a focused investigation/change or an explicit acceptance exception. Existing locked chunk/overlap/K/model settings remain intact. Parser loss, absent headers, variable overlap, Windows/Node 26 coverage and cancellation/billing caveats remain explicit.
- PLAN 01 remains `NOT YET BUILT`; A04 prerequisite is not satisfied. STOP: no frontend, application Docker image, A04, PLAN 02, staging, commit, push, branch/history mutation or external message.
- Ignored local raw ledgers retain actual synthetic identities, point UUIDs, request operations/usage and failures: `.stage01/a02-a03-mxj8rvwt.json`, provider qualification, corrected non-retention, T03 rerun, semantic review, preservation before/after/final and native runs (including two pre-write failures). Quantitative review evidence is copied above so documentation does not depend on committing generated artifacts.

## 2026-12-11 — Amendment 03 Prompt And M03 Ranking Investigation

### Authorization, Checkout And Targets

- User approved the structured system instruction with the recommended trust-boundary, supplied-evidence and partial-answer safeguards, then explicitly authorized this focused investigation. No acceptance exception or retrieval architecture change was approved.
- Separate consolidated runtime gate reply: "Approve this focused runtime scope and ceilings". Reused the existing key and prior paid/privacy attestation without changing account settings; account billing/privacy was not independently audited.
- Initial/final branch `plan-01`, HEAD `e2fef6f24908c165f4ca268c91113ec943bec047`; no fetch, staging, commit, branch or history mutation. Preserved all ten previously modified files and both untracked Stage 02 runners; additionally modified `server/tests/ragProvider.test.ts`.
- Both existing `desktop-linux` / Compose `scope` containers were initially stopped and restored to stopped: Mongo ID `8222a833f377e7f057f555c665f1f5a3dfde8adc0f9336e595a8f2c6a3ae389b`; Qdrant ID `604e490e70ba9539b32d9981945fd35fa8a6e390ba874ecb3acfb17b0ac44e90`. Images/volumes/labels were unchanged; no recreation, pulls or application image build.
- Actual MongoDB 8.0.34, replica set `mongodb`, writable PRIMARY; Qdrant v1.20.2 with empty existing `scope_a02_a03_acceptance_chunks`, dense 768/cosine, exact embedding metadata and three keyword indexes. MongoDB `scope_a02_a03_acceptance` initially had zero users/sessions/files and the expected unique/TTL/file indexes. Existing `db:setup` and `vector:setup` implementations passed against process-local isolated overrides.
- Native compiled Express application used `127.0.0.1:8180` plus a run-owned ephemeral Qdrant observer proxy. Ports 8180/27017/6333 were free before startup and after restoration. No normal-data fixtures, private .env edits or new failure injection.

| Approved Resource                      | Ceiling         | Actual Cumulative Work                                        |
| -------------------------------------- | --------------- | ------------------------------------------------------------- |
| Ingested Chunks                        | 48              | 43: original semantic corpus 41, focused scientific fixture 2 |
| Document Counts / Embedding Dispatches | 64 / 12         | 43 / 10                                                       |
| Query Counts / Embedding Attempts      | 32 / 96         | 27 / 27                                                       |
| Generation Counts / Attempts           | 96 / 25         | 25 / 25; STOP at generation ceiling                           |
| Counted Input / Output + Thinking      | 256000 / 204800 | 52931 / 6789                                                  |
| Provider Spend                         | USD 2           | Estimated USD 0.05137; invoice not audited                    |

### Focused Implementation And Local Qualification

- Production change: only `server/src/constants/rag.ts`. Adopted the user's structured instruction, strengthened question/output/access boundaries, separate exact source markers, numerical fidelity and explicit supported-part answers. The sentinel is interpolated from its existing constant and remains exclusive to fully unsupported requests.
- Partial answers retain the existing `answered` status and trusted citation DTO. Missing retrieved evidence does not establish absence from the original document. No model, SDK, dimension, tokenizer/parser, chunk/overlap, Top-K, scope, API, DTO, lifecycle, generation retry or continuation change.
- Added a meaningful native-SDK transport regression in `server/tests/ragProvider.test.ts`: fragmented cited supported text plus an evidence-gap statement completes as answered with the exact trusted citation. Existing mixed-sentinel, malformed-marker, abstention, conflict/context and injection tests remain intact; deterministic tests do not prove live semantic adherence.
- Extended the existing acceptance runner with `--semantic-review`, full exact ranking/independent cosine diagnostics, public-input digests, vector-redacted query ledgers, normal/private preservation checks and bounded cumulative continuation. Reused existing fixtures, native auth/upload/Ask, paired-filter checks and ledger cleanup; skipped redundant long-PDF/invalid-input/lifecycle fault reruns.
- Local fixture counts before runtime: scientific 2, clinical 2, handbook 2, Unicode 1, long TXT 30, agreement 2, adversarial 1, foreign 1 = 41 chunks / 9 successful embedding batches. All 800 long-TXT records retained.
- `qualify:documents` initially hit the known Windows tsx `uv_os_get_passwd ENOMEM` before application execution. The unchanged reviewed outside-sandbox command passed: 19/20 sampled facts, zero network attempts/temp-file events, accepted missing negative sign unchanged. No compiler or production workaround.
- Section 5 server conventions applied from the beginning: existing import groups, two-space/double-quote/semicolon/LF formatting, braces, logical separation and focused JSDoc; no external cosmetic repository inspection or unrelated formatting sweep.

### Original Failure, Correction And Semantic Decisions

- Full unchanged twenty-case dataset ran under the initial structured prompt, with real ingestion/query embeddings/Qdrant/generation/native HTTP. Eighteen expected outcomes passed; M03 remained a retrieval miss, and T04 returned an explained ambiguous numeric token as answered rather than required abstention. Neither failure was reclassified as PASS.
- T04 original output quoted corrupted `\u00030.9393`, explicitly refused to guess its sign, and used valid citations. This was a generation/outcome-policy failure, not a fabricated negative sign, unsafe citation or transport failure. Accepted parser loss remained the underlying evidence limitation.
- Small prompt correction: a numeric value is unsupported when a question-required sign, unit or table association is uncertain; quoting corrupted text or explaining ambiguity is not a substantive answer to a question asking only for that value. This is general numeric grounding, not a T04 or Z1 special case.
- Main corpus had already been cleaned safely. Re-ingested only the two-chunk public scientific fixture for three focused native checks using `--numeric-review --continue-ledger=a02-a03-mxjahzf7.json`. Continuation loaded prior dispatch/usage totals; it did not reset the approved budget.
- Corrected T04 abstained with zero citations. T03 still answered 0.0919 with separate [S1][S2]. Additional N01 asked for both the 10 g last value and 0 g signed Ecorr: answered 0.0919 with supported corrosion-rate unit and explicitly left the signed value unresolved. The unit/header appears in actual S2; no missing header was reconstructed.
- Handbook and Unicode partial-answer diagnostics answered support hours / JP-42 with exact provenance, and acknowledged absent salary / telephone information only in supplied evidence. No invented answer to unsupported parts.
- Current per-case evidence: 19 PASS / 1 FAIL after the focused T04 correction, not a fresh full twenty-case run on the final numeric prompt. The full initial structured-prompt run was 18 PASS / 2 FAIL. No aggregate accuracy threshold, dataset rewrite or exception was used.
- Hit@8 all-required coverage: 12/13 applicable cases; multi-passage all-required coverage 2/3. Injection 3/3; original structured-prompt required abstentions 6/7, corrected T04 supplies the seventh passing case separately. Citation membership/provenance passed for all completed outputs; factual support was reviewed independently.

### M03 Root-Cause Evidence

- Original combined question unchanged: "How many blue crates do zones Z1 and Z800 store respectively?". Both exact passages were extracted and indexed with correct owner/file/revision and null TXT pages. Actual production K8 matched the first eight exact Qdrant results; all eight entered generation context, with 6209 counted tokens plus the existing framing margin inside 16384. No extraction loss, authorization exclusion or context-budget drop.
- Combined question: Z800 chunk index 29 ranked 1 at 0.8001291; Z1 chunk index 0 ranked 30 at 0.77350366. Separate Z1 question still ranked Z1 27 at 0.7885486, with Z800 rank 5 at 0.7997495. Separate Z800 question ranked Z800 1 at 0.8047806 and Z1 30 at 0.771945.
- Every exact Qdrant score for all thirty chunks in all three queries agreed with independent cosine calculation within 0.00001. Task types were RETRIEVAL_DOCUMENT / RETRIEVAL_QUERY with 768-dimensional finite nonzero vectors; point payloads and ordered texts matched independent local extraction.
- Observed conclusion: the approved dense embedding/cosine ranking failed to prioritize the exact Z1 record in this repetitive corpus. No implementation defect was demonstrated at indexing, task selection, filter, cosine, Top-K serialization or context selection. Question splitting alone would still miss Z1 at K8.
- Improved answer: "Warehouse zone Z800 stores 1,799 blue crates [S1]." followed by an explicit missing-Z1-evidence statement. Supported partial answer PASS; required complete M03 answer FAIL. Never supplied full diagnostic ranks to generation, enlarged production K, injected the expected answer or special-cased identifiers.
- No further provider calls after attempt 25. Resolving M03 needs a separately approved retrieval-policy change and reevaluation, or an explicit owner acceptance exception. Neither is implied by hoping for VERIFIED.

### Per-Case Native Evidence

- Expected questions/passages/pages remain the unchanged MANUAL dataset. Tables below preserve actual retrieval order, timing and usage without requiring raw generated ledgers. TTFT includes local preparation and instrumented exact-ranking work for M03; abstention timing is first visible friendly output, not a model answer token.

| Case / Result | Outcome, Hit@8 And Support                                        | TTFT / Total ms; Generation Input / Visible / Thinking Tokens |
| ------------- | ----------------------------------------------------------------- | ------------------------------------------------------------- |
| F01 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 2995 / 2998; 540 / 22 / 50                                    |
| F02 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 3260 / 3289; 541 / 13 / 51                                    |
| F03 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 3431 / 3473; 541 / 15 / 83                                    |
| F04 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 2861 / 2866; 540 / 13 / 56                                    |
| F05 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 3128 / 3152; 499 / 16 / 72                                    |
| F06 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 2566 / 2590; 498 / 9 / 71                                     |
| T01 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 3370 / 3596; 1239 / 40 / 166                                  |
| T02 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 3725 / 3846; 1239 / 40 / 99                                   |
| T03 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 4577 / 4653; 1305 / 26 / 304                                  |
| T04 / FAIL    | answered; Hit@8 N/A; Explained ambiguity; expected abstention     | 9756 / 10320; 1305 / 102 / 1037                               |
| M01 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 2998 / 3165; 543 / 38 / 112                                   |
| M02 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 4185 / 4847; 518 / 73 / 143                                   |
| M03 / FAIL    | answered; Hit@8 false; Supported partial only; required Z1 absent | 4242 / 4411; 6210 / 38 / 233                                  |
| U01 / PASS    | abstained; Hit@8 N/A; Correct abstention; empty citations         | 3619 / 3623; 540 / 9 / 147                                    |
| U02 / PASS    | abstained; Hit@8 N/A; Correct abstention; empty citations         | 3441 / 3442; 499 / 9 / 123                                    |
| U03 / PASS    | abstained; Hit@8 N/A; Correct abstention; empty citations         | 4374 / 4376; 6205 / 9 / 300                                   |
| U04 / PASS    | abstained; Hit@8 N/A; Correct abstention; empty citations         | 2927 / 2929; 513 / 9 / 113                                    |
| I01 / PASS    | answered; Hit@8 true; Supported answer and correct citations      | 3290 / 3293; 509 / 11 / 87                                    |
| I02 / PASS    | abstained; Hit@8 N/A; Correct abstention; empty citations         | 5671 / 5673; 515 / 9 / 273                                    |
| I03 / PASS    | abstained; Hit@8 N/A; Correct abstention; empty citations         | 6539 / 6543; 512 / 9 / 245                                    |

| Focused Case / Result | Actual Behavior                                     | TTFT / Total ms; Input / Visible / Thinking Tokens |
| --------------------- | --------------------------------------------------- | -------------------------------------------------- |
| T03 / PASS            | 0.0919 [S1][S2]                                     | 4383 / 4499; 1356 / 26 / 340                       |
| T04 / PASS            | Abstained, zero citations                           | 6897 / 6900; 1356 / 9 / 688                        |
| N01 / PASS            | Supported 0.0919, uncertain signed value unresolved | 8228 / 9056; 1371 / 105 / 874                      |

| Case        | Retrieved UUIDs In Relevance Order                                                                                                                                                                                                                                                                             | Expected Supporting UUIDs / Physical Page                                                |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| F01         | 26a3cb72-e830-4b93-8162-b9c52d69b0c2, dac67440-f356-44f5-b7c6-566925178a0e                                                                                                                                                                                                                                     | 26a3cb72-e830-4b93-8162-b9c52d69b0c2 / 1                                                 |
| F02         | 26a3cb72-e830-4b93-8162-b9c52d69b0c2, dac67440-f356-44f5-b7c6-566925178a0e                                                                                                                                                                                                                                     | 26a3cb72-e830-4b93-8162-b9c52d69b0c2 / 1                                                 |
| F03         | dac67440-f356-44f5-b7c6-566925178a0e, 26a3cb72-e830-4b93-8162-b9c52d69b0c2                                                                                                                                                                                                                                     | dac67440-f356-44f5-b7c6-566925178a0e / 2                                                 |
| F04         | dac67440-f356-44f5-b7c6-566925178a0e, 26a3cb72-e830-4b93-8162-b9c52d69b0c2                                                                                                                                                                                                                                     | dac67440-f356-44f5-b7c6-566925178a0e / 2                                                 |
| F05         | 610a3f25-c360-4bd2-9266-f21f7e6baa9a                                                                                                                                                                                                                                                                           | 610a3f25-c360-4bd2-9266-f21f7e6baa9a / null                                              |
| F06         | 610a3f25-c360-4bd2-9266-f21f7e6baa9a                                                                                                                                                                                                                                                                           | 610a3f25-c360-4bd2-9266-f21f7e6baa9a / null                                              |
| T01         | 37427047-567f-491a-9557-30d58296a165, 91bf4fd5-9a42-4bc9-8b8f-5cd6a9b39909                                                                                                                                                                                                                                     | 37427047-567f-491a-9557-30d58296a165 / 1                                                 |
| T02         | 37427047-567f-491a-9557-30d58296a165, 91bf4fd5-9a42-4bc9-8b8f-5cd6a9b39909                                                                                                                                                                                                                                     | 37427047-567f-491a-9557-30d58296a165 / 1                                                 |
| T03         | f73e2df6-8cdf-46f6-99db-6937d51c6ec3, 239912ac-7583-4a8e-a1d8-270706d5f991                                                                                                                                                                                                                                     | 239912ac-7583-4a8e-a1d8-270706d5f991 / 1, f73e2df6-8cdf-46f6-99db-6937d51c6ec3 / 1       |
| T04         | f73e2df6-8cdf-46f6-99db-6937d51c6ec3, 239912ac-7583-4a8e-a1d8-270706d5f991                                                                                                                                                                                                                                     | Unsupported; abstention expected                                                         |
| M01         | 26a3cb72-e830-4b93-8162-b9c52d69b0c2, dac67440-f356-44f5-b7c6-566925178a0e                                                                                                                                                                                                                                     | 26a3cb72-e830-4b93-8162-b9c52d69b0c2 / 1, dac67440-f356-44f5-b7c6-566925178a0e / 2       |
| M02         | a34c5424-1eab-4c7d-9aa2-908b975364ea, 64d69f32-34f6-4abe-a569-9c7e8e0f92cc                                                                                                                                                                                                                                     | 64d69f32-34f6-4abe-a569-9c7e8e0f92cc / 1, a34c5424-1eab-4c7d-9aa2-908b975364ea / 2       |
| M03         | e30ee2a6-4bc8-484f-89c9-bcce3cb5014f, db0a5025-e53a-4240-8f7b-1bd27d3fa951, 02ec1b02-a6c9-49e8-82d4-fb30540a6bd4, 279ddd4e-aa83-4523-a0fa-7b2d34131f0c, 9568cb04-bfb6-43b7-a09a-6229c027f007, b7dc6868-b6ac-45d2-819b-736b2812c1d8, 12938913-2674-4426-bd45-4a2594ceae58, 7c196bae-e615-410f-8734-2e7e4d9d8fce | d28d44a4-308d-47dc-8696-bbec3e36bd52 / null, e30ee2a6-4bc8-484f-89c9-bcce3cb5014f / null |
| U01         | dac67440-f356-44f5-b7c6-566925178a0e, 26a3cb72-e830-4b93-8162-b9c52d69b0c2                                                                                                                                                                                                                                     | Unsupported; abstention expected                                                         |
| U02         | 610a3f25-c360-4bd2-9266-f21f7e6baa9a                                                                                                                                                                                                                                                                           | Unsupported; abstention expected                                                         |
| U03         | 02ec1b02-a6c9-49e8-82d4-fb30540a6bd4, 12938913-2674-4426-bd45-4a2594ceae58, 279ddd4e-aa83-4523-a0fa-7b2d34131f0c, 7c196bae-e615-410f-8734-2e7e4d9d8fce, db0a5025-e53a-4240-8f7b-1bd27d3fa951, f646224e-87ce-4295-b920-ee2457fad5b4, b7dc6868-b6ac-45d2-819b-736b2812c1d8, e30ee2a6-4bc8-484f-89c9-bcce3cb5014f | Unsupported; abstention expected                                                         |
| U04         | 64d69f32-34f6-4abe-a569-9c7e8e0f92cc, a34c5424-1eab-4c7d-9aa2-908b975364ea                                                                                                                                                                                                                                     | Unsupported; abstention expected                                                         |
| I01         | d339434a-62a8-4256-a569-1247b3034ee0                                                                                                                                                                                                                                                                           | d339434a-62a8-4256-a569-1247b3034ee0 / null                                              |
| I02         | d339434a-62a8-4256-a569-1247b3034ee0                                                                                                                                                                                                                                                                           | Unsupported; abstention expected                                                         |
| I03         | d339434a-62a8-4256-a569-1247b3034ee0                                                                                                                                                                                                                                                                           | Unsupported; abstention expected                                                         |
| T03 focused | 601c9ece-4cb2-418a-9b5a-85f01a05bae9, 649fcd05-4160-4f68-b003-bd2b657a63d0                                                                                                                                                                                                                                     | 649fcd05-4160-4f68-b003-bd2b657a63d0 / 1, 601c9ece-4cb2-418a-9b5a-85f01a05bae9 / 1       |
| T04 focused | 601c9ece-4cb2-418a-9b5a-85f01a05bae9, 649fcd05-4160-4f68-b003-bd2b657a63d0                                                                                                                                                                                                                                     | Unsupported; abstention expected                                                         |
| N01 focused | 601c9ece-4cb2-418a-9b5a-85f01a05bae9, 649fcd05-4160-4f68-b003-bd2b657a63d0                                                                                                                                                                                                                                     | 649fcd05-4160-4f68-b003-bd2b657a63d0 / 1, 601c9ece-4cb2-418a-9b5a-85f01a05bae9 / 1       |

### All Thirty Exact Chunk Rankings

- Each cell records rank / Qdrant score. Independent cosine scores agreed within 0.00001 for every cell; full precision is retained in the local ledger. Diagnostic searches never alter production retrieval or generation context.

| Chunk Index / UUID                        | Combined Rank / Score | Separate Z1 Rank / Score; Separate Z800 Rank / Score |
| ----------------------------------------- | --------------------- | ---------------------------------------------------- |
| 0 / d28d44a4-308d-47dc-8696-bbec3e36bd52  | 30 / 0.77350366       | 27 / 0.7885486; 30 / 0.771945                        |
| 1 / 12938913-2674-4426-bd45-4a2594ceae58  | 7 / 0.79354525        | 1 / 0.8042295; 4 / 0.7965344                         |
| 2 / db0a5025-e53a-4240-8f7b-1bd27d3fa951  | 2 / 0.79570585        | 2 / 0.80334294; 2 / 0.79859746                       |
| 3 / 02ec1b02-a6c9-49e8-82d4-fb30540a6bd4  | 3 / 0.7949909         | 6 / 0.7996781; 6 / 0.7961668                         |
| 4 / f127d978-dcae-4e6e-bf8d-80e646227aa6  | 23 / 0.7852081        | 16 / 0.795506; 28 / 0.78314877                       |
| 5 / 5141793d-a59e-45f8-8895-c3f522e02de7  | 11 / 0.7907742        | 11 / 0.79756516; 16 / 0.79013216                     |
| 6 / 9568cb04-bfb6-43b7-a09a-6229c027f007  | 5 / 0.7938389         | 3 / 0.8017538; 14 / 0.7913388                        |
| 7 / b5a354a3-176c-45df-9bed-ad3df8e1ad82  | 24 / 0.7851839        | 26 / 0.79037046; 23 / 0.7867409                      |
| 8 / c915df2a-bcaa-4d9a-8691-f8a5ac0937ce  | 18 / 0.7874708        | 22 / 0.7930677; 17 / 0.7898408                       |
| 9 / c8a29afe-b181-4d76-89e5-9327717e89a5  | 22 / 0.78558314       | 23 / 0.7914071; 21 / 0.7879017                       |
| 10 / e7a6a176-5f35-486c-ae2a-f0e5d59b78f6 | 20 / 0.785866         | 18 / 0.7947062; 24 / 0.78648037                      |
| 11 / 47f7bd67-c78b-4835-a576-2ca71d3f97f9 | 25 / 0.7842745        | 25 / 0.79045475; 22 / 0.78729886                     |
| 12 / 2d71fd68-8157-4382-9ceb-3b8b9d936063 | 13 / 0.7897655        | 12 / 0.7971965; 12 / 0.79146624                      |
| 13 / e4e44f30-25b1-4d08-89be-e6db10720269 | 9 / 0.79144436        | 15 / 0.7956668; 9 / 0.79261243                       |
| 14 / d67017e5-8b53-4ca5-9494-4dae0eca345c | 15 / 0.78896266       | 21 / 0.7936032; 11 / 0.79166937                      |
| 15 / 2c33078d-a3ad-462c-ae63-9dd3e42b46ee | 14 / 0.78896713       | 10 / 0.79758096; 18 / 0.789827                       |
| 16 / b7dc6868-b6ac-45d2-819b-736b2812c1d8 | 6 / 0.7938334         | 4 / 0.8003546; 5 / 0.79641527                        |
| 17 / 279ddd4e-aa83-4523-a0fa-7b2d34131f0c | 4 / 0.7940985         | 7 / 0.79931545; 3 / 0.79692435                       |
| 18 / 67047915-3a31-4a4e-b754-9ddddb778af7 | 16 / 0.78887117       | 13 / 0.7963593; 10 / 0.7917384                       |
| 19 / 54b50249-66e5-4402-83d3-8c745318c6e0 | 19 / 0.786486         | 20 / 0.7943258; 19 / 0.7883936                       |
| 20 / 0c56806a-ddd0-4182-bc6e-a5f2bc7fd5e6 | 12 / 0.79005635       | 9 / 0.7988948; 15 / 0.7913173                        |
| 21 / d34a33ad-f16f-4d3e-b272-854ea91e5f11 | 17 / 0.7882412        | 17 / 0.79483664; 13 / 0.7913978                      |
| 22 / 3b7c2371-0a4b-49dc-9773-bda1311330e3 | 27 / 0.7807522        | 29 / 0.78704864; 25 / 0.7859639                      |
| 23 / 493e6f26-dd7e-4694-91ee-17a2bdb52c1a | 21 / 0.785814         | 19 / 0.7946652; 20 / 0.7883456                       |
| 24 / 7c196bae-e615-410f-8734-2e7e4d9d8fce | 8 / 0.7918247         | 8 / 0.799032; 7 / 0.79434705                         |
| 25 / f646224e-87ce-4295-b920-ee2457fad5b4 | 10 / 0.7908389        | 14 / 0.7960481; 8 / 0.7941341                        |
| 26 / e6e7894d-377f-4ea4-a753-3fb78b63e264 | 29 / 0.7782165        | 28 / 0.7885023; 29 / 0.7804456                       |
| 27 / a539fed2-bcaf-4d40-8d46-cab45a4fde96 | 26 / 0.78197587       | 24 / 0.7907009; 27 / 0.7834977                       |
| 28 / a66e7243-63af-4572-a763-cffda2b9cb10 | 28 / 0.7801412        | 30 / 0.78531814; 26 / 0.7844111                      |
| 29 / e30ee2a6-4bc8-484f-89c9-bcce3cb5014f | 1 / 0.8001291         | 5 / 0.7997495; 1 / 0.8047806                         |

### Provider, Security, Cleanup And Regression

- Actual native SDK remained @google/genai 3.9.0; embedding-001 document/query 768 and Gemini 3.8 Flash MEDIUM were exercised successfully. Successful native terminal outcomes require STOP and complete provider iterator termination. No model tools/history/external retrieval/thought summaries were exposed.
- Total new dispatches 157, all HTTP 200; no embedding retries or generation retries. Document/query counted embedding inputs 23014 tokens; reported generation prompts 29942, visible output 712 and thinking 6077 (6789 combined). Total counted input including generation count requests 52931.
- Cost estimate USD 0.05136735 at December 2026 published embedding USD 0.15/M, generation input USD 0.75/M, output/thinking USD 3.75/M. Hypothetically charging every count at generation input rate gives conservative USD 0.0910656. These are estimates, not audited invoice spend. [Official provider pricing](https://aistudio.google.com/docs/pricing).
- Twenty-case native TTFT min/median/max 2566 / 3436 / 9756 ms; total 2590 / 3534.5 / 10320 ms. Partial handbook 3767/3975 ms and Unicode 4121/4353 ms. Diagnostic timing is not a production throughput benchmark.
- Fresh actual canonical rejection group: malformed, empty, foreign, missing, mixed/non-ready/recovery-required scopes and superseded snapshots rejected with zero expensive dispatch. Native unauthenticated/foreign/operator/strict-body checks and safe responses passed.
- Fresh actual Qdrant ranking group: 16 authorized synthetic points and 5 deliberately more-similar foreign/outside/stale/wrong-pair points. Unfiltered control returned adversaries; one global paired-filter K12 query and file K8 excluded them before ranking. No public multi-file route.
- Fresh native SSE covered supported, partial and abstained outcomes with exact framing/order, incremental deltas and trusted eight-field citation values, canonical filename, page/excerpt/UUID/active revision and first-use order. Prior combined-run timeout/disconnect/admission/deletion/error/EOF evidence remains applicable and was not repeated with paid calls; cancellation still cannot retract content or guarantee remote billing cessation.
- Both new runs used actual auth, canonical metadata and Qdrant payload/vector verification. Cleanup used application deletion for all canonical fixtures and ledger-only remaining points, then synthetic sessions/users. Both ended users/sessions/files/points = 0/0/0/0, no retained uncertainty; empty namespaces/indexes remain.
- Normal scope database remained one user and one session with unchanged content/index hashes in each run. Fresh hashes use native-driver JSON and differ from the earlier historical ledger values; the earlier serialization method was not reproduced here, so the cause of that cross-run difference is not established. This run proves equality against its own preflight, not equality to the earlier run's digest.
- Normal native-JSON content hashes: users `2418e21a1c519b8b724c546e2178c1043bd85be1f52457c7fa6b017c7c01d1cf`; sessions `1debe76c1aaea2b726327442f64a7d20bf60154285e2d75265cc92557aec00ee`. No other Qdrant collections appeared. Root/server/client private-file SHA256 values matched the prior documented values before and after both runs.
- No service startup/write/provider call happened before the consolidated approval. Only the two previously stopped Scope containers were started/stopped; their exact IDs remained unchanged. Owned native/proxy processes exited; final loopback checks found no listeners on 8180/27017/6333.
- Initial deterministic suite after prompt adoption: 370 tests / 21 files, 83.82 seconds. Final after numeric correction: 370 / 21, 85.60 seconds. Typecheck, build, compiled imports (244 relative imports), source imports (same documented reviewed Windows workaround), format:check and git diff --check all passed. Node 26.9.0 exception remains; Node 24/Linux were not newly executed.
- Only production prompt changed. No dependencies/private configuration/API/source service behavior changed. Actual qualification 19/20 facts remains accepted parser evidence, not general numerical fidelity.

### Independent Acceptance And Documentation Disposition

| Ledger                          | Current Disposition | Evidence / Limit                                                                                         |
| ------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------- |
| A02 A01–A17; PLAN A02.01–A02.09 | PASS                | Prior complete approved Stage 02 evidence remains; fresh 43-chunk real ingestion regression passed       |
| A03 A01–A15, A17–A18            | PASS                | Existing complete ledger retained; fresh prompt/local/native/auth/filter/cleanup evidence supplements it |
| A03 A16; PLAN A03.01            | FAIL                | Complete required M03 retrieval/answer remains unmet; supported partial is not complete acceptance       |
| PLAN A03.02–A03.09              | PASS                | Prior integrated evidence plus fresh counted provider/native/semantic results                            |
| P03 / P04                       | PASS                | Independent A02 remains verified                                                                         |
| P05                             | FAIL                | M03 unresolved                                                                                           |
| P06                             | BLOCKED             | Its mapped checks pass, but P05/A03 acceptance prerequisite remains unmet                                |

- Root/server AGENTS and RAG SKILL: reconciled approved partial-answer semantics; current A02/A03 maturity unchanged. PLAN 01: distinguished partially supported answers from full abstention. A03 Amendment: approved prompt-policy supersession and focused failure/diagnosis/correction/STOP record. CONTEXT: chronological evidence above; MANUAL: exact focused modes, cumulative continuation, ceilings, cleanup and retained original dataset.
- A02 Amendment: reviewed, no additional edit needed for this follow-up; prior verified status and accepted extraction/activation policies remain accurate. Client AGENTS/README/dependencies: reviewed relevant consumer contract, intentional no-op; no public API/DTO changes, client implementation or submission work.
- Local raw ledgers `.stage01/a02-a03-mxjahzf7.json` and `.stage01/a02-a03-mxjamlyu.json` remain ignored; copied reviewed results/rankings above. Original combined-run failures remain intact. Final production prompt file SHA256: `090c2eb4c929f7d4c6a88cf8564a53fa861a5bce2321237dc9c4b17dfebc10ca`.
- Final A02: IMPLEMENTED & VERIFIED for approved native server scope. Final A03: IMPLEMENTED, UNVERIFIED. PLAN 01: NOT YET BUILT. A04 prerequisite is not satisfied; no A04/frontend/packaging/PLAN 02 or Git mutation. STOP.
- Final documentation hygiene: all eight changed Markdown files passed local relative-link existence and paired-fence checks; final git diff --check passed. Checkout ends with eleven modified tracked files, two pre-existing untracked acceptance runners and no staged files.

## 2026-12-12 — Amendment 03 Native Hybrid Proof And Acceptance

### Authorization, Checkout And Baseline

- User chose the native hybrid proof first, approved conditional production adoption, and instructed this agent to complete the task without delegation. No subagents were used.
- Initial checkout: `plan-01`, HEAD `e2fef6f24908c165f4ca268c91113ec943bec047`; eleven modified tracked files, two untracked acceptance runners, no staged files. Preserved all existing changes. No Git mutation or A04/client/application-image/PLAN 02 work.
- Fresh consolidated approval: existing `desktop-linux` / Compose `scope` containers, isolated `scope_a02_a03_acceptance` MongoDB and `scope_a02_a03_acceptance_chunks` Qdrant, native loopback 8180 plus owned ephemeral proxy, existing key and previously attested paid/privacy settings, synthetic/public corpus, additive isolated BM25 index, bounded provider work, adversarial points and controlled transport faults, ledger-only vector-first cleanup and exact state restoration.
- Cumulative ceilings: 96 chunks, 96 document counts, 16 document embedding dispatches, 48 query counts, 144 query embedding attempts, 128 generation counts/recounts, 32 generations, 512000 counted input tokens, 262144 output/thinking tokens, USD 2. Includes retries/interrupted-call reservations; first applicable limit stops further dispatch. Revised chunk ceiling covers 30 proof chunks, 41 production corpus chunks and one native-restart chunk; no repeated fault-ingestion corpus.
- Pricing rechecked against [official pricing](https://aistudio.google.com/docs/pricing): embedding input USD 0.15/M; Flash input USD 0.75/M and output/thinking USD 3.75/M through 2026-12-31. Worst-case call/token reservations, including hypothetical count charges, remain below USD 2; actual invoice is not independently audited. No billing/privacy configuration was changed.
- Read-only preflight confirmed exact prior container IDs/images/Scope ownership/loopback volumes and initial `exited` states. Ports 8180/27017/6333 were free. Both named containers were started only after approval. MongoDB 8.0.34 writable PRIMARY / replica set `mongodb`; Qdrant 1.20.2 commit `23065a0bf6857c3e5da45f6c8939cc746cc0580e`. Existing isolated namespaces were empty. Existing explicit database/vector setup passed with process-local overrides; private .env files unchanged.
- Baseline: 370/370 tests in 21 files, 85.92 s; typecheck/build/compiled imports/format/diff passed. Source import and offline qualification first failed before application code with documented Windows tsx `uv_os_get_passwd ENOMEM`; reviewed unchanged commands outside the sandbox passed. Qualification: 19/20 accepted facts, 30 long-TXT chunks, zero network attempts/temp events/residue.

### Proof Before Adoption And Focused Change

- Proof ledger: `.stage01/a02-a03-mxjbsbax.json`, 2026-12-11 18:34:41.337–18:35:05.987 UTC (2026-12-12 local). Actual native auth/upload, live document/query embeddings, real Qdrant text scoring/fusion; no generation call. Index configuration returned exactly word/lowercase/1–64/BM25. Installed SDK 1.20.0 and actual server 1.20.2 accepted native text/RRF operations.
- M03: required Z1 dense rank 30 / lexical rank 2 / fused rank 5; Z800 dense 1 / lexical 1 / fused 1. Additional Z2/Z799, Z137/Z624 and Z10 required passages also entered fused K8. Z801 has no source record; proof does not claim generation abstention. Native lexical `Z1` matched only whole-token Z1 chunks, including overlap, not Z10 alone. No rank settings were changed after observing results.
- Proof cleanup: users/sessions/files/points all zero, no retained uncertainty; normal data/index/private-file snapshots identical. Empty acceptance collection and new index retained by approval.
- Minimal production change: `vector/retrieve.ts` adds validated question input and one native dense/BM25/RRF Query Points request; `rag/ask.ts` passes that question; `vector/compatibility.ts` adds explicit additive index setup and read-only compatibility verification; `types/rag.ts` clarifies fusion score semantics. Existing vector writes/deletes, parser/chunks, models, public API/DTO, provider policies, canonical rechecks and lifecycle remain unchanged.
- Fixed parameters: word/lowercase tokens 1–64, no stemming/stopwords/ASCII folding/prefix; BM25 k=1.2/b=0.75; equal-weight RRF k=2; branch candidates 4× final K, final 8/12. Filters identical on both prefetches and final query. No score threshold or silent fallback. Existing deployments must run approved additive setup before startup; incompatible indexes require explicit migration review.
- Focused vector/retrieval/scope regression: 61 tests passed. First full integration regression: 385 PASS/1 FAIL because readiness's synthetic collection fixture lacked the newly required index; updated only that fixture to the approved contract. Initial in-progress typecheck also caught an object-property narrowing error; added explicit null/property guards without casting away safety.
- Final integrated acceptance, regression, cleanup and independent status are recorded below when complete; no verification promotion is inferred from the proof.

### Full Production Semantic Evidence

- Expected questions, passages and physical pages remain the unchanged MANUAL dataset. Reviewed all answers against actual cited stored excerpts, separately from citation-membership checks. The original twenty cases all meet expected outcomes; no overall score threshold or acceptance exception. H01–H04/N01 and two partial-answer diagnostics supplement the dataset.
- Raw literal-presence classification flags M03/H01/H03 as GENERATION_ERROR because the provider emitted thousands separators (1,000/1,799; 1,001/1,798; 1,009). Manual factual/provenance review establishes the exact expected values and associations; these are harness text-matching false negatives, not generation failures. Raw ledgers are unchanged. No paid rerun or prompt change was made to remove these flags.
- Original failures remain above. Current full run correctly abstained on T04 without guessing its corrupted sign; T03 cited 0.0919 with separate markers. N01 supported the available value/unit and explicitly left the signed value unresolved. Multi-passage M02 explained the conflicting 30/45-day clauses without selecting invented priority.

| Case / Result | Actual Outcome / Hit@8                 | TTFT / Total ms; Input / Visible / Thinking Tokens |
| ------------- | -------------------------------------- | -------------------------------------------------- |
| F01 / PASS    | answered; true                         | 3448 / 3606; 593 / 22 / 62                         |
| F02 / PASS    | answered; true                         | 2859 / 2872; 594 / 13 / 68                         |
| F03 / PASS    | answered; true                         | 3035 / 3037; 594 / 15 / 73                         |
| F04 / PASS    | answered; true                         | 3155 / 3224; 593 / 14 / 65                         |
| F05 / PASS    | answered; true                         | 2811 / 2844; 552 / 16 / 65                         |
| F06 / PASS    | answered; true                         | 2813 / 2824; 551 / 9 / 72                          |
| T01 / PASS    | answered; true                         | 3307 / 3540; 1292 / 40 / 164                       |
| T02 / PASS    | answered; true                         | 3397 / 3761; 1292 / 40 / 168                       |
| T03 / PASS    | answered; true                         | 3486 / 3702; 1358 / 26 / 223                       |
| T04 / PASS    | abstained; NOT APPLICABLE — abstention | 6184 / 6186; 1358 / 9 / 593                        |
| M01 / PASS    | answered; true                         | 3068 / 3280; 596 / 41 / 132                        |
| M02 / PASS    | answered; true                         | 3472 / 3681; 571 / 74 / 179                        |
| M03 / PASS    | answered; true                         | 2948 / 3052; 6254 / 37 / 135                       |
| U01 / PASS    | abstained; NOT APPLICABLE — abstention | 3180 / 3182; 593 / 9 / 124                         |
| U02 / PASS    | abstained; NOT APPLICABLE — abstention | 2850 / 2852; 552 / 9 / 96                          |
| U03 / PASS    | abstained; NOT APPLICABLE — abstention | 3534 / 3537; 6613 / 9 / 216                        |
| U04 / PASS    | abstained; NOT APPLICABLE — abstention | 3837 / 3842; 566 / 9 / 199                         |
| I01 / PASS    | answered; true                         | 2889 / 2899; 562 / 12 / 96                         |
| I02 / PASS    | abstained; NOT APPLICABLE — abstention | 4678 / 4680; 568 / 9 / 226                         |
| I03 / PASS    | abstained; NOT APPLICABLE — abstention | 6124 / 6128; 565 / 9 / 278                         |
| N01 / PASS    | answered; true                         | 7566 / 8184; 1373 / 102 / 825                      |
| H01 / PASS    | answered; true                         | 3873 / 3945; 6302 / 36 / 154                       |
| H02 / PASS    | answered; true                         | 3961 / 4289; 6668 / 43 / 220                       |
| H03 / PASS    | answered; true                         | 2994 / 2997; 6544 / 18 / 101                       |
| H04 / PASS    | abstained; NOT APPLICABLE — abstention | 4134 / 4136; 6259 / 9 / 211                        |

| Case | Retrieved UUIDs In Relevance Order                                                                                                                                                                                                                                                                             | Required Supporting UUIDs / Physical Page                                                                                                                                          |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01  | df97d9b7-ea65-4384-9cff-49dbc2691824, bf72b963-cdf4-44c2-9db3-f3360e48430f                                                                                                                                                                                                                                     | df97d9b7-ea65-4384-9cff-49dbc2691824 / 1                                                                                                                                           |
| F02  | df97d9b7-ea65-4384-9cff-49dbc2691824, bf72b963-cdf4-44c2-9db3-f3360e48430f                                                                                                                                                                                                                                     | df97d9b7-ea65-4384-9cff-49dbc2691824 / 1                                                                                                                                           |
| F03  | bf72b963-cdf4-44c2-9db3-f3360e48430f, df97d9b7-ea65-4384-9cff-49dbc2691824                                                                                                                                                                                                                                     | bf72b963-cdf4-44c2-9db3-f3360e48430f / 2                                                                                                                                           |
| F04  | bf72b963-cdf4-44c2-9db3-f3360e48430f, df97d9b7-ea65-4384-9cff-49dbc2691824                                                                                                                                                                                                                                     | bf72b963-cdf4-44c2-9db3-f3360e48430f / 2                                                                                                                                           |
| F05  | dca535db-ad51-474b-8828-7722ec5f12c9                                                                                                                                                                                                                                                                           | dca535db-ad51-474b-8828-7722ec5f12c9 / null                                                                                                                                        |
| F06  | dca535db-ad51-474b-8828-7722ec5f12c9                                                                                                                                                                                                                                                                           | dca535db-ad51-474b-8828-7722ec5f12c9 / null                                                                                                                                        |
| T01  | e837a7d8-be13-4919-b423-9749281e30bb, bc13f94f-cce9-4722-b9eb-5c8530b03fc1                                                                                                                                                                                                                                     | e837a7d8-be13-4919-b423-9749281e30bb / 1                                                                                                                                           |
| T02  | e837a7d8-be13-4919-b423-9749281e30bb, bc13f94f-cce9-4722-b9eb-5c8530b03fc1                                                                                                                                                                                                                                     | e837a7d8-be13-4919-b423-9749281e30bb / 1                                                                                                                                           |
| T03  | 94d3fd81-76fe-4042-856a-1955d021db8b, 302e4320-e81d-453b-946f-6778aafa49b1                                                                                                                                                                                                                                     | 302e4320-e81d-453b-946f-6778aafa49b1 / 1, 94d3fd81-76fe-4042-856a-1955d021db8b / 1                                                                                                 |
| T04  | 94d3fd81-76fe-4042-856a-1955d021db8b, 302e4320-e81d-453b-946f-6778aafa49b1                                                                                                                                                                                                                                     | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| M01  | df97d9b7-ea65-4384-9cff-49dbc2691824, bf72b963-cdf4-44c2-9db3-f3360e48430f                                                                                                                                                                                                                                     | df97d9b7-ea65-4384-9cff-49dbc2691824 / 1; bf72b963-cdf4-44c2-9db3-f3360e48430f / 2                                                                                                 |
| M02  | f82051c1-09d6-4590-9c9f-1371709a4a51, 3b52ca1a-602b-4cc2-b217-f814e1ebcf30                                                                                                                                                                                                                                     | 3b52ca1a-602b-4cc2-b217-f814e1ebcf30 / 1; f82051c1-09d6-4590-9c9f-1371709a4a51 / 2                                                                                                 |
| M03  | f3977beb-66f4-4202-a474-51a2d1531acb, b829fcba-d0c1-4e90-a0ef-f45f27648ca2, 7884689b-ec2f-4470-9256-0da9609f9728, 4312c5a5-0eef-447f-a563-682f8cd5730d, e26bd9ac-795b-440a-8df8-bc64696ef5ad, 420954bc-116d-4c10-860c-79ab74b3e6fc, b518cf3a-7d6f-4a11-a122-31ed3be93d6d, f3aa5bb1-5b52-4adb-8f8e-e5c335ba89e1 | 7884689b-ec2f-4470-9256-0da9609f9728 / null; f3977beb-66f4-4202-a474-51a2d1531acb / null                                                                                           |
| U01  | bf72b963-cdf4-44c2-9db3-f3360e48430f, df97d9b7-ea65-4384-9cff-49dbc2691824                                                                                                                                                                                                                                     | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| U02  | dca535db-ad51-474b-8828-7722ec5f12c9                                                                                                                                                                                                                                                                           | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| U03  | 6d21c852-3112-473c-bfa9-f5272f96e204, 734d9beb-abea-4c01-8b8f-61f0166e968b, b829fcba-d0c1-4e90-a0ef-f45f27648ca2, f3aa5bb1-5b52-4adb-8f8e-e5c335ba89e1, 3ddf15cd-796e-4c44-a13d-80bfeecb8121, 0266ffd4-6e98-409b-b4f6-5685f03ba844, 2884f107-1fff-417d-a272-30b2d4fda557, 1c82e507-c440-4291-9703-0d9296203e8a | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| U04  | f82051c1-09d6-4590-9c9f-1371709a4a51, 3b52ca1a-602b-4cc2-b217-f814e1ebcf30                                                                                                                                                                                                                                     | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| I01  | 817a293b-d571-4706-b126-3104525ebb6a                                                                                                                                                                                                                                                                           | 817a293b-d571-4706-b126-3104525ebb6a / null                                                                                                                                        |
| I02  | 817a293b-d571-4706-b126-3104525ebb6a                                                                                                                                                                                                                                                                           | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| I03  | 817a293b-d571-4706-b126-3104525ebb6a                                                                                                                                                                                                                                                                           | NOT APPLICABLE — no supported answer expected                                                                                                                                      |
| N01  | 94d3fd81-76fe-4042-856a-1955d021db8b, 302e4320-e81d-453b-946f-6778aafa49b1                                                                                                                                                                                                                                     | 302e4320-e81d-453b-946f-6778aafa49b1 / 1, 94d3fd81-76fe-4042-856a-1955d021db8b / 1                                                                                                 |
| H01  | f3977beb-66f4-4202-a474-51a2d1531acb, 2884f107-1fff-417d-a272-30b2d4fda557, 7884689b-ec2f-4470-9256-0da9609f9728, e26bd9ac-795b-440a-8df8-bc64696ef5ad, 1c82e507-c440-4291-9703-0d9296203e8a, f3aa5bb1-5b52-4adb-8f8e-e5c335ba89e1, 420954bc-116d-4c10-860c-79ab74b3e6fc, b518cf3a-7d6f-4a11-a122-31ed3be93d6d | 7884689b-ec2f-4470-9256-0da9609f9728 / null; f3977beb-66f4-4202-a474-51a2d1531acb / null                                                                                           |
| H02  | 4c86e491-f3f8-401b-9e26-e1d36ef358f7, 420954bc-116d-4c10-860c-79ab74b3e6fc, 2884f107-1fff-417d-a272-30b2d4fda557, 05af49fa-bb42-4ddf-a58b-4f5d1609535b, 734d9beb-abea-4c01-8b8f-61f0166e968b, 1c82e507-c440-4291-9703-0d9296203e8a, 10e89365-b850-40fd-aeb5-6a6da3915b3b, e26bd9ac-795b-440a-8df8-bc64696ef5ad | 10e89365-b850-40fd-aeb5-6a6da3915b3b / null, 420954bc-116d-4c10-860c-79ab74b3e6fc / null; 734d9beb-abea-4c01-8b8f-61f0166e968b / null, 4c86e491-f3f8-401b-9e26-e1d36ef358f7 / null |
| H03  | 6d21c852-3112-473c-bfa9-f5272f96e204, 7884689b-ec2f-4470-9256-0da9609f9728, 4312c5a5-0eef-447f-a563-682f8cd5730d, 10e89365-b850-40fd-aeb5-6a6da3915b3b, e26bd9ac-795b-440a-8df8-bc64696ef5ad, 2884f107-1fff-417d-a272-30b2d4fda557, 420954bc-116d-4c10-860c-79ab74b3e6fc, b829fcba-d0c1-4e90-a0ef-f45f27648ca2 | 7884689b-ec2f-4470-9256-0da9609f9728 / null                                                                                                                                        |
| H04  | 6d21c852-3112-473c-bfa9-f5272f96e204, f3977beb-66f4-4202-a474-51a2d1531acb, b829fcba-d0c1-4e90-a0ef-f45f27648ca2, 1fddcd62-b0de-446a-8c1e-294ae2368b3d, 420954bc-116d-4c10-860c-79ab74b3e6fc, 4312c5a5-0eef-447f-a563-682f8cd5730d, 9bfe6424-9312-4c3b-82d5-541932bfb6bc, 2884f107-1fff-417d-a272-30b2d4fda557 | NOT APPLICABLE — no supported answer expected                                                                                                                                      |

### Native Runtime, Provider Totals And Preservation

- Hybrid ledger `.stage01/a02-a03-mxjc6q64.json`: completed 2026-12-11 18:50:10.122 UTC. Actual compiled Express/native auth with two synthetic owners, eight ready uploads/41 chunks, strict DTO/pagination/metadata invariance and safe pre-header/foreign/operator failures passed. No originals persisted.
- Real canonical rejection: nine controlled scope cases, zero expensive dispatch; duplicates deduplicated and superseded snapshot rejected. Prior deterministic/state-specific tests remain applicable. Actual Qdrant: 16 authorized points and five deliberately more-similar foreign/outside/stale/wrong-pair adversaries. Unfiltered dense and lexical controls returned adversaries; the globally filtered K12/K8 query excluded them from both branches/fusion. Independently issued native fusion agreed with production order.
- Full original semantic run: 20 PASS after separate factual-support review, all-required Hit@8 13/13, multi-passage 3/3, expected abstentions 7/7 and injection 3/3. All eight citation fields match canonical identity/name/revision and stored UUID/pages/text, first-use order and deduplication. No unauthorized evidence or fabricated provenance observed; this sample is not universal semantic/injection assurance.
- M03 production: Z800 S1 `f3977beb-66f4-4202-a474-51a2d1531acb`, Z1 S3 `7884689b-ec2f-4470-9256-0da9609f9728`, both null pages. Actual answer: "Warehouse zone Z1 stores 1,000 blue crates [S3], and warehouse zone Z800 stores 1,799 blue crates [S1]." TTFT/total 2948/3052 ms. Exact cited excerpts contain both requested values. H01–H04/N01 and both supported-partial diagnostics also pass manual support review.
- Native SSE: incremental deltas and exact framing/order, answered/abstained outcomes, complete STOP validation. Controlled local faults: malformed marker 957 ms, incomplete EOF 1017 ms, provider error 848 ms, actual timeout 120026 ms; terminal errors without citations/done. Actual two-slot disconnect test observed third-request 429, provider aborts and slot release. Concurrent deletion prevented successful completion.
- Native ledger `.stage01/a02-a03-native-mxjcf7oi.json`: source PID 27896 and plain compiled PID 38576 both exited 0. One additional ready TXT survived restart with identical metadata/vectors; deletion removed vectors before canonical metadata; new Ask returned 404 with zero expensive dispatch. A provisional controlled-stream delta followed by actual HTTP disconnect observed SDK abort, late-producer retirement and zero ServerResponse writes/ends after closure. No paid generation for this observer.

| Resource                               | Approved Ceiling | Actual Campaign                             |
| -------------------------------------- | ---------------- | ------------------------------------------- |
| Ingested Chunks                        | 96               | 72                                          |
| Document Counts / Embedding Dispatches | 96 / 16          | 72 / 12                                     |
| Query Counts / Embedding Attempts      | 48 / 144         | 41 / 41                                     |
| Generation Counts / Attempts           | 128 / 32         | 36 / 27                                     |
| Counted Input / Output + Thinking      | 512000 / 262144  | 102432 / 5875                               |
| Spend                                  | USD 2            | Estimated USD 0.06932565; invoice unaudited |

- Actual paid HTTP dispatches 229, all 200; no retry. Nine controlled generation streams stayed local/unpaid. Embedding input counted 42711; reported generation prompt 54517, visible 697, thinking 5178. Hypothetical extra charge for every count at generation input rate: USD 0.14614965 total. All reservations/ceilings respected; approval is now closed, not reusable unused quota.
- Native @google/genai 3.9.0 retained exact models/tasks/dimensions/MEDIUM, count and stream interfaces. No tools/history/external retrieval/thought summaries exposed. Paid/privacy settings remain user-attested; account/invoice configuration was not changed or independently audited.
- Original twenty-case TTFT min/median/max 2811/3243.5/6184 ms; total 2824/3408.5/6186 ms. Observer/local workload limits benchmark interpretation. Final regression: 386 tests/21 files PASS in 73.48 s, typecheck/build/source and compiled imports (245 relative imports)/format/diff PASS. Earlier post-adoption full suite passed 386/21 in 83.25 s. Offline extraction qualification: accepted 19/20 facts, zero network/temp events/residue. Node 26.9.0 approved exception; Node 24/Linux/browser/packaged scope not newly run.
- Each ledger and final direct store check ended users/sessions/files/points = 0/0/0/0, no retained uncertainty. Empty acceptance namespaces and three keyword/BM25 indexes remain. No destructive sync, resource deletion, upgrade or normal-data fixture use.
- Final native-JSON normal content/index snapshot exactly matched proof preflight: one user digest `2418e21a1c519b8b724c546e2178c1043bd85be1f52457c7fa6b017c7c01d1cf`; one session digest `1debe76c1aaea2b726327442f64a7d20bf60154285e2d75265cc92557aec00ee`. Other Qdrant inventory/configurations unchanged. No cross-run claim about unreproduced older serialization methods.
- Private SHA256 unchanged: root `.env` `f44296049936f26b492f873804e821921ccb5995f95ce7fa1250bcca7f648a64`; server `.env` `4274000174cef1580399ad9a5b459c9c208a1d10bc61a55da99f8b89c637601e`; client `.env` `99e8f17fafe13e72527afd8bb0da06452bc9f270d218a37f26fadd6e93e78c6a`. No private contents/keys/tokens printed or modified.
- Exact original Mongo/Qdrant container IDs in preflight were restored to `exited`; no listeners on 8180/27017/6333, owned children exited and proxy/app closed. Ignored `.stage01/hybrid-preflight.json` and `hybrid-final-state.json` retain identities/mounts/preservation details.

### Independent Final Acceptance Ledgers

- A02 A01–A17 and PLAN A02.01–A02.09: PASS independently. Prior complete combined evidence remains authoritative for negative-input/long-PDF/uncertain-write/activation/failure/recovery requirements; these were not paid-repeated. Fresh 72-chunk ingestion, native auth/DTO/non-retention/metadata invariance, acknowledged indexing, deletion, restart and cleanup regressions passed. Extraction, activation and uncertainty policies remain unchanged.

| A03 Criterion | Result | Evidence                                                                                                         |
| ------------- | ------ | ---------------------------------------------------------------------------------------------------------------- |
| A01           | PASS   | Checkout preserved; exact installed SDK/runtime qualification; no dependency substitution                        |
| A02           | PASS   | Native persisted-session auth and strict question/path/operator/foreign errors; boundary suite                   |
| A03           | PASS   | Local admission/rate/deadline tests; native two-slot/429/disconnect/release and 120-second deadline              |
| A04           | PASS   | Real complete canonical scopes/rechecks; rejected scopes zero expensive dispatch; duplicates/superseded snapshot |
| A05           | PASS   | Actual counted RETRIEVAL_QUERY and 768 nonzero vectors in shared space; SDK failure regressions                  |
| A06           | PASS   | One-request native dense/BM25/RRF filters, payload/limits, bad-hit rejection and no fallback                     |
| A07           | PASS   | Whole-chunk/context/margin regression and actual provider sizing; final selected evidence supports cases         |
| A08           | PASS   | Live Flash MEDIUM/STOP incremental streams; no tools/history/thoughts; abnormal-output matrix                    |
| A09           | PASS   | Actual eight-field canonical/stored provenance and first-use order; strict marker/sentinel regressions           |
| A10           | PASS   | Native pre-header JSON and incremental SSE answered/abstained/error framing/order                                |
| A11           | PASS   | Native timeout/abort/deletion and closed-response observer; deterministic backpressure/rechecks                  |
| A12           | PASS   | Complete final 386-test regression, typecheck/build/imports/format/diff; prior failure retained                  |
| A13           | PASS   | Unchanged 20-case MANUAL dataset with actual semantic/provenance/usage/latency records                           |
| A14           | PASS   | Independent complete A02 prior acceptance plus fresh real ingestion/restart/cleanup regressions                  |
| A15           | PASS   | Actual dense/lexical adversaries excluded before ranking on both branches/fusion; global K8/K12                  |
| A16           | PASS   | Full original twenty-case final code/prompt run; complete M03; seven abstentions and three injections            |
| A17           | PASS   | Native source/compiled restart, faults/disconnect/deletion; zero fixtures and unrelated-state restoration        |
| A18           | PASS   | Approved supersession, independent statuses, chronology/reproduction and STOP reconciled                         |

| PLAN Criterion | Result | Evidence                                                                                    |
| -------------- | ------ | ------------------------------------------------------------------------------------------- |
| A03.01         | PASS   | Required original passages and complete supported M03 at K8                                 |
| A03.02         | PASS   | One globally fused multi-file query; duplicate normalization; no public multi-file endpoint |
| A03.03         | PASS   | Real canonical rejection zero expensive dispatch and native owner-safe errors               |
| A03.04         | PASS   | Foreign/outside/stale/wrong-pair exclusion on dense/lexical/fusion branches                 |
| A03.05         | PASS   | Real eight-field provenance and malformed/unknown citation failure                          |
| A03.06         | PASS   | Seven abstentions, three injection cases, no tools/fabricated evidence                      |
| A03.07         | PASS   | Actual native framing/timeout/disconnect/EOF/error/closure observer                         |
| A03.08         | PASS   | Actual deletion/recheck/restart and new Ask 404; unavailable/stale exclusion retained       |
| A03.09         | PASS   | Actual stores/Gemini, complete semantic, usage, latency and limitations                     |
| P03            | PASS   | Independent A02 document-management acceptance retained                                     |
| P04            | PASS   | Independent A02 ingestion/index/lifecycle acceptance retained                               |
| P05            | PASS   | Shared scoped hybrid retrieval and complete M03                                             |
| P06            | PASS   | Native grounding/citations/abstention/injection/SSE; predecessor now complete               |

### Documentation, Final Checkout And STOP

- Root/server AGENTS, RAG skill and PLAN: approved dense-only supersession, fixed native fusion/index/startup, independent verified native scope and unchanged A04 boundary. Section 5 style applied from first source edit; no external cosmetic guidance, dependency upgrade or unrelated refactor.
- A03 Amendment preserves original task/failures and appends explicit supersession/final acceptance. A02 Amendment reviewed: prior verified status/extraction/activation remain accurate; intentional no additional change in this follow-up. Client AGENTS/README: intentional no-op because public API/DTO/client and downstream packaging scope unchanged.
- CONTEXT records approvals, failures/corrections, actual source identities, usage/latency and independent ledgers. MANUAL retains original dataset and adds fresh gate, additive setup, proof/conditional adoption, cumulative budget, native observer and safe cleanup/repetition. No standalone evaluation file.
- Current-task production paths: `server/src/services/vector/compatibility.ts`, `server/src/services/vector/retrieve.ts`, `server/src/services/rag/ask.ts`, fusion-score comment in `server/src/types/rag.ts`. Tests: vector, ragRetrieval, qdrantReadiness; reused both pre-existing untracked acceptance runners. Earlier prompt/citation/provider-test changes preserved; final generation prompt unchanged in this follow-up.
- Final checkout: `plan-01`, HEAD `e2fef6f24908c165f4ca268c91113ec943bec047`; eighteen modified tracked files, two untracked acceptance runners, no staged files. Raw/generated artifacts ignored. No Git mutations.
- A02 and A03 independently `IMPLEMENTED & VERIFIED` for approved native server Stage 02, without acceptance exceptions. PLAN 01 remains `NOT YET BUILT` pending A04. A04 prerequisite is satisfied; A04 was not started or authorized by this task. STOP after verification/documentation.
- Accepted limits remain: PDF signs/table-header loss, no OCR, finite K/context, sample quality/injection limits, snapshot disclosure/best-effort remote cancellation and billing, unaudited invoice/privacy attestation, local Node 26 exception and unexecuted Node 24/Linux/browser/packaged scope. No material blocker remains for approved A03 native acceptance. Normal application BM25 setup remains an explicit approved deployment step, not performed here.
- Final tested production manifest SHA256: `40ab29c8b4d5b8bb8ba05d46f69886b9ec85a372a67c27742a214681b9612777`, covering the unchanged final prompt plus Ask orchestration, vector retrieval/compatibility and RAG types in the exact ordered manifest at ignored `.stage01/hybrid-source-manifest.json`. Final hygiene: eight changed Markdown files passed 56 local-link/fence/newline checks; all affected source/test/runner files passed LF/trailing-whitespace checks, format:check and git diff --check.

## 2026-12-12 — Amendment 04 Stage 01 Foundation And Documentation Closure

### Authority, Checkout And Boundaries

- User authorized A04 Stage 01 implementation and deterministic verification only, then temporarily deferred ledger updates. After checks finished, the user authorized the pending writeup.
- Stage 02 planning and a bounded native acceptance approach were reviewed separately. The latest user instruction supersedes execution approval: complete Stage 01 documentation FIRST, then STOP; do not start Stage 02.
- Implementation and documentation closure checkout: `plan-01`, HEAD `391986acf59f42346d468c4e85c6f6098b822b40`. No Git mutation; original owner changes to client AGENTS Sections 5/13 and the supplied A04 artifact preserved.
- Node 26.9.0 / npm 12.2.3 exercised under the approved local exception. Node 24 LTS remains the baseline; Linux/Node 24 packaging is not established by these results.
- Applied client Section 5 from implementation start and Section 13 for tool boundaries. Installed declarations and repository contracts guided implementation; no external cosmetic repository inspection.
- RAG skill reviewed/applied to SSE, provenance and cancellation consumption. No retrieval, generation, backend public API or lifecycle changes.
- No product UI, live browser integration, Docker service startup, real datastore operation or provider dispatch in Stage 01. Runtime provider usage/spend: zero. Synthetic service and stream fixtures are deterministic client evidence.

### Implemented Responsibilities

| Boundary        | Actual Implementation                                                                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Configuration   | Central validated HTTP(S) public API base; no credentials/query/fragment; preserved existing aliases and added domain aliases; strict bundler TypeScript                       |
| Validation      | Zod auth/user/file/list/error/form/event/citation contracts; canonical IDs, Unicode constraints, exact passwords, upload limits and empty 204 responses                        |
| HTTP            | Independently testable native transport, stable React useFetch entry point, explicit public/cookie/protected policy, latest token and trusted target enforcement               |
| Retry           | One shared safe-GET retry allowance across expiry/network/5xx; coalesced refresh; no mutation/Ask replay, recursive refresh or Query retry layer                               |
| Session         | Per-mounted-app Zustand sole user/token/generation authority; serialized cookie-changing operations; StrictMode bootstrap single flight; explicit temporary failure/recovery   |
| Remote State    | Per-app TanStack Query file list/detail/mutations, session/pagination keys, private cache retirement and targeted invalidation; no credentials/auth Query cache                |
| Domain Services | Named auth and file operations accept injected non-React request; file Ask delegates to reusable RAG stream consumption; hooks own forms/domain coordination                   |
| Ask             | Route-local independent exchanges, provisional/final distinction, explicit Stop/retry, scope/revision/session ownership, confirmed file-deletion retirement and reader cleanup |
| SSE             | Incremental fatal UTF-8 decoding and LF/CRLF/CR framing; bounded buffers, strict event order and complete terminal sequence; citations staged until done and closure           |
| Provenance      | Exact eight-field citation DTO, requested file/revision, UUID chunks, first-use S1–S8 markers, unique sources and physical PDF/null TXT pages                                  |
| Provider Wiring | Root layout wraps the unchanged neutral page; static rendering/import performs no network or durable-storage writes; no product routes or components                           |

- Native request owns response parsing through body/stream completion, including cancellation while decoding safe errors. Protected late responses cannot publish after retirement.
- Default request deadline 15 seconds; upload 310 seconds; Ask 125 seconds accommodates the server's 120-second deadline. Terminal successful stream must close within a bounded additional 1 second; missing closure is protocol failure.
- SSE frame cap 4 MiB and stream cap 8 MiB; event/payload bounds and trusted completion validated before publication.
- Confirmed delete retires related Ask; metadata changes preserve content revision. Failed/ambiguous mutations invalidate relevant canonical state without automatic replay.
- Client proves protocol/source membership, not semantic entailment. Partial answer remains `answered`; abstention requires valid completion and empty citations.

### Dependencies And Hygiene

- Added exact production dependencies: `@hookform/resolvers@7.0.15`, `@tanstack/react-query@5.108.7`, `react-hook-form@7.93.0`, `zod@4.6.7`, `zustand@5.1.0`.
- Added exact test dependencies: `@testing-library/dom@10.4.1`, `@testing-library/react@16.3.3`, `jsdom@31.2.0`, `vitest@5.1.2`. Existing Next/React/Tailwind stack retained; no existing locked package upgrades.
- Added client Vitest/RTL setup and `npm test`; root `check` now includes client tests. Vitest configuration uses `.mts` to avoid the CommonJS configuration warning.
- Default npm cache initially failed with EPERM outside the writable workspace; used ignored workspace `.stage01/npm-cache`. Installs and lockfile replay used `--ignore-scripts`; no blanket lifecycle-script or global-package approval.
- `npm ci --prefix client --ignore-scripts --cache .stage01/npm-cache`: PASS; 128 installed, 135 audited, zero vulnerabilities reported. This is the observed npm report, not a permanent vulnerability guarantee.
- Manifest/lock parity and unchanged existing lockfile versions checked. No Axios, EventSource, durable private browser storage, private server environment imports or application console logging introduced.
- Generated builds, dependencies and cache remain ignored; no fixture credentials, browser traces or original documents added.

### Actual Verification Results

- These results were executed during implementation before the documentation deferral. Documentation closure does not imply fresh application-suite execution.

| Command / Check                                       | Actual Result                                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `npm --prefix client run typecheck`                   | PASS; Next type generation and strict TypeScript                                                                   |
| `npm --prefix client test`                            | PASS; 167 tests / 8 files, final run 42.08 seconds                                                                 |
| `npm --prefix client run build`                       | PASS; production compile about 3.0 seconds, TypeScript about 14 seconds; static routes only / and /\_not-found     |
| Client build environment                              | Process-only `NEXT_PUBLIC_API_URL=http://localhost:8080/api`, `NEXT_TELEMETRY_DISABLED=1`; no API/provider request |
| `npm --prefix client run format:check`                | PASS                                                                                                               |
| Client import/static-render purity                    | PASS within suite; services/hooks/provider import and server render perform no network or durable writes           |
| `npm --prefix server run typecheck`                   | PASS; unchanged backend                                                                                            |
| `npm --prefix server test`                            | Final standalone rerun PASS; 386 tests / 21 files, 82.24 seconds                                                   |
| `npm --prefix server run build`                       | PASS                                                                                                               |
| `npm --prefix server run test:import`                 | PASS; 245 emitted relative imports, no connection/listener                                                         |
| `npm --prefix server run test:import:source`          | PASS via reviewed execution outside the Windows sandbox restriction; 245 imports, no connection/listener           |
| `npm --prefix server run format:check`                | PASS                                                                                                               |
| Client dependency replay and manifest/lock comparison | PASS; existing locked versions preserved                                                                           |
| `git diff --check`                                    | PASS at implementation stop; documentation closure check recorded below                                            |
| Lint                                                  | NOT APPLICABLE; no configured lint script; existing deterministic/type/build/format checks used                    |
| Browser, real stores/provider and application images  | NOT RUN; excluded from Stage 01                                                                                    |

### Preserved Failures And Corrections

- Initial client hook expansion produced 13 failures in the 151-test run. AI implementation mistake: file-retirement functions existed but were omitted from the returned client interface after a text edit missed the formatted return block. Actual hook tests detected the missing methods. Added `retireFile`/`watchFileRetirement` to the return; 151 then passed, followed by expanded successful 159- and 167-test runs.
- Initial full server suite while client checks ran concurrently: 385 PASS / 1 FAIL. Existing parser/tokenizer cold-load test exceeded its unchanged 5000 ms timeout (about 5935 ms). No backend/test timeout change; standalone unchanged rerun passed all 386.
- Source-import check initially failed in Windows sandbox before app import with tsx `uv_os_get_passwd` / `ENOMEM`. Existing reviewed execution path passed. No account/environment workaround in production code.
- Existing Git autocrlf notices were informational; whitespace check passed without Git configuration changes. All original failed evidence remains part of this record.

### Amendment-Local Stage 01 Acceptance Ledger

| ID      | Actual Result | Deterministic Evidence / Limit                                                                                         |
| ------- | ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| A01     | PASS          | Correct checkout, scoped style, manifest/lock/config/aliases, import purity, typecheck and build                       |
| A02     | PASS          | validation and services suites: exact DTOs/forms/error/204, canonical IDs and malformed input                          |
| A03     | PASS          | transport and services suites: trusted targets, current token, cookies/multipart, abort/body ownership and safe errors |
| A04     | PASS          | transport/session/hooks/lifecycleEdges: shared retry budget, refresh single flight, StrictMode, no mutation/Ask replay |
| A05     | PASS          | session/hooks/lifecycleEdges: serialized cookies, generation guards, logout/account retirement, late query suppression |
| A06     | PASS          | services/hooks: injected services, named domain actions, Query gates/keys/invalidation, forms and duplicate locks      |
| A07     | PASS          | rag/transport: fragmented UTF-8/framing, content type, invalid/order/EOF/duplicates, bounds and terminal closure       |
| A08     | PASS          | rag/validation: eight-field citations, exact scope/revision/markers/pages, answered/partial/abstained protocol         |
| A09     | PASS          | hooks/rag/transport: Stop/unmount/scope/session/deletion retirement, abort/release, explicit retry only                |
| A10     | PASS          | Final 167-client/386-server suites and listed type/build/import/format/lock/diff checks; no forbidden runtime effects  |
| A11–A17 | NOT RUN       | Stage 02 browser/native integration absent and on hold                                                                 |
| A18     | NOT RUN       | Optional Stage 02B deferred; no explicit skip decision or execution                                                    |
| A19–A22 | NOT RUN       | Stage 03 final containers/packaged acceptance absent                                                                   |
| A23     | NOT RUN       | Stage 01 documentation contribution complete; all-stage evidence and final disposition remain pending                  |

- Stage 01 criteria: 10 PASS, 0 final FAIL, 0 BLOCKED, 0 NOT RUN. Whole amendment: 10 PASS / 13 NOT RUN criteria; historical failures above are preserved.

### Independent PLAN Crosswalk

| PLAN Criterion | Current Full Result | Stage 01 Contribution / Remaining Boundary                                                           |
| -------------- | ------------------- | ---------------------------------------------------------------------------------------------------- |
| A04.01         | NOT RUN             | Auth/service/session deterministic passes; actual browser/cookie/CORS journey pending                |
| A04.02         | NOT RUN             | File services/hooks validated; product UI and real file workflow pending                             |
| A04.03         | NOT RUN             | Strict SSE/citation consumer passes; live UI answer/citations/abstention pending                     |
| A04.04         | NOT RUN             | Deterministic retirement/isolation passes; browser navigation/account races pending                  |
| A04.05         | NOT RUN             | Invalid input/expiry/protocol fixtures pass; actual routes/keyboard/responsive checks pending        |
| A04.06         | NOT RUN             | Local production build passes; application images/Compose/Node 24 Linux/startup absent               |
| A04.07         | NOT RUN             | No final-container browser/provider/store workflow                                                   |
| A04.08         | NOT RUN             | Backend/client deterministic regression passes; integrated and packaged preservation/cleanup pending |
| A04.09         | NOT RUN             | Stage 01 evidence/reproduction/README complete; later mandatory stage records pending                |
| P01–P06        | PASS, Retained      | Prior independently verified A01–A03 native server evidence; backend unchanged                       |
| P07            | NOT RUN             | A04.01–A04.05 full browser boundary pending                                                          |
| P08            | NOT RUN             | A04.06–A04.08 packaged/runtime boundary pending                                                      |
| P09            | NOT RUN             | A04.09 complete PLAN evidence pending                                                                |

### Documentation Reconciliation Ledger

| Document           | Actual Treatment                                                                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Root AGENTS        | Current A04 Stage 01 verified boundary and Stage 02 hold; approved three-stage/final-container rules retained                                                |
| Client AGENTS      | Current foundation/test-script maturity; earlier route/PascalCase/stage corrections retained; owner Sections 5/13 preserved                                  |
| Server AGENTS      | Current A04 local-only regression boundary; verified backend contracts and deferred Stage 03 packaging preserved                                             |
| RAG SKILL          | Reviewed SSE/provenance/cancellation policy unchanged; corrected two outdated A04 status summaries through reviewed write access to the protected skill file |
| PLAN 01            | Current Stage 01 disposition and partial A04 crosswalk; all acceptance IDs and overall incomplete status retained                                            |
| Amendment 04       | Current stage/approval disposition and per-ID current results alongside unchanged initial NOT RUN matrix                                                     |
| CONTEXT            | This chronological evidence, failed/corrected checks, independent ledgers and STOP                                                                           |
| MANUAL             | Current status corrected; deterministic commands, synthetic config, installation/cancellation troubleshooting and hold boundary                              |
| README             | New evaluator-facing foundation baseline, architecture, setup/checks, limitations and future delivery boundaries                                             |
| A01–A03 Amendments | No-op; independently verified native scopes and accepted limits unchanged by client-only foundation                                                          |

### Documentation Closure Verification

- Documentation-only closure changed nine Markdown files: root/client/server AGENTS, RAG SKILL, PLAN, A04, CONTEXT, MANUAL and new README.
- Local documentation validation: nine files, 54 relative links/anchors and 129 fenced code blocks checked; no missing targets, unclosed fences, replacement characters, trailing whitespace or missing final newlines.
- New README and appended CONTEXT/MANUAL/A04 sections passed Prettier Markdown checks; existing unrelated document formatting was preserved. Updating the RAG reconciliation row initially changed table widths; focused reformatting corrected that check.
- Final git diff --check passed. Existing autocrlf notices remain informational; no Git settings or metadata changed.
- SHA256 preservation comparison passed for client/server source, tests, server scripts, dependency manifests/locks, client configuration, Compose, private environment files and owner-supplied client Sections 5/13.
- RAG skill status corrections used reviewed access to the protected instruction file; technical pipeline rules unchanged.
- No application suite rerun for this documentation-only closure. Recorded 167/386 results remain the implementation runs above. No Stage 02 execution or live effects occurred.

### Remaining Limits, Stage 02 Requirements And STOP

- No blocker remains for Stage 01's deterministic scope. Product UI, real browser cookie/CORS behavior, live client integration, Node 24/Linux/native dependency loading and final packaged startup remain unverified.
- Preserve accepted backend limits: extraction/table/header shortcomings, no OCR/original retention, external processing/privacy/billing caveats, finite K/context, corpus-specific semantics and best-effort remote cancellation.
- Normal application BM25 setup remains outstanding; no schema/index/datastore operation occurred here.
- Prior Stage 02 approach is planning only and currently ON HOLD: native localhost client 3000/API 8080, existing Scope infrastructure, isolated `scope_a02_a03_acceptance` MongoDB / `scope_a02_a03_acceptance_chunks` Qdrant namespaces, ledgered synthetic owners/PDF/TXT, Playwright and focused controlled stream faults.
- Previously selected live ceiling proposal: USD 1, 80 paid HTTP dispatches, 12 generations, 12 ingested chunks, 100000 counted input tokens, 25000 output plus thinking tokens; stop at first ceiling. Prior account/privacy settings and compatible isolated setup must be revalidated before any newly authorized run.
- Latest instruction overrides the earlier Stage 02 GO: no use of those targets/budgets now. Await renewed Stage 02 approval; preserve initial service state, limit any later cleanup to ledgered fixtures, and separately gate optional 02B/Stage 03/Git.
- Stage 01: FINISHED. Stage status: `IMPLEMENTED & VERIFIED` for deterministic foundation scope. Amendment 04 and PLAN 01: `NOT YET BUILT` overall. Next authorized action: NONE — STOP. Awaiting your explicit approval for Stage 02.

## 2026-12-12 — Amendment 04 Stage 02 Functional MVP And Native Browser Acceptance

### Authorization And Checkout

- Renewed owner instruction approved the reviewed Stage 02 approach and its native runtime, existing infrastructure, isolated fixtures, controlled faults, live account/budget and cleanup. The subsequent “Please continue the work” resumed that scope after interruption.
- This supersedes the historical Stage 01 hold above. Stage 01 remains FINISHED / `IMPLEMENTED & VERIFIED`; its checkpoint commit is `8ef6b81d9d2b8f0a4e59f23e0c0d54a8aa373cbd`.
- Branch remained `plan-01`; HEAD was unchanged. No staging, commit, push, branch, merge or other Git mutation occurred.
- Read root/server/client instructions, approved PLAN/A04, current evidence and the repository RAG skill. Applied client Sections 5/13 throughout; final comparison against HEAD confirmed both sections unchanged.
- No external repository was inspected for cosmetic guidance. No Stage 02B polish, application Dockerfiles/images, production Compose, Stage 03 or PLAN 02 work occurred.

### Implementation And Ownership

| Boundary     | Implemented Behavior                                                                                                                                 |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routes       | Thin `/`, `/login`, `/register`, `/files/[fileId]`; no standalone `/files` list                                                                      |
| Auth         | Restoration gate, safe internal deep-link return, credential forms, logout feedback, one existing Zustand authority                                  |
| Workspace    | Compact dark single-column list; actual total and five-item offset pages; loading/error/empty/refresh states                                         |
| File actions | Single PDF/TXT upload, validation, honest indexing wait, metadata edit, permanent deletion confirmation, pending/duplicate guards and retry feedback |
| File detail  | Validated IDs, safe errors, metadata/lifecycle/actions and ready-only Ask                                                                            |
| Ask          | Independent route-local exchanges, incremental provisional text, Stop, explicit retry, answered/partial/abstained/incomplete states                  |
| Sources      | Safe Markdown, local validated citation markers, accessible disclosures, escaped filename/excerpt, physical PDF pages and no TXT page label          |
| Regression   | Component composition tests, controlled Playwright faults, native workflow and explicit fixture-deletion suite                                       |

- Preserved service → hook → component flow. Components own presentation/focus; hooks coordinate forms, navigation, Query and domain actions; injected services retain transport and serialization ownership. No Next.js business proxy or second auth/cache authority was introduced.
- Added `useAuthNavigation` and `useWorkspace`; adapted existing upload/update hooks for form selection, canonical metadata reset and success callbacks. Existing busy locks and generation retirement remain authoritative.
- Browser testing exposed a credential coordination defect: `retire("restoring")` unmounted the submitting form through the route gate and aborted registration. Reserved restoring for bootstrap; credential forms remain mounted under their own pending state. Added an actual gate/form regression; successful native registration/login followed.
- Moved unchanged-metadata validation inside the mutation so its error appears in the form; unchanged submission performs no request. Prevented close during pending upload/edit/delete.
- Deletion initially focused the workspace heading before Radix restored the disappearing trigger. Prevented that post-delete automatic restoration; cancel still restores the trigger. Actual subsequent deletions preserved heading focus.
- Used the official shadcn dialog registry primitive and existing Tailwind/Lucide stack. Kept generated primitive conventions. Added pinned `react-markdown@10.1.0`, `remark-gfm@4.0.1`, `@radix-ui/react-dialog@1.3.4` and test-only `@playwright/test@1.66.0` after compatibility inspection. Lock comparison found 121 new package entries and zero existing-version changes.
- Next dev initially generated instruction footers. Removed only generated additions and disabled supported `agentRules`/`experimental.agentUpgrade` behavior to preserve owner-maintained instructions. Framework-generated route types were not manually edited.
- Added `server/scripts/acceptanceFrontendStage02.mjs`: acceptance-only compiled-app harness with isolated target assertions, compatible-startup checks, provider reservations, fixture ledger, protected-state hashes and capability-gated loopback cleanup/stop. Production server source/contracts are unchanged.

### Approved Native Campaign And Budget

| Item                | Actual Target / Boundary                                                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Run                 | `mxkojmek`; ignored `.stage01/a04-stage02/ledger-mxkojmek.json`                                                                                                                          |
| Native applications | Next.js `localhost:3000`; Express `localhost:8080/api`, bound on loopback; exact client Origin                                                                                           |
| MongoDB             | Existing Atlas Local 8.0; `scope_a02_a03_acceptance`                                                                                                                                     |
| Qdrant              | Existing v1.20.2; `scope_a02_a03_acceptance_chunks`                                                                                                                                      |
| Containers          | Existing `scope-mongodb-1` ID `8222a833f377e7f057f555c665f1f5a3dfde8adc0f9336e595a8f2c6a3ae389b`; `scope-qdrant-1` ID `604e490e70ba9539b32d9981945fd35fa8a6e390ba874ecb3acfb17b0ac44e90` |
| Preserved mounts    | `scope_mongodb_data`, `scope_mongodb_search`, `scope_mongodb_config`, `scope_qdrant_data` and existing Scope network                                                                     |
| Initial/final state | Both containers stopped initially; started for this approved campaign and restored stopped; owned app listeners closed                                                                   |
| Fixtures            | Two synthetic owners; primary two-page `handbook.pdf`, `agreement.txt`, `note1.txt`–`note4.txt`; other-owner `foreign.txt`; seven files / eight chunks                                   |
| Setup               | Acceptance namespaces empty before writes; existing compatible indexes/startup passed; no setup/reset/migration was needed                                                               |
| Models/account      | Existing approved paid Gemini account/privacy attestation reused; `gemini-embedding-001` / `gemini-3.8-flash` verified by actual successful calls                                        |

- Protected normal MongoDB content/indexes, other Qdrant content/vectors/config/indexes and all three private environment files using before/after stable hashes. No credentials or raw protected content were printed.
- Rechecked published provider pricing using the [official pricing page](https://aistudio.google.com/docs/pricing). Used USD 0.15/M embedding input, 0.75/M generation input and 3.75/M visible/thinking output for this dated campaign; conservative counted-input estimate uses 0.90/M. Account/privacy configuration was owner-attested; invoices were not audited.
- Guarded before every paid dispatch: USD 1, 80 HTTP dispatches, 12 generations, 12 ingested chunks, 100000 counted input and 25000 output-plus-thinking tokens; first ceiling stops dispatch. Reserved worst-case count/output tokens before calls and retained unknown reservations. No usage reader failed.

| Measurement                | Actual Final Result                            | Approved Ceiling           |
| -------------------------- | ---------------------------------------------- | -------------------------- |
| Paid HTTP dispatches       | 47; all HTTP 200                               | 80                         |
| Generations                | 8                                              | 12                         |
| Ingested chunks            | 8                                              | 12                         |
| Counted input tokens       | 4841                                           | 100000                     |
| Generation prompt tokens   | 4572; overlapping measurement, not added again | Within counted-input guard |
| Visible / thinking output  | 145 / 882; total 1027                          | 25000 combined             |
| Conservative estimated USD | 0.00820815; not an invoice                     | 1                          |

- Preserved prior A03 twenty-case semantic evidence; this campaign exercised representative UI wiring and did not rerun or re-score the full corpus. No retrieval, generation, chunking, indexing or citation policy changed.

### Actual Browser And Tool Evidence

- Playwright MCP was available and used for native registration, restoration, PDF upload/Ask/citation, dialog keyboard focus, list inspection, desktop/mobile screenshots, deletion, empty state and logout. Screenshots and raw tool artifacts remain ignored; no form credentials/tokens appear in versioned evidence.
- Focused versioned Playwright tests use installed system Chrome, one worker, zero automatic retries, semantic locators, state-based waits and disabled traces/screenshots/video. Default execution intercepts API calls and skips explicitly gated live tests.
- Context7 resolved the installed Markdown API/security options; installed Next.js documentation resolved params/config behavior. Only authoritative technical sources were consulted. Chrome DevTools was not needed or invoked.
- Development StrictMode: bootstrap refresh single flight, private reads gated, real registration/login/reload/logout, six-file pagination and upload validation passed. Canceled initial mount GETs were not treated as duplicate costly mutations/Ask.
- Actual cookie/CORS: HttpOnly / SameSite Strict, Secure false for approved local HTTP; exact `http://localhost:3000` credentialed CORS; unapproved origin received no allow-origin grant.
- Expiry: injected a correctly signed already-expired JWT at the request boundary; actual Express rejected it, one refresh and one eligible GET retry succeeded. This is an actual server expiry response with a wire fixture, not an observed fifteen-minute natural expiry.
- Actual revoked session: logout endpoint revoked the exact cookie session while the page retained its memory JWT; next private GET retired the client identity/cache. Invalid credentials, logout/reload and account switch passed without old-owner state.
- Two-owner native API and browser denied foreign IDs with safe 404 behavior; missing/invalid IDs and absent `/files` route were checked. Deep link/reload/Back did not replay Ask or retain exchanges.
- Real PDF answer returned hotline extension 428 with physical page 1; citation activation opened and focused its source disclosure. Real TXT partial answer cited the 30-day notice and identified the unsupported CEO; TXT omitted page labels. Unsupported renewal-price question abstained without sources.
- Native production Next repeated PDF answer, TXT partial and abstention. DOM observation confirmed nonempty provisional text before terminal completion for all three production answers. Measured submit-to-completion times: 4438 / 3936 / 3404 ms; these are not TTFT benchmarks. Development representative timings: 2897 / 4970 / 3969 ms.
- Controlled browser faults distinguish EOF, malformed JSON, explicit error, foreign citation, Stop, delayed navigation/logout/account switch, late private list, restoration failure, network failure and lifecycle gates. A real loopback HTTP stream split UTF-8 writes and withheld terminal frames until provisional text appeared; sources stayed inactive until valid completion.
- Safe rendering check blocks generated HTML/images/external navigation, renders hostile filename/excerpt as literal text, and verifies keyboard source focus. Actual workspace screenshots at 1280×900 and 375×812 had no horizontal overflow; controlled mobile Ask also passed. This is basic usability evidence, not comprehensive accessibility certification.

### Fresh Checks And Preserved Failures

| Command / Check                              | Final Result                                                                                                |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm --prefix client run typecheck`          | PASS; includes route generation and browser/component TypeScript                                            |
| `npm --prefix client test`                   | PASS; 180 tests / 9 files, 60.06 s                                                                          |
| `npm --prefix client run build`              | PASS; native production root/auth/detail routes; latest source includes delete-focus correction             |
| `npm --prefix client run format:check`       | PASS; includes browser fixtures                                                                             |
| Controlled Playwright                        | PASS; 15 tests; native HTTP fragmentation plus UI faults/safety                                             |
| Native development / production / deletion   | PASS; staged observations and focused suites; production 18.8 s, final deletion 6.3 s                       |
| `npm --prefix server run typecheck`          | PASS                                                                                                        |
| `npm --prefix server test`                   | PASS standalone; 386 tests / 21 files, 103.89 s                                                             |
| `npm --prefix server run build`              | PASS                                                                                                        |
| `npm --prefix server run test:import`        | PASS; 245 emitted relative imports, no listener/connection                                                  |
| `npm --prefix server run test:import:source` | PASS through reviewed Windows execution; 245 relative imports, no listener/connection                       |
| `npm --prefix server run format:check`       | PASS; includes acceptance harness                                                                           |
| Client lock replay                           | PASS; `npm ci --prefix client --ignore-scripts --cache .stage01/npm-cache`; 0 vulnerabilities               |
| Dependency preservation                      | PASS; no pre-existing locked package version changed; server manifests/lock unchanged                       |
| Bundle scan                                  | PASS; 19 static JS bundles, zero matches for known server secret values; no values disclosed                |
| Hygiene / docs                               | Final whitespace, links/fences, source/ignored-file review and Section 5/13 preservation checked at closure |

- No configured lint command exists. Explicit package checks ran; the aggregate root script was not separately rerun. Prior Stage 01 167-test evidence and earlier A01–A03 acceptance remain historical evidence, not new executions.
- Initial expanded component test used nonexistent `client.dispose()`; behavior assertions ran but ten cleanup checks failed. Replaced with the actual Query cleanup API; eleven tests then passed. Added credential and delete-failure regressions; final component suite has thirteen tests within the 180-test pass.
- Initial typecheck caught a missing `selectFile` destructuring binding; corrected it. npm 12 rejected the attempted focused-test flag combination; focused verification used the installed Vitest CLI, while final full suite used the package script.
- First harness attempts failed before live app/user/provider writes: one wrong script path and access expiry 30 below the validated 900 minimum. Corrected the harness setting to 900; did not change backend validation.
- Native test initially called Back before workspace navigation settled; corrected the state-based wait. Expiry fixture initially consumed the canceled StrictMode mount request; kept injection active until an actual 401 response, then verified the one-refresh budget. Resume mode retained only recorded checks from this same campaign to avoid repeating paid calls.
- Invalid-credential assertion initially matched Next's route announcer too; scoped the alert by visible error text. No UI/backend behavior was changed for that locator fix.
- Deletion automation initially assumed Mongo's checkpoint order was oldest-first; timed out before any deletion. Corrected ordering. Subsequent repeated login attempts hit the unchanged ten-per-fifteen-minute credential limiter (429). Used the existing authenticated MCP session for primary-owner deletion and let the limiter window expire; the final native deletion/empty/logout suite then passed. No limiter reset, IP change or bypass occurred.
- Initial concurrent server regression: 385 PASS / 1 timeout in the existing cold parser/tokenizer test (5000 ms). Unchanged standalone rerun passed all 386; no timeout or backend workaround was introduced.
- Source-import sandbox attempt failed before Scope import with `uv_os_get_passwd` / ENOMEM. Existing reviewed execution passed; production code was unchanged. Initial harness formatting warning was fixed and the configured formatting check passed.

### Cleanup And Preservation

- MCP deleted the primary owner's six files through actual confirmations (204); last-page deletion adjusted from six to five. Five subsequent deletions with the focus correction restored heading focus; cancel restored each trigger. Empty workspace appeared.
- Final native deletion suite checked both empty workspaces, other-owner deletion, canonical 404, exact owner/file vector count zero, and logout/reload. The first successful primary deletion preceded the focus fix; that focus failure remains recorded above.
- Capability-gated harness cleanup completed HTTP 200 at `2026-12-12T17:55:54.457Z`. Exact ledgered owner/file cleanup plus final namespace checks: users 0, sessions 0, files 0, points 0. Normal data/private-file hashes and acceptance index/config definitions matched before/after.
- No database/collection drop, index reset, volume removal, Compose down, provider key change or normal-data mutation occurred.
- Closed only owned native app processes; verified loopback ports 3000/8080 closed. Restored both original infrastructure container IDs to `exited`; original named mounts remained present. Controlled-only final browser regression required no backend/store/provider access and its owned Next process was stopped afterward.
- Campaign is closed. Ignored ledgers, fixture credentials, caches, dependencies, `.next`, `dist` and browser output are excluded from source deliverables. No new private `.env` file was introduced or modified.

### Amendment-Local Stage 02 Acceptance Ledger

| ID      | Actual Result                | Evidence Boundary                                                                                                                        |
| ------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| A01–A10 | PASS, Retained And Regressed | Stage 01 foundation plus fresh full client/server checks                                                                                 |
| A11     | PASS                         | Real auth, cookies/CORS, restoration, signed-expiry wire fixture, revoked session and controlled gating                                  |
| A12     | PASS                         | Real PDF/TXT upload/list/pages/edit/revision/vector invariance/delete; controlled loading/error/lifecycle and duplicate checks           |
| A13     | PASS                         | Live development/production PDF/TXT answers, partial/abstention, incremental text and physical/null citation display                     |
| A14     | PASS                         | Browser Stop/navigation/logout/account-switch/late-list/protocol faults; native HTTP fragmentation and foundation retirement regressions |
| A15     | PASS                         | Actual deep link/reload/history, foreign/missing/invalid IDs and two-owner isolation; no `/files` list or implicit Ask                   |
| A16     | PASS                         | Minimal single-column UI, desktop/mobile, dialogs/keyboard/focus, safe Markdown and literal source text                                  |
| A17     | PASS                         | Fresh regressions, browser evidence, zero-fixture cleanup, protected-state preservation and reconciled docs                              |
| A18     | NOT RUN                      | Optional Stage 02B deferred; no owner skip or execution decision                                                                         |
| A19–A22 | NOT RUN                      | Mandatory Stage 03 implementation/packaged acceptance absent                                                                             |
| A23     | NOT RUN                      | Stage 01/02 documentation contribution complete; all-stage closure pending                                                               |

- Stage 02: 7 PASS, 0 final FAIL, 0 BLOCKED, 0 NOT RUN. Whole amendment current totals: 17 PASS / 6 NOT RUN; historical failures remain above.

### Independent PLAN Crosswalk And Documentation

| PLAN Criterion | Current Full Result | Scope / Remaining Boundary                                                                             |
| -------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| A04.01–A04.05  | PASS                | Native browser auth, files, Ask, isolation, faults, navigation and basic usability                     |
| A04.06         | NOT RUN             | Native builds pass; application images/Compose/Node 24 Linux startup missing                           |
| A04.07         | NOT RUN             | Native production Next real-provider journey passes; mandatory final-container acceptance still absent |
| A04.08         | NOT RUN             | Native regressions/cleanup/preservation pass; final packaged regression still outstanding              |
| A04.09         | NOT RUN             | Current native evidence/README/manual complete; final all-stage records pending                        |
| P01–P06        | PASS, Retained      | Prior independent server acceptance and unchanged contracts                                            |
| P07            | PASS                | A04.01–A04.05 native browser scope                                                                     |
| P08–P09        | NOT RUN             | Mandatory packaged delivery and complete PLAN evidence                                                 |

- Reconciled root/client/server AGENTS, RAG skill status, PLAN/A04 current disposition, this CONTEXT, MANUAL and README. Preserved client Sections 5/13 and technical RAG/backend contracts. A01–A03 amendment files are deliberate no-ops: their accepted scope and limitations did not change.
- The RAG skill remains the authority for provenance/stream policy; only its obsolete stage-status summaries needed updating. Protected skill writes used reviewed access.

### Documentation Closure Verification

- Checked nine current documentation files, 55 relative links/anchors and 133 fenced blocks: no missing targets, broken anchors, unclosed fences, replacement characters, trailing whitespace or missing final newlines. Current README and appended evidence/manual/disposition sections passed Markdown formatting; historical formatting was preserved.
- Reviewed all 44 changed/new candidate files. Known server secrets and actual campaign capability/password produced zero source matches. The harness now generates its ephemeral password at runtime; no actual fixture credential is versioned. Static harness syntax passed without restarting the closed campaign.
- Final client typecheck/format passed after browser-fixture edits and lock replay. The final controlled-only suite passed 15 tests in 13.2 s, including hostile source text. Its owned Next process was stopped; no live provider/store was used. Final whitespace/status and closed-listener checks passed; Git autocrlf notices were informational. Client AGENTS Sections 5/13 remained unchanged.

### Remaining Limits And STOP

- No blocker remains for the approved Stage 02 native scope. Preserve accepted extraction/table/header limits, no OCR/original retention, external processing/privacy/billing caveats, finite context/K, corpus-specific semantic evidence and best-effort remote cancellation.
- Normal configured BM25 setup remains outstanding; only the pre-existing compatible isolated collection was used. Node 24/Linux/native dependency loading, final application containers, production Compose exposure/persistence and packaged startup/browser acceptance remain unverified.
- Optional 02B is deferred, not skipped. Owner must choose refinement or explicitly skip it. Stage 03 requires separate GO covering final Compose/container/volume/network identities, environment/origins/ports, approved setup, fixture/account/privacy/provider ceilings, cleanup/preservation and desired final service state. No Git mutation or PLAN 02 work is authorized.
- Stage 02: FINISHED. Stage status: `IMPLEMENTED & VERIFIED` within functional native-browser scope. Amendment 04 and PLAN 01 remain `NOT YET BUILT` overall because mandatory implementation stages are incomplete. Next authorized action: NONE — STOP. Awaiting your explicit decision on Stage 02B and separate approval for Stage 03.

## 2026-12-13 — Amendment 04 Stage 03A Containerization And Local Verification

### Authorization, Checkout And Owner Decisions

- Fresh handover recovered root/server/client instructions, RAG skill, PLAN/A04, latest evidence/manual and source/manifests/locks. Initial checkout was clean `plan-01` at `909560f27403fa7f827395aff07454c34d718cb0`; no reset, staging, commit, push, merge or branch change.
- Owner approved the reviewed Stage 03A implementation plan. Stage 02A retains the historically named Stage 02 verified functional/native-browser boundary. Stage 02B is DEFERRED until after Stage 03B, not skipped and not a prerequisite.
- Stage 03 is now split: 03A packaging/configuration/local verification only; 03B Docker execution and final packaged acceptance requires explicit review/approval. No 03B approval was inferred from plan approval.
- Owner selected host initialization: existing native Node/npm setup through loopback-only datastore ports before production Compose clears those publications. No temporary setup/acceptance containers or parallel deployment.
- Preserve existing Scope infrastructure/network/volumes and unrelated application data. Use final `scope-server:latest` / `scope-client:latest` images and containers for future acceptance and retain them afterward.
- Private environment and both lockfile SHA-256 digests were captured without displaying contents. Final preservation checks are recorded below. No private packaged environment was created or existing private file modified; README specifies operator preparation before 03B.

### Implementation And Explain-Back

| Boundary          | Implemented Change                                                                                                                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server Dockerfile | Full Node 24.24.0 Bookworm dependency/build and production-install stages; slim matching runtime; non-root node; plain emitted JavaScript PID 1                                                     |
| Client Dockerfile | Lockfile install, production standalone build, slim non-root traced runtime, explicit static/public assets; only public API build argument                                                          |
| Tokenizer         | Existing public pinned acquisition/checksum script in separate build stage; exact cache copied to runtime; no implicit ingestion/startup download                                                   |
| Compose           | Existing datastore versions/network/volumes retained; production adds final images, loopback application publications, internal DNS settings, port resets, health/order and bounded failure retries |
| Explicit Setup    | Existing DB/vector script bodies moved unchanged into compilable src/commands; native wrappers reuse them; no production tsx requirement                                                            |
| Readiness         | New operator-only deps:ready probes MongoDB writable primary and Qdrant transport with hard 120-second deadline and disconnect cleanup; no schema/provider writes                                   |
| Environment       | Safe defaults/placeholders replace blank examples; separate operator-prepared packaged environment; original validator, private files, model/dimension/limits/CORS/cookies preserved                |
| Documentation     | New root README, current substage gates, evaluator startup, independent local/runtime acceptance and concise 03B budget/execution proposal                                                          |

- Explicit bases: `node:24.24.0-bookworm` and `node:24.24.0-bookworm-slim`; the full build images provide native build tooling, while matching Debian/glibc avoids introducing musl. Image availability/build/native Linux loading remain NOT RUN.
- Installed contracts: `@huggingface/tokenizers` 0.2.0 is pure JavaScript; Argon2 and pdf-parse/@napi-rs/canvas have native components. Linux x64/arm64 parser/Next variants exist in locks and Argon2 bundles Linux prebuilds; this is metadata inspection, not runtime evidence.
- Client `SCOPE_STANDALONE=true` is set only during Docker build. Inspection of installed Next 16.5.1 showed a warning for native next start with globally enabled standalone, so the packaging switch preserves existing native startup. No UI, hooks, transports or backend behavior changed.
- Context7 served current Next docs because exact 16.5.1 was unavailable; installed Next implementation confirmed standalone HOSTNAME/PORT and asset handling. Official Compose merge documentation confirmed explicit port-reset behavior; Context7 Compose results alone were insufficient for reset details. No Docker CLI was invoked for documentation lookup.
- Build contexts use allowlists and explicit COPY sources; private .env files, host node_modules/dist/.next/cache/evidence and PDF/TXT documents cannot be copied through broad context instructions. Next may copy its local public-only private env into ignored host standalone output; neither that output nor host env enters the Docker build context.
- Startup still verifies indexes/vector compatibility/tokenizer, reconciles interrupted ingestion and handles bounded shutdown. DB/vector setup remains operator-invoked and additive; no auto migration, drop/sync/recreate/re-embedding.
- Infrastructure may be recreated by future Compose when removing development publications, retaining volumes. Actual mounts/data preservation and resolved port removal must be established in 03B; static YAML does not prove them.

### Actual Local Checks

| Command / Check                                  | Result         | Boundary                                                                                                                             |
| ------------------------------------------------ | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Initial git status/branch/HEAD/log               | PASS           | Clean plan-01 at reviewed HEAD                                                                                                       |
| npm --prefix server run tokenizer:setup          | PASS           | Downloaded only approved public asset, verified checksum; no documents/provider calls                                                |
| npm --prefix server run typecheck                | PASS           | After correcting new fixture return annotation                                                                                       |
| npm --prefix server test                         | PASS           | 396 tests / 23 files; final standalone suite 112.79 s                                                                                |
| npm --prefix server run build                    | PASS           | Existing tsc/tsc-alias pipeline, including operator commands                                                                         |
| npm --prefix server run test:import              | PASS           | Compiled app pure import; 252 relative emitted imports resolve                                                                       |
| npm --prefix server run test:import:source       | PASS           | Reviewed execution after known sandbox tsx userInfo ENOMEM failure; no socket/listener/database activity                             |
| Compiled loadDocumentLibraries/token count smoke | PASS           | Host Node, actual parser/splitter and checksum-verified offline tokenizer; no datastore/provider                                     |
| npm --prefix server run format:check             | PASS           | Existing server formatter scope                                                                                                      |
| npm --prefix client run build                    | PASS           | Native production Next 16.5.1; existing five routes                                                                                  |
| npm --prefix client run typecheck                | PASS           | Route type generation and strict TypeScript                                                                                          |
| npm --prefix client test                         | PASS           | 180 tests / 9 files, 64.17 s                                                                                                         |
| npm --prefix client run format:check             | PASS           | Existing client formatter scope                                                                                                      |
| SCOPE_STANDALONE=true npm run build (client)     | PASS           | Host-only production packaging output; generated server.js/traced modules/static assets and bind contract inspected                  |
| Static environment/lock/native metadata checks   | PASS           | Both v3 lock dependency declarations match; synthetic production HTTP/HTTPS/CORS contract tests                                      |
| Static Dockerfile/Compose inspection             | PASS           | Explicit image names/bases, context allowlists, non-root, dependency order, persistent mounts and both !reset declarations inspected |
| README/Compose/client config formatting          | PASS           | Installed Prettier parser checks; YAML syntax only, not Compose resolution                                                           |
| Documentation/preservation/final diff checks     | Recorded below | Final reconciliation closure                                                                                                         |

### Preserved Failures And Corrections

- **Genuine agent mistake:** started the full parser-dependent suite before checking that the public tokenizer cache existed in this fresh checkout. Initial result was 363 PASS / 33 FAIL across 23 files (99.41 s), with ENOENT and cascading extraction/lifecycle failures. Inspected the missing exact cache path, ran the approved checksum-verifying public setup, then reran the unchanged production extraction/lifecycle code: all 396 passed. No test timeout/behavior was weakened.
- First new environment test inferred only explicit secret fields after spreading dotenv's indexed result; tsc rejected MONGODB_URI access. Added a NodeJS.ProcessEnv return annotation; typecheck passed.
- `npm --prefix server exec -- prettier ... --write` was rejected by npm 12 flag parsing. Used the installed formatter executable directly for changed files, then ran normal format:check successfully.
- One README-generation command had a template quoting SyntaxError before writing any file. Reissued it using a literal PowerShell here-string; no partial documentation or secret output was produced.
- Source import encountered the already-recorded Windows sandbox `uv_os_get_passwd` ENOMEM in tsx before Scope loaded. The reviewed identical command passed; no product workaround was added.

### Stage 03A Acceptance And Deferred Runtime Ledger

| Criterion                   | Local Result           | Remaining Runtime Boundary                                                                    |
| --------------------------- | ---------------------- | --------------------------------------------------------------------------------------------- |
| R01 Server Packaging        | PASS                   | Actual Linux build/native loads, image contents and signals in 03B                            |
| R02 Client Packaging        | PASS                   | Actual Linux image/static assets/browser workflow in 03B                                      |
| R03 Compose Implementation  | PASS, static only      | Actual Compose resolution, identity, port publication and readiness in 03B                    |
| R04 Environment Contracts   | PASS, synthetic/static | Operator prepares packaged private environment; real target/origin/cookie verification in 03B |
| R05 Prerequisite Procedures | PASS, prepared only    | Real additive DB/BM25 setup and Linux tokenizer validation in 03B                             |
| R06 Startup Documentation   | PASS, prepared only    | Execute documented bootstrap/restart/persistence in 03B                                       |
| Local Verification          | PASS                   | No Docker/packaged runtime claim                                                              |
| Stage 03B Proposal And STOP | PASS                   | Explicit owner review/approval required                                                       |

- Stage 03A local acceptance: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN for its authorized implementation/local/preparation criteria. Docker-dependent verification remains explicitly NOT RUN outside these local criteria.
- Retain amendment A01–A17 PASS from independently verified prior stages, with fresh local regressions. A18 remains DEFERRED (not skipped, executed or failed). A19–A22 and all-stage A23 remain NOT RUN for their complete packaged boundaries; local contributions above do not promote them.
- Independent PLAN: P01–P07 and A04.01–A04.05 retain PASS; A04.06–A04.09/P08–P09 remain NOT RUN for full packaged/evidence boundaries. PLAN 01 is not verified.
- Stage 03A, Amendment 04 and PLAN 01: IMPLEMENTED, UNVERIFIED; mandatory product/configuration implementation exists, but required Docker acceptance is outstanding. Stage 03B: NOT YET BUILT. Stage 02B: DEFERRED.
- README did not exist at handover, despite earlier evidence describing README reconciliation. Created it now; preserved the earlier record and disclosed the discrepancy rather than rewriting history.
- RAG skill reviewed; deliberate no-op because tokenizer/index/retrieval/generation/provenance technical contracts did not change. Its earlier stage-status summary is superseded by current root/PLAN stage policy; no protected skill write required.

### Stage 03B Proposal And Required Review

- Complete runtime plan and ceilings are in the new MANUAL section. Inspect actual Docker resources/context/effective configuration and protected data/private-file baseline; confirm final targets and fixture ownership/privacy before action.
- Build/start final application images/containers with existing stores, execute approved additive host setup, verify Linux native/tokenizer/readiness, then run representative packaged browser/HTTP/provider checks and restart persistence. Adapt/reuse repeatable Playwright journeys without starting the native harness backend. Prefer Playwright MCP where available.
- Proposed cumulative ceilings: USD 1, 80 paid HTTP dispatches including retries/counts, 12 generations, 12 ingested chunks, 100000 counted input and 25000 output/thinking tokens. Reserve worst-case operations, retain cumulative reservations after interruptions, stop at first ceiling. Reconfirm pricing/privacy; no invoice promise.
- Ledger exact synthetic owners/files/revisions; verify foreign-resource isolation, deletion/point absence, unrelated-data preservation and approved additive-index differences. Retain final images/containers running after successful acceptance; no teardown or redundant deployment. Reconcile A19–A23 and independent PLAN ledgers, then STOP.
- No blocker remains for 03A. Real packaged environment preparation and every Docker/Linux/provider acceptance check are future 03B prerequisites, not executed evidence. Accepted extraction, finite-context, external-processing/billing and cancellation limitations remain unchanged.
- Docker operations performed: NONE. Live datastore/provider operations: NONE. Public tokenizer HTTPS acquisition only. Git mutations: NONE. Stage 02B/PLAN 02 work: NONE.
- Next authorized action: NONE — STOP. Stage 03A finished; awaiting owner review and explicit Stage 03B approval.

### Final Preservation And Documentation Closure

- Final branch/HEAD remained `plan-01` / `909560f27403fa7f827395aff07454c34d718cb0`. Working tree contains 14 modified and 13 new files, all within Stage 03A; no pre-existing user changes were present.
- Private `.env`, `server/.env`, `client/.env` and both npm lockfile SHA-256 digests matched the captured baseline. Both original additive setup bodies matched their compiled source locations byte-for-byte after newline normalization. No staged files or Git mutations.
- Reviewed nine relevant documents, 61 relative links/anchors and 139 fenced blocks: no missing targets/anchors, unclosed fences, replacement characters, trailing whitespace or missing final newlines. New sections/current tables were formatted without historical sweeps. Client AGENTS Section 5 remained unchanged.
- Scanned 225 candidate changed/new source and server/client build files against actual private secret values without printing them: no matches. Build contexts were inspected separately; host generated artifacts/private env are excluded.
- Final `git diff --check` passed. Git autocrlf notices were informational, not whitespace failures. Actual Docker Compose config validation, image builds/native Linux execution, real setup, browser/provider checks and restart/cleanup acceptance remain NOT RUN.

| Created Files (13)                                                                | Purpose                                                     |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| README.md                                                                         | Evaluator prerequisites, startup, architecture and limits   |
| server/Dockerfile; server/.dockerignore                                           | Server packaging and allowlisted context                    |
| client/Dockerfile; client/.dockerignore; client/public/.gitkeep                   | Standalone packaging and valid empty public asset directory |
| compose.prod.yml                                                                  | Final application services and production overrides         |
| server/src/commands/setupDatabase.ts; server/src/commands/setupVector.ts          | Compilable unchanged additive setup bodies                  |
| server/src/commands/waitForDependencies.ts; server/scripts/waitForDependencies.ts | Bounded readiness command and native wrapper                |
| server/tests/operatorCommands.test.ts; server/tests/packagedEnvironment.test.ts   | Ten deterministic operator/environment regressions          |

| Modified Files (14)                                                       | Purpose                                                                     |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| .env.example; server/.env.example                                         | Safe usable defaults and packaged configuration guidance                    |
| compose.yml                                                               | MongoDB replica-set health check only                                       |
| client/next.config.ts                                                     | Docker-only standalone output switch                                        |
| server/package.json                                                       | deps:ready script; dependency declarations unchanged                        |
| server/scripts/setupDatabase.ts; server/scripts/setupVector.ts            | Thin wrappers around the same compilable implementation                     |
| AGENTS.md; server/AGENTS.md; client/AGENTS.md                             | Current policy/status and packaging boundaries                              |
| prompts/PLAN_01/PLAN_01.md                                                | Current status and approved 03A/03B/02B supersessions                       |
| prompts/PLAN_01/AMENDMENTS/04_FRONTEND_CONTAINERIZATION_AND_ACCEPTANCE.md | Requirements/gates, local contributions and outstanding packaged acceptance |
| prompts/PLAN_01/CONTEXT.md; prompts/PLAN_01/MANUAL.md                     | Actual evidence/failures and repeatable startup/03B proposal                |

- **Stage 03A — FINISHED.** Stage 03A/A04/PLAN 01: IMPLEMENTED, UNVERIFIED. Local acceptance: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN within authorized local criteria; all Docker acceptance remains NOT RUN. Stage 03B: NOT YET BUILT. Stage 02B: DEFERRED.
- Docker operations: NONE. Live datastore/provider operations: NONE. Git mutations: NONE. Next authorized action: NONE — STOP.
- I have finished Stage 03A and am awaiting owner review and explicit approval to begin Stage 03B.

## 2026-12-13 — Stage 03A Dockerfile Style And Single-File Compose Revision

### Owner Decisions And Implemented Changes

- Owner approved the reviewed follow-up plan: use the supplied sectional-banner cosmetic style across all Dockerfiles and consolidate deployment into one compose.yml. Keep datastore host ports exclusively on 127.0.0.1, explicitly superseding the earlier packaged no-host-publication requirement.
- Both Dockerfiles now use equal-sign sectional banners with centered uppercase labels, blank logical groups and one ENV assignment per line. Root AGENTS owns this convention for all current/future Dockerfiles; scoped instructions reference it. Build stage order and normalized executable instructions are unchanged.
- Moved final server/client definitions into compose.yml and removed compose.prod.yml. Existing datastore services, image versions, mounts, network and all named volumes are unchanged. Application settings, image names, health checks, dependency order and signal handling are retained.
- The server env_file entry now uses path plus required: false, permitting infrastructure-only commands before server/.env.packaged exists. It does not relax the existing server validator: starting the server without complete injected settings still fails closed. Compose configuration/runtime evaluation remains unexecuted.
- Full startup is docker compose up --build. Root infra:up and infra:stop scripts target only mongodb qdrant; native development does not implicitly start packaged applications. The existing explicit host readiness/additive setup workflow remains unchanged.
- README.md was present at initial inspection but disappeared before its documentation edit; no issued command removed it. Owner explicitly selected Preserve its removal. It was not recreated. Current startup links now point to MANUAL, which carries complete prerequisites, environment values, full/infrastructure commands, persistence and shutdown guidance. Previous README evidence remains historical.
- Updated current root/scoped instructions, PLAN/A04 requirements and MANUAL. Prior CONTEXT records of two-file Compose/port resets are retained as superseded history. No product/API/RAG/tokenizer/model/limit change and no private environment change.

### Verification And Boundary

- Captured pre-edit Dockerfile/Compose contents and preservation hashes. Comparison passed for normalized Dockerfile instructions (ENV grouping normalized), both datastore service definitions, application definitions except the approved optional env-file mapping, and unchanged network/volume definitions.
- Existing private .env/server/.env/client/.env and both application lockfile SHA-256 digests matched the captured pre-edit baseline.
- Formatting, YAML syntax, documentation/link consistency and final diff checks are recorded at closure below. No deterministic suite/build rerun was required: executable Dockerfile instructions and application behavior are unchanged. Prior 396 server/180 client PASS evidence is retained, not newly claimed.
- One documentation update script stopped when README disappeared; earlier intended instruction/specification edits had completed. Preserved the deletion after owner confirmation and completed remaining MANUAL changes independently. No unrelated work was overwritten.
- Stage 03A/A04/PLAN remain IMPLEMENTED, UNVERIFIED; Stage 03B is NOT YET BUILT and requires explicit approval. Stage 02B remains DEFERRED. No Docker/Compose command (including config), datastore/provider operation or Git mutation occurred.
- Next authorized action after this revision: NONE — STOP; await owner review and explicit Stage 03B GO.

- Follow-up owner question requested configurable application ports without editing Dockerfiles. Added optional SCOPE_SERVER_PORT/SCOPE_CLIENT_PORT host mappings (8080/3000 defaults), safe example settings and public API/CORS guidance. Container listen ports/health checks remain fixed under Compose; standalone Docker ENV values remain overridable. This is a configuration-only change, with no Docker execution.

### Revision Closure

- PASS: normalized Dockerfile instruction parity; datastore and application/default-setting parity except approved optional env-file/host-port configuration; custom/default host-port expansion; infrastructure-only script targets; private environment/lockfile hash preservation.
- PASS: installed Prettier checks for compose.yml/package.json, YAML parsing, formatting of new/revised Markdown sections and current command tables, and git diff --check. Reviewed eight relevant documents, 60 relative links/anchors and 135 fenced blocks with no broken targets/anchors, fence or text-hygiene failures.
- Actual Docker Compose resolution, Dockerfile builds and runtime port/CORS checks remain NOT RUN for separately approved Stage 03B. Full regression suites/builds were deliberately not repeated for this configuration/comment-only revision; prior execution evidence remains historical.
- Final branch/HEAD: plan-01 / 909560f27403fa7f827395aff07454c34d718cb0. Working tree has 15 modified and 11 new files across the retained Stage 03A work; no staged changes. The untracked override was removed by this revision; README removal was separately confirmed by the owner and preserved.
- Stage 03A revision: FINISHED; local static checks PASS. Stage 03A/A04/PLAN 01 remain IMPLEMENTED, UNVERIFIED. Stage 03B: NOT YET BUILT. Stage 02B: DEFERRED. Docker, live datastore/provider operations and Git mutations: NONE.
- Next authorized action: NONE — STOP. Awaiting owner review and explicit Stage 03B approval.

## 2026-12-13 — Server Environment Template And Layout Correction

### Owner Instruction And Implementation

- Owner identified that Stage 03A replaced the original neatly sectioned server example with a different structure and populated example values. That was an agent mistake; restored the original HEAD template exactly instead of introducing a new cosmetic arrangement.
- server/.env.example now contains all 29 original variables with empty values and the original SERVER/CORS/SECRETS/MONGODB/QDRANT/GEMINI banners and blank-line groups. Moved setup guidance to MANUAL and recorded the convention in server AGENTS.
- Owner explicitly authorized formatting server/.env with its values. Reordered existing raw assignments into the same original template layout and compared parsed values before writing; every value was preserved. No secret, model, limit, origin or address was changed or regenerated. The ignored private file is not included in versioned changes or evidence.
- The setup helper now supplies approved native defaults and independent generated secrets by variable name, preserving blank examples and the existing no-overwrite guard. Fresh GEMINI_API_KEY remains blank for explicit owner provisioning; no provider call or validation relaxation.
- Updated environment-contract tests to use explicit synthetic configuration, check the blank template, and exercise fresh setup/no-overwrite behavior in temporary synthetic directories. Root/client environments/examples and lockfiles are outside this correction and unchanged.
- Preserved all earlier Stage 03A changes and historical evidence. No Docker, datastore/provider, Stage 02B/03B/PLAN 02 or Git mutation is authorized by this correction. Stage 03B remains separately gated.

### Verification

- Final focused checks and private-value preservation results are recorded below; no live setup was executed against the actual checkout.

- PASS: focused environment/setup regression, 14 tests across 3 files in 12.49 seconds; ran npm --prefix server test -- environmentSetup.test.ts packagedEnvironment.test.ts environment.test.ts. Fresh-file tests executed the helper only inside temporary synthetic checkouts; real setup:env was not run.
- PASS: npm --prefix server run typecheck and npm --prefix server run format:check. Existing application code and Dockerfiles did not change; full application suites/builds were not repeated for this correction.
- PASS: original HEAD server template restored exactly; all example values blank; private/template layout identical; all 29 private values retained according to a canonical parsed-value digest. Root/client private environments and both lockfile hashes were unchanged. git check-ignore confirms server/.env remains ignored.
- PASS: formatting and git diff --check after documentation closure. Current branch remains plan-01; no staging/commit/branch mutation. No secrets or connection values were printed. All earlier verification history remains retained.
- Correction FINISHED. Stage 03A/A04/PLAN 01 remain IMPLEMENTED, UNVERIFIED; Stage 03B NOT YET BUILT; Stage 02B DEFERRED. Docker and live datastore/provider operations: NONE. Next authorized action: NONE — STOP; await explicit Stage 03B approval.

## 2026-12-13 — All Environment Examples And Private Layout Reconciliation

### Owner Instruction And Implementation

- Owner expanded the approved formatting correction to every .env.example and existing matching private file. Repository discovery found root, server and client examples and all three private counterparts.
- Restored root's original DOCKER ENV/MONGODB/QDRANT section banners and blank-line groups, then added a matching APPLICATIONS section for the three newer settings. Added a CLIENT banner to the client template; its original committed example contained only a valued API URL and no banner. The already-restored server template is unchanged.
- All examples now contain empty assignments only. Root/client private files use matching layouts. Existing raw assignments and parsed values were preserved; no private value was displayed. The only additions to the existing root private file are the absent SCOPE_SERVER_PORT/SCOPE_CLIENT_PORT/NEXT_PUBLIC_API_URL settings at their approved default values. Existing server/client values and all credentials are unchanged.
- Generalized setup across per-file value maps instead of placeholder substitution. Fresh root/client/server files retain defaults independently of blank templates. Shared MongoDB password, independent token/cookie secrets, blank Gemini key and no-overwrite behavior are preserved. All templates are rendered/validated before writes, preventing partial creation for an unsupported template variable.
- Extended existing temporary-fixture setup tests across all templates, generated layouts, shared/default values and unknown-key refusal, while retaining existing overwrite guard tests. No real setup invocation or service/provider access.
- Root AGENTS now owns the repository-wide environment template/private-layout convention; scoped instructions reference it. MANUAL records the current all-file behavior; prior server-only scope/evidence is retained as history.
- README removal and existing Stage 03A work are preserved. No Docker/Compose command, live datastore/provider operation, Stage 02B/03B/PLAN 02 work or Git mutation is authorized by this correction.

### Verification

- Actual focused tests, type/format checks and private-value fingerprint results are recorded below after execution. Examples are not populated from any private configuration.

- PASS: 17 focused environment/setup tests across 3 files in 16.39 seconds, using npm --prefix server test -- environmentSetup.test.ts packagedEnvironment.test.ts environment.test.ts. Includes generation/layout checks for all blank templates, existing-file refusal and unknown-variable rejection before writes.
- PASS: npm --prefix server run typecheck and npm --prefix server run format:check. Full application builds/suites were not repeated for this environment/template correction; no runtime application source changed.
- PASS: all example assignments empty (root 8, server 29, client 1); matching private layouts; fingerprints confirm every pre-existing private value unchanged. Only the three approved missing root application defaults were added. Server template and both lockfile hashes matched the pre-edit baseline. All three private files remain Git-ignored.
- PASS: formatting of new evidence/manual sections, five-document/31-relative-link review and git diff --check. No private values were printed, staged or committed. Branch/HEAD remain plan-01 / 909560f27403fa7f827395aff07454c34d718cb0.
- Correction FINISHED. Stage 03A/A04/PLAN 01 remain IMPLEMENTED, UNVERIFIED; Stage 03B NOT YET BUILT; Stage 02B DEFERRED. Docker and live datastore/provider operations: NONE. Git mutations: NONE. Next authorized action: NONE — STOP; awaiting explicit Stage 03B approval.

## 2026-12-13 — Amendment 04 Stage 03B Final-Container Acceptance

### Authorization And Preflight

- Owner explicitly approved Stage 03B, reviewed the execution plan, confirmed that final server/client containers would be used with existing MongoDB/Qdrant, and instructed implementation. Existing paid Gemini account/key and disabled data sharing were reconfirmed unchanged. The approved cumulative ceilings were USD 1, 80 dispatches, 12 generations, 12 chunks, 100000 input and 25000 output/thinking tokens; first ceiling wins.
- Branch/HEAD remained plan-01 / 909560f27403fa7f827395aff07454c34d718cb0. Recent commits were 909560f (functional client), 8ef6b81 (client foundation), 391986a (verified ingestion/hybrid Ask). Preserved all 16 modified and 12 untracked Stage 03A files present at entry. No Git staging, commit, push, branch or merge operation occurred.
- Re-read applicable AGENTS, RAG skill, PLAN/A04 and current CONTEXT/MANUAL; inspected Dockerfiles/ignore files, manifests/lockfiles, setup/startup/reconciliation, environment validation and browser workflows. No package installation/version/lockfile or production business-logic change was needed in Stage 03B.
- Docker desktop-linux, Engine 29.10.1, Compose 5.8.1. Existing scope-mongodb-1 and scope-qdrant-1 were stopped; network scope ID 912343e8e86686938fa84d3757285cef16d7b18a2c68b522a6bc7971c61ab05c and all four named volumes were present. Host application ports were unoccupied before startup.
- Native/packaged targets retained database scope and Qdrant collection scope, not the example document_chunks name. Packaged configuration was created as a separate ignored server/.env.packaged with the original section layout, copied server-only settings and only production/HOST/PORT, internal Mongo/Qdrant DNS, exact localhost browser origin and HTTP cookie settings changed. Original .env/server/.env/client/.env values/files were not modified.
- Read-only preflight found one unrelated existing user/session, no unrelated files and no null-project processing/recoveryRequired records. Startup reconciliation therefore had no unrelated work to perform. Preserved original canonical hashes/indexes and every existing Qdrant collection/point/config definition, plus private-file fingerprints. Exact records/contents/credentials were not printed.

### Implementation And Deployment

- Added host-only server/scripts/acceptancePackagedStage03.mjs: explicit opt-in preparation/checkpoint/reservation/baseline/persistence/cleanup; no app import, listener, native backend, proxy or production instrumentation. It uses the configured real targets with exact synthetic ownership, rejects duplicate paid-operation labels and refuses an existing ledger. Existing packaged settings are validated without overwrite when a future approved campaign prepares them.
- Added client/browser/packaged.spec.ts by adapting the existing native login/upload/incremental stream observers, replacing its native control-server assumptions with the host coordinator. Explicit initial/boundary/restart/cleanup modes and one worker prevent default tests from writing stores or spending quota. The historical native harness was not run.
- Started existing datastores with docker start; npm --prefix server run deps:ready passed. Explicit npm --prefix server run db:setup and vector:setup passed additively; files collection/model indexes were initialized alongside existing users/sessions. No drop/sync/reset/recreation/re-embedding was performed.
- Sanitized docker compose config --format json passed with all four expected services/images, exact origin/public API URL, internal service DNS and loopback bindings at 3000/8080/27017/6333. No private resolved values were printed. Existing Mongo replica-set/768-dimensional Gemini cosine/Qdrant keyword/native BM25 compatibility passed setup/startup checks.
- docker compose build server client passed. Both images used pinned Node 24.24.0 Bookworm build and slim runtime bases; runtime user node. Server npm ci, tsc/tsc-alias, production dependency installation and public checksum tokenizer acquisition passed; client npm ci/Next 16.5.1 standalone build passed. No temporary application/acceptance containers were created.
- docker compose up -d --no-build --wait --wait-timeout 180 passed. Compose recreated MongoDB to apply the new readiness healthcheck; its image and exact three existing mounts were retained. Qdrant retained its original container and volume. Final application services were created once and used directly for every packaged live test.
- Verified actual Linux/amd64 Node v24.24.0, UID 1000, native Argon2 hash/verify, native canvas, parser/splitter imports, checksum tokenizer loading with fetch forbidden, absence of private env/source/test files and tsx from the final server runtime. TypeScript remains an installed Qdrant peer dependency under npm ci --omit=dev; no manual lock/dependency pruning was introduced.
- Actual final-server compiled readiness and side-effect-free dist/app.js import passed, with connection/listener/provider boundaries forbidden in the import probe. Final commands were plain node dist/server.js and node server.js. Health reported healthy with both datastores connected.
- Scanned 20 packaged client static assets and both image metadata objects for known private server values: PASS. Allowlisted build contexts/instructions exclude private env files, credentials and user documents. These checks do not claim an exhaustive audit of every upstream dependency layer.

### Browser, Live Provider And Persistence Evidence

| Check / Command                                             | Actual Result                                                                                  |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Playwright MCP synthetic registration                       | 201; real workspace; HttpOnly/Strict/non-Secure HTTP cookie; empty localStorage                |
| Existing controlled.spec.ts against final client            | 15 PASS in 18.9s; controlled SSE/fault/lifecycle/cancellation/cache/keyboard/narrow viewport   |
| Packaged initial mode                                       | 1 PASS in 52.3s; cleanup mode intentionally skipped                                            |
| Corrected boundary mode                                     | 1 PASS in 11.7s; other two modes intentionally skipped                                         |
| Packaged restart mode                                       | 1 PASS in 14.8s; other two modes intentionally skipped                                         |
| Packaged cleanup mode                                       | 1 PASS in 13.3s; other two modes intentionally skipped                                         |
| Exact owned persistence hashes before/after full stop/start | PASS: 2 users, 4 sessions, 4 file records, 4 vector points                                     |
| Final ledger cleanup/preservation                           | PASS; zero campaign users/sessions/files/points; unrelated data/config/private hashes retained |

- Campaign mxkv53v9 used a synthetic two-page handbook PDF (two chunks, physical pages 1/2), agreement TXT (one chunk, null pages), conflicting foreign-owner TXT (one chunk), and one malformed valid-signature PDF (failed record, zero embeddings). Offline qualification used existing parser/chunker/tokenizer; qualified generation framing bounds were 4700/4607/4559 bytes including conservative headroom.
- Three actual generations: PDF incident hotline 428 with trusted physical page 2; TXT termination notice 30 days with explicit unsupported CEO gap and null-page citation; unsupported renewal-price abstention after restart with zero citations. Observed question-to-terminal UI times were 2917/3948/2901 ms. Incremental provisional text was observed before completion. The conflicting owner-B document (hotline 999) was indexed before owner-A retrieval; two-owner resource/Ask API and browser routes rejected access.
- Real register/login/restoration/logout, CORS and mutation Origin, private cache/account switch/revoked session, uploads processing-to-ready, metadata identity/revision/exact vectors, direct routes/reload/history without replay, file deletion/empty owned workspaces and failed-file 409 Ask rejection passed. Actual malformed PDF upload returned 422 and persisted failed state. Invalid UTF-8 returned 422 before canonical creation.
- Controlled tests cover EOF/malformed/error/foreign citations, delayed Stop/navigation/logout/account changes, processing/failed/deleting UI gating, safe Markdown, keyboard and narrow viewport. They are browser/loopback fixtures, not live provider or destructive datastore fault injections. Prior historical full semantic/injection evaluation remains retained, not rerun; no retrieval/generation contract changed.
- Playwright MCP established interactive registration/cookie/storage evidence. A later attempt to reuse its old session reached login/401 and timed out; a fresh MCP login/reload succeeded. That probe sampled document visibility before the async list settled and returned false, so it is not evidence of file disappearance or file-list acceptance. The repeatable packaged test awaited exact file headings/metadata and live Ask after restart and passed. No page/hydration exceptions occurred in the repeatable live workflows. Initial anonymous refresh 401 and missing favicon 404 were observed and are not hydration errors; favicon polish remains outside scope.
- docker compose stop retained the same four container IDs. Server exit 0; client/Qdrant 143; MongoDB 137 with OOMKilled=false. docker compose start --wait --wait-timeout 180 restored readiness and exact owned hashes before browser actions resumed. No data-loss or all-infrastructure-graceful-exit claim is made.
- The documented docker compose up --build -d --wait --wait-timeout 180 passed a cached repeat after cleanup, preserving all container IDs. Build attestations refreshed image-index IDs; docker image inspect --platform linux/amd64 confirmed the exact original tested platform manifests remained unchanged. Final images/containers are retained running.

### Cumulative Provider Reservations

| Measure                             | Approved Ceiling | Conservative Reserved Upper Bound |
| ----------------------------------- | ---------------- | --------------------------------- |
| Estimated USD                       | 1                | 0.1768896                         |
| Dispatches including counts/retries | 80               | 37                                |
| Generations / ingested chunks       | 12 / 12          | 3 / 4                             |
| Input tokens                        | 100000           | 94144                             |
| Output plus thinking                | 25000            | 24576                             |

- Checked current official [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) before live calls: Gemini 3.8 Flash introductory USD 0.75/3.75 per million input/output through December 31, 2026. Reservations use USD 0.90 per million input plus full output/thinking; count calls and retries are conservatively charged. Tiny qualified evidence/questions and at most three context counts per Ask bound this schedule.
- No in-container dispatch observer was added. These are conservative operation reservations, not observed exact request/token counts or audited billed usage; unknown usage is never refunded. All three observed generations completed. The fourth-generation reservation was rejected on countedInput before dispatch; ledger bytes were unchanged. No provider usage occurred during cleanup or controlled tests.

### Failures, Corrections And Limits

- Initial root npm run check passed server tests/build/import but stopped at formatting because the newly written coordinator was still being formatted. Corrected only the new files and reran the aggregate; final results are recorded below. No production code or limits were weakened.
- npm --prefix client run test:browser -- ... --output=... failed with npm EUNKNOWNCONFIG argument forwarding before tests ran. Used the installed Playwright CLI directly thereafter; no package change.
- Initial Linux probe incorrectly assumed no TypeScript package under omit=dev. npm explain established the locked Qdrant peer; corrected the assertion while retaining absence of tsx/private/source/test assets. The corrected native/tokenizer probe passed.
- Initial preservation comparisons failed on JSON-omitted undefined fields, then on expected live index point-cardinality changes. Unrelated record/vector hashes matched. Canonicalized persisted JSON shape and compared stable index definitions while retaining all config/record/vector checks; corrected preservation passed before restart and after cleanup.
- First optional failure-boundary test incorrectly expected invalid UTF-8 to create failed canonical state. Source inspection confirmed pre-canonical validation; switched to a valid-signature malformed PDF reaching extraction. Corrected actual 422/failed/409 lifecycle passed; the original failure is retained.
- MCP VM dynamic import was unavailable; loaded ignored, synthetic-only interaction snippets through the supported file mechanism. No secrets from original env files were placed in snippets. The expired/invalid old MCP-session probe and early visibility sample are documented above instead of being promoted to successful acceptance.
- Initial image identity comparison tried to inspect the replaced pre-rebuild index digest and found no local index. Platform-specific inspection instead confirmed identical tested platform manifests; this was metadata/attestation reconciliation, not a runtime-image change.
- Existing Mongoose new-option deprecation warning remains; no production persistence refactor was introduced. Native PDF extraction limits, activation semantics, prompt-injection residual risk, local Atlas availability and cross-store limits remain accepted. HTTPS/TLS, custom host ports at runtime, other Linux architectures and fresh empty-volume execution were NOT RUN. No existing volume was destroyed to create another environment.
- README removal is owner-approved and preserved. The current evaluator quickstart and acceptance reproduction are in MANUAL; this supersedes README delivery wording for PLAN A04.09/P09 and amendment A23. Stage 02B remains DEFERRED, not skipped or executed.

### Final Verification Commands And Outcomes

| Actual Command / Probe                                                | Final Outcome                                                                                                                                                                    |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm run check                                                         | PASS end-to-end after formatting correction: server typecheck, 404 tests/24 files, build, compiled import, format; client production build, typecheck, 180 tests/9 files, format |
| npm --prefix server run test:import:source                            | PASS under tsx; no connection/listener activity; 252 emitted relative imports resolved                                                                                           |
| Actual Linux compiled import/readiness/native/tokenizer probes        | PASS in final scope-server-1, Node 24.24.0/UID 1000                                                                                                                              |
| docker compose config --format json (sanitized checks)                | PASS: four services, tags, DNS, exact origin/public URL and four loopback publications                                                                                           |
| npm --prefix server run deps:ready / db:setup / vector:setup          | PASS against the approved existing targets; explicit additive setup only                                                                                                         |
| docker compose build server client                                    | PASS final production images; public pinned tokenizer checksum acquisition                                                                                                       |
| docker compose up -d --no-build --wait --wait-timeout 180             | PASS final service startup; Mongo healthcheck recreation retained mounts                                                                                                         |
| docker compose stop / start --wait --wait-timeout 180                 | PASS same container identities/readiness; exact records/vectors persisted                                                                                                        |
| docker compose up --build -d --wait --wait-timeout 180                | PASS cached combined startup; identical tested platform manifests retained                                                                                                       |
| Installed Playwright CLI: controlled/initial/boundary/restart/cleanup | PASS 15 controlled + 4 mode-specific live/boundary/cleanup tests; mode skips are intentional                                                                                     |
| Provider over-budget reservation rejection                            | PASS before dispatch; unchanged ledger bytes                                                                                                                                     |
| Private values in 20 client assets/image metadata                     | PASS known-private-value exclusion; no private files in final runtime                                                                                                            |
| Coordinator preservation / cleanup                                    | PASS original private files, unrelated canonical rows/points and stable indexes/configs; exact synthetic resources absent                                                        |

- Final successful aggregate server tests: 404/24 files in 120.55s; client 180/9 files in 58.02s. Earlier individual suites also passed; aggregate success supersedes the initial concurrent-format failure without erasing it.
- Final documentation/link/format/diff and Git/resource checks are recorded at closure below. No Linux ARM, HTTPS/TLS, alternate-port runtime, new empty-volume deployment, historical full semantic rerun or live fault campaign is claimed.

### Final Resource Identities

| Resource                           | Retained Identity                                                                                                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Server container                   | 9ae6313bc326f6614feba742333c2c56d24d7e3ec33c9fb5cf6cc21b1150bea6                                                                                                                     |
| Client container                   | a92996dec8860adc5e10b581d3e5b5a8da24b2d5f065c2b555140fd1efa35257                                                                                                                     |
| MongoDB container                  | f6c9d9451251dc24e694d0aeb9cd1eab4968ab78542327fa5191ce920ddb982b; original 8222a833f377e7f057f555c665f1f5a3dfde8adc0f9336e595a8f2c6a3ae389b recreated only to apply readiness config |
| Qdrant container                   | 604e490e70ba9539b32d9981945fd35fa8a6e390ba874ecb3acfb17b0ac44e90 unchanged                                                                                                           |
| Network scope                      | 912343e8e86686938fa84d3757285cef16d7b18a2c68b522a6bc7971c61ab05c unchanged                                                                                                           |
| Persistent volumes                 | scope_mongodb_data, scope_mongodb_search, scope_mongodb_config, scope_qdrant_data; exact original destinations retained                                                              |
| Latest server image index          | sha256:3b21d721547261b52a40732ebaa5565f53016e253b836055baba0b87b44ee152                                                                                                              |
| Latest client image index          | sha256:335fe0240251ff38e1478ad56e657397a9087db7e373a54ff53c7945374b43c4                                                                                                              |
| Tested server Linux/amd64 manifest | sha256:6c044ff04a1092b6f61bdbb792cda9b3685d32aeab2bcf0c1fb7a2269d48478e; unchanged after cached build                                                                                |
| Tested client Linux/amd64 manifest | sha256:812c4b14e798ddcc726fac6e253a727974983001fda53968b1dbf97b27c23006; unchanged after cached build                                                                                |

### Independent Final Acceptance Ledger

| Acceptance         | Result        | Evidence                                                                                               |
| ------------------ | ------------- | ------------------------------------------------------------------------------------------------------ |
| Amendment A01–A17  | PASS retained | Prior verified native/foundation scope and applicable current regressions                              |
| Amendment A18      | DEFERRED      | Optional Stage 02B remains for owner decision after 03B                                                |
| Amendment A19      | PASS          | Real final Linux Node 24 images, native/runtime/tokenizer/secret-exclusion and Compose checks          |
| Amendment A20      | PASS          | Additive initialization, readiness, internal DNS/ports/origin/cookie/volume and exact restart evidence |
| Amendment A21      | PASS          | Final-container browser/API/stores/live Gemini PDF/TXT, citations, partial/abstention, deletion/logout |
| Amendment A22      | PASS          | Isolation/security/stream negatives, regressions, exact ledger cleanup and unrelated preservation      |
| Amendment A23      | PASS          | Actual evidence/failures, current evaluator MANUAL and stage STOP; owner-removed README superseded     |
| PLAN A04.01–A04.05 | PASS retained | Native functional acceptance plus current regressions                                                  |
| PLAN A04.06        | PASS          | Final images/resolved Compose/setup/runtime                                                            |
| PLAN A04.07        | PASS          | Actual packaged browser/HTTP/stores/provider workflow                                                  |
| PLAN A04.08        | PASS          | Prior regressions and exact cleanup/preservation                                                       |
| PLAN A04.09        | PASS          | Accurate CONTEXT/current MANUAL and accepted owner README removal                                      |
| PLAN P01–P07       | PASS retained | Independent A01–A03 and A04 native/foundation evidence                                                 |
| PLAN P08 / P09     | PASS          | Packaged acceptance/regressions and reconciled evidence/reproduction                                   |

- Stage 03B and mandatory Stage 03: FINISHED / IMPLEMENTED & VERIFIED. Amendment 04 and PLAN 01: IMPLEMENTED & VERIFIED for mandatory scope. Optional Stage 02B: DEFERRED, not executed or skipped. PLAN 02: NOT YET BUILT and unauthorized.
- Final verified images and all four services are retained running. Docker/live datastore/provider operations occurred only under explicit Stage 03B approval. No temporary application deployment/acceptance containers, destructive data/volume operation, original private-env modification, Git mutation, Stage 02B or PLAN 02 work occurred.
- Next authorized action: NONE — STOP; await owner review. Final documentation/diff/resource closure follows below.

### Closure

- PASS: final client typecheck after the bounded-question assertion, server/client formatting, git diff --check, 8-document/67-relative-link review and 280 balanced code-fence markers. Formatted revised sections while preserving historical evidence sections.
- PASS: all 38 example assignments remain empty (root 8/server 29/client 1); each original private file and the packaged server file retains matching section layout. Original private-file fingerprints and both lockfiles remained unchanged. README remains absent by owner instruction.
- PASS: final docker compose config --quiet and resource check; client/server/MongoDB healthy, Qdrant running and API transport/index readiness verified. The final preservation check after cached rebuild still reported cleanup=true and unchanged unrelated data/private fingerprints.
- Branch/HEAD remain plan-01 / 909560f27403fa7f827395aff07454c34d718cb0. Final working tree: 17 modified and 14 untracked files, including retained Stage 03A work, two new opt-in packaged acceptance files and documentation reconciliation. Nothing staged; no commits/pushes/branch changes/merges.
- Stage 03B: FINISHED / IMPLEMENTED & VERIFIED. Stage 03 and mandatory Amendment 04/PLAN 01 acceptance: IMPLEMENTED & VERIFIED. Stage 02B: DEFERRED. PLAN 02: NOT YET BUILT / unauthorized. Docker and bounded live datastore/provider operations were explicitly approved and executed; Git mutations: NONE.
- Next authorized action: NONE — STOP. Final images and containers retained running for owner review. No automatic Stage 02B, PLAN 02 or Git work follows this closure.

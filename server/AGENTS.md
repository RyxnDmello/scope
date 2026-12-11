# Scope — Server Engineering Standards

- Scoped engineering instructions for `server/**`.
- Inherit [Root AGENTS](../AGENTS.md); these instructions specialize its contracts.
- Own canonical application state, authentication, file lifecycle and the authorized RAG integration boundary.
- Current state: Amendment 01 foundation/auth is `IMPLEMENTED & VERIFIED` under approved server-only Stage 02 acceptance; client runtime checks are excluded. PLAN 01 remains incomplete.
- Local commands: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:import`, `npm run format:check`. See PLAN 01 MANUAL for configuration and runtime limitations.

---

## 0. Document Role & Instruction Hierarchy

### Authority

| Task           | Required Reading Order                                                                        |
| -------------- | --------------------------------------------------------------------------------------------- |
| Server         | Root AGENTS → Server AGENTS                                                                   |
| Server + RAG   | Root AGENTS → Server AGENTS → [RAG Skill](../.agents/skills/rag/SKILL.md)                     |
| Cross-Boundary | Root AGENTS → Server AGENTS → [Client AGENTS](../client/AGENTS.md) → RAG Skill, if applicable |

- Read the approved [PLAN 01](../prompts/PLAN_01/PLAN_01.md) and current AMENDMENT before implementation.
- Inspect targeted source, tests, configuration and available CONTEXT/MANUAL evidence.
- Follow the root source-of-truth order; distinguish existing behavior from authorized changes.
- Keep detailed pipeline mechanics in the RAG skill, not in competing server specifications.
- Resolve routine discoverable details independently; raise only material conflicts or blocked requirements.

---

## 1. Purpose & Engineering Objectives

### Server Objective

| Capability      | Server Responsibility                                                  |
| --------------- | ---------------------------------------------------------------------- |
| Authentication  | Registration, login, session restoration, refresh and logout           |
| Canonical State | MongoDB-backed users, sessions, files and later projects               |
| File Management | Private upload, metadata, download and permanent deletion              |
| Ingestion       | PDF/TXT validation, extraction, chunking, embedding and indexing       |
| File Ask        | Exact owned, ready file scope; grounded SSE and trusted citations      |
| Project Ask     | Future owned project membership resolution; reuse the same RAG service |
| Replacement     | Future staged revision activation and stale-index cleanup              |

### Engineering Priorities

- Correctness, privacy and lifecycle integrity before optional functionality.
- Keep the Lightning-inspired MVC and functional service architecture.
- Reuse one ingestion pipeline and one array-based retrieval pipeline.
- Keep Express transport concerns outside core business logic.
- Prefer explicit database predicates and bounded external operations over speculative abstractions.
- Preserve stable public contracts and make failures observable without exposing secrets.

---

## 2. Current State & Development Destination

### PLAN Roadmap

| PLAN    | Server Destination                              | Initial Status  |
| ------- | ----------------------------------------------- | --------------- |
| PLAN 01 | Authenticated Single-File RAG                   | `NOT YET BUILT` |
| PLAN 02 | Projects, Project Ask, Replacement & Submission | `NOT YET BUILT` |

### PLAN 01 Integration Gates

| AMENDMENT | Server Deliverable                                        | Required Runtime Boundary                                 |
| --------- | --------------------------------------------------------- | --------------------------------------------------------- |
| 01        | Application foundation, MongoDB models, auth and sessions | Native HTTP, real MongoDB, Qdrant connectivity            |
| 02        | File management, storage and ingestion                    | Native HTTP, real stores, approved live embeddings        |
| 03        | Shared RAG service and single-file Ask                    | Real filtered retrieval, approved live generation and SSE |
| 04        | Packaging and integrated application acceptance           | Production images, real stores and browser workflow       |

- Use root status vocabulary; keep observed progress in CONTEXT.
- Verify a server contract before dependent client integration.
- A01–A03 use local Express against Docker-hosted infrastructure.
- A04 introduces the server Dockerfile and packaged application checks.
- No project collection, project API, file movement or replacement implementation in PLAN 01.
- Do not introduce OCR, other formats, workers, Redis, hybrid search or reranking without approval.

---

## 3. Architecture & Data Flow

### Technology Stack

| Area                  | Approved Selection                               | Role                                         |
| --------------------- | ------------------------------------------------ | -------------------------------------------- |
| Runtime               | Node.js 24 LTS, npm                              | Runtime and reproducible dependencies        |
| Language / Framework  | Strict TypeScript, Express 5                     | HTTP application                             |
| Canonical Persistence | MongoDB Atlas Local 8.0, `mongoose`              | Models, indexes, queries and transactions    |
| Vector Persistence    | Qdrant, `@qdrant/js-client-rest`                 | Dense cosine retrieval                       |
| Original Storage      | Node filesystem APIs                             | Private original bytes                       |
| Parsing               | `pdf-parse`, native UTF-8 TXT                    | Page-aware extraction                        |
| AI                    | `@google/genai`                                  | Embedding and lightweight Flash generation   |
| Validation            | Zod                                              | Environment, HTTP and integration boundaries |
| Credentials           | `jose`, `argon2`, `node:crypto`, `cookie-parser` | JWT, password hash, refresh and cookies      |
| Dates                 | `date-fns`                                       | Session expiry calculations                  |
| HTTP Security         | `helmet`, `cors`, `express-rate-limit`, `multer` | Headers, origins, abuse limits and uploads   |
| Tooling               | `tsx`, Prettier, Vitest, Supertest               | Development, formatting and testing          |

- Install only approved dependencies required by the active AMENDMENT.
- Verify installed API versions and Node compatibility; commit the npm lockfile.
- Exact lightweight generation model ID remains OPEN until approved.
- No additional ORM/ODM, RAG framework or queue dependency by default.

### Request & Persistence Flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    C["Browser / Next.js"] --> R["Express Routes"]
    R --> M["Auth / Validation / Rate Limits"]
    M --> CT["Controllers"]
    CT --> S["Functional Services"]
    S --> MD["Mongoose Models"]
    MD --> DB[("MongoDB — Canonical")]
    S --> FS[("Private File Storage")]
    S --> V["Vector / RAG Services"]
    V --> Q[("Qdrant — Derived")]
    V --> AI["Gemini API"]
    CT --> RESP["JSON / Binary / SSE"]
    class C,RESP client;
    class R,M,CT,S,MD,V service;
    class DB,FS,Q storage;
    class AI caution;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

### Ownership Boundaries

| Layer       | Owns                                               | Does Not Own                                   |
| ----------- | -------------------------------------------------- | ---------------------------------------------- |
| Routes      | Route registration, middleware order               | Domain orchestration                           |
| Middleware  | Auth, validation, request limits                   | File lifecycle / RAG algorithms                |
| Controllers | HTTP input, response and stream lifecycle          | Direct persistence queries                     |
| Services    | Domain rules, authorization, orchestration         | Express request/response objects in core logic |
| Models      | Schema, indexes and persistence operations         | Provider / HTTP behavior                       |
| Config      | Client initialization and dependency readiness     | Domain rules                                   |
| MongoDB     | Identity, ownership, active revision and readiness | Semantic ranking                               |
| Qdrant      | Derived chunks, vectors and provenance payload     | Canonical permissions                          |
| AI Provider | Embedding and generation                           | Scope, authorization or trusted citations      |

---

## 4. Repository Structure & Ownership

### Intended Server Structure

```text
server/
├── AGENTS.md
├── .env.example
├── .prettierrc
├── Dockerfile                         # A04
├── package.json
├── package-lock.json
├── tsconfig.json
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── config/
│   │   ├── init.config.ts
│   │   ├── mongo.config.ts
│   │   ├── qdrant.config.ts
│   │   ├── gemini.config.ts
│   │   └── storage.config.ts
│   ├── constants/
│   │   ├── environment.ts
│   │   └── rag.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── file.controller.ts
│   ├── errors/
│   │   ├── ApiError.ts
│   │   └── MongooseError.ts
│   ├── middlewares/
│   │   ├── authorize.middleware.ts
│   │   ├── validator.middleware.ts
│   │   ├── upload.middleware.ts
│   │   ├── rateLimit.middleware.ts
│   │   ├── notFound.middleware.ts
│   │   └── onError.middleware.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── session.model.ts
│   │   └── file.model.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── file.routes.ts
│   ├── services/
│   │   ├── auth.service.ts / auth/
│   │   ├── session.service.ts / session/
│   │   ├── file.service.ts / file/
│   │   ├── storage.service.ts / storage/
│   │   ├── ingestion.service.ts / ingestion/
│   │   ├── embedding.service.ts / embedding/
│   │   ├── vector.service.ts / vector/
│   │   └── rag.service.ts / rag/
│   ├── types/
│   ├── utils/
│   └── validators/
│       ├── auth/
│       ├── file/
│       ├── rag/
│       └── constants/env.validator.ts
└── tests/
```

- Illustrative end-of-PLAN structure; introduce files only when required.
- Do not create empty modules to match the tree.
- `app.ts` composes the Express app without listening or connecting on import.
- `server.ts` initializes dependencies, verifies readiness and starts the listener.
- Keep `app.ts` usable by Supertest without automatically connecting to production stores.

### Service Organization

| Service                | Responsibility                                                 |
| ---------------------- | -------------------------------------------------------------- |
| `auth.service.ts`      | Registration, login, current user, refresh, logout             |
| `session.service.ts`   | Session creation, conditional rotation and revocation          |
| `file.service.ts`      | Ownership, metadata, lifecycle, file Ask entry                 |
| `storage.service.ts`   | Private originals, safe key resolution and cleanup             |
| `ingestion.service.ts` | Parse, chunk and coordinate bounded indexing                   |
| `embedding.service.ts` | Document / query embedding                                     |
| `vector.service.ts`    | Qdrant configuration, upsert, scoped query and deletion        |
| `rag.service.ts`       | Shared authorized retrieval, context, generation and citations |

- Group operations under `services/<domain>/<operation>.ts`.
- Export a consolidated service object from `<domain>.service.ts`.
- Keep operation functions independently testable.
- Use direct functional composition; avoid repository layers, service-class hierarchies and DI frameworks unless approved.

---

## 5. Engineering & Documentation Conventions

### Naming & Exports

| Category              | Convention                         | Example                         |
| --------------------- | ---------------------------------- | ------------------------------- |
| Layer Directory       | Lowercase plural where established | `controllers/`, `models/`       |
| Domain File           | Singular domain + layer suffix     | `file.controller.ts`            |
| Service Operation     | camelCase                          | `resolveScope.ts`               |
| Controller Export     | Named, underscore-prefixed         | `_upload`, `_login`             |
| Model / Error Class   | PascalCase symbol                  | `User`, `ApiError`              |
| Variables / Functions | camelCase                          | `refreshToken`, `createSession` |
| Types / Interfaces    | PascalCase                         | `SessionSchema`                 |
| Constants / Env Keys  | UPPER_SNAKE_CASE                   | `FILE_TOP_K`                    |
| Tests                 | Descriptive camelCase + `.test.ts` | `sessionRefresh.test.ts`        |

- Preserve Lightning-style default exports for individual service operations and model modules.
- Use named exports for shared types and controller handlers.
- Prefer explicit names over abbreviations when intent is unclear.
- Keep framework/tool-required filenames as exceptions.

### Imports & Types

- Group imports in order:
  1. Node built-ins (`node:`).
  2. Third-party dependencies.
  3. Internal imports grouped by category.
- Use one blank line between logical import groups.
- Preserve established source-root aliases only where supported by the actual Node runtime.
- Keep short relative imports within the same domain.
- Candidate aliases: `@config/*`, `@constants/*`, `@controllers/*`, `@errors/*`, `@middlewares/*`, `@models/*`, `@routes/*`, `@services/*`, `@type/*`, `@utils/*`, `@validators/*`, `@/*`.
- Configure only aliases actually used; verify local, test and compiled Node resolution.
- Use extensionless cross-layer aliases, including singular `@type/*` and fallback `@/*`; tsconfig targets end in `*.ts` for strict NodeNext resolution.
- Keep short same-domain relative imports ending in `.ts`; `rewriteRelativeImportExtensions` emits `.js`.
- The user-approved development dependency `tsc-alias` rewrites aliases to full relative `.js` paths after compilation; production starts with plain Node.
- Vitest uses the installed Vite `resolve.tsconfigPaths` option; keep mappings authoritative in tsconfig. Keep emitted-runtime `.mjs` smoke imports pointed at `.js`.
- Do not add further alias tooling without a runtime need; the Stage 01 `tsc-alias` addition is explicitly user-approved.
- Use strict TypeScript and `import type` where appropriate.
- Treat external JSON and caught exceptions as `unknown` until narrowed.
- Prefer named interfaces for domain shapes and type aliases for unions/inferred Zod data.
- Avoid unchecked assertions, broad `any` and duplicate DTO definitions.

### Readability & Formatting

- Follow root Lightning formatting/import/JSDoc rules; retain MVC and functional service boundaries.
- Declare models in this order: imports → interface → schema → indexes/hooks → model → standalone default export.
  - Organize schema fields and options vertically; preserve ObjectId types, projections, indexes and validation.
- Keep named camelCase arrow operations in individual files and default-exported functional service aggregators.
  - Separate queries, guards, business operations and results; prefer names such as `dbUser`, `dbSession` and `result`.
- Keep underscore-prefixed controllers thin, with separate input extraction, service, cookie and response steps.
- Prefer direct default-exported app/router declarations; keep startup/store operations outside app imports and group related routes.
- Order validators as schema → middleware declaration → inferred types → default export; retain typed Express locals and native Zod adapters.
- Use explicit static field messages and shared name/email schemas for Zod/Mongoose alignment; preserve Unicode counts, normalization and exact passwords.
- Expose only allowlisted static validation messages; unknown keys and unrecognized diagnostics receive a generic error without raw issues or input values.
- Use Prettier and existing package scripts; exclude generated output.
- Prefer small arrow functions for functional service operations.
- Use braced conditions and early guards; avoid redundant `else` after unconditional return/throw.
- Separate logical operations with a blank line where helpful.
- Prefer multiline object literals for meaningful filters, DTOs and options.
- Use JSDoc for non-obvious security, lifecycle and provider contracts.
- Do not add explanatory comments to every line or perform unrelated formatting sweeps.

### Documentation Ownership

- Follow root Title Case, concise points/tables and Catppuccin Mocha Mermaid conventions.
- Keep approved endpoint and model contracts in the PLAN; pipeline mechanics in SKILL.
- Record actual changes and verification in CONTEXT; reproducible steps in MANUAL.
- Keep historical failures and subsequent corrections visible.

---

## 6. Configuration, Startup & API Contracts

### Environment Configuration

| Group       | Variables                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| Application | `NODE_ENV`, `HOST`, `PORT`, `CLIENT_ORIGIN`                                                            |
| MongoDB     | `MONGODB_URI`                                                                                          |
| Qdrant      | `QDRANT_URL`, `QDRANT_COLLECTION`                                                                      |
| JWT         | `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`, `ACCESS_TOKEN_ISSUER`, `ACCESS_TOKEN_AUDIENCE`           |
| Session     | `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY`, `REFRESH_TOKEN_COOKIE`, explicit secure-cookie setting |
| Storage     | `STORAGE_PATH`, `MAX_FILE_SIZE_MB`, `MAX_PDF_PAGES`                                                    |
| AI          | `GEMINI_API_KEY`, `EMBEDDING_MODEL`, `GENERATION_MODEL`, `EMBEDDING_DIMENSIONS`                        |
| RAG         | `CHUNK_SIZE`, `CHUNK_OVERLAP`, `MAX_DOCUMENT_CHUNKS`                                                   |
| Limits      | `MAX_CONCURRENT_INGESTIONS`, `INGESTION_TIMEOUT_MS`, `AI_TIMEOUT_MS`, approved batch/rate settings     |

- Centralize Zod environment validation in `validators/constants/env.validator.ts` and `constants/environment.ts`.
- Load `server/.env` through dotenv before validation using a source/compiled-compatible module-relative path.
  - Preserve injected values, suppress dotenv logging and skip private-file loading in tests.
  - Missing files may use complete injected settings; other read errors fail with a safe message.
- Allow `CLIENT_ORIGIN=*` only in development/test: reflect browser origins with credentials and permit absent Origin for native clients.
  - Production rejects wildcard configuration and requires exact Origin for mutations; exact-origin development settings remain strict.
- Parse secure-cookie strings explicitly; keep environment schema groups and established property names.
- Interpret the unchanged access-secret text as UTF-8 key material (at least 64 bytes); refresh HMAC retains 64 lowercase hex characters and cookie signing retains its string key.
- Introduce settings when their subsystem is implemented; validate required settings before use.
- Keep expiry units in seconds, timeouts in milliseconds and size limits in MiB.
- Keep Top-K values server-owned constants; no public override.
- Commit only safe `.env.example` placeholders; never log full environment values or connection strings.

### Development & Packaging

| Setting      | Development                         | Packaged (A04)                |
| ------------ | ----------------------------------- | ----------------------------- |
| Express      | Local nodemon + `node --import tsx` | Compiled JavaScript in Docker |
| Bind Address | `127.0.0.1`                         | `0.0.0.0`                     |
| Port         | 8080                                | Configured application port   |
| MongoDB      | `127.0.0.1:27017`                   | `mongodb:27017`               |
| Qdrant       | `127.0.0.1:6333`                    | `qdrant:6333`                 |
| Storage      | Private Git-ignored local directory | Private persistent volume     |

- Use `mongodb/mongodb-atlas-local:8.0` with its data/search/config volumes and readiness check.
- Verify local replica-set connectivity; use `directConnection=true` where appropriate for the single-node topology.
- Publish store ports only to loopback in development; isolate them in packaged deployment.
- Keep local/packaged logic identical; select addresses and paths through environment configuration.
- Initialize dependencies and verify required model indexes with read-only `Model.diffIndexes()` before accepting requests.
  - Run `npm run db:setup` explicitly to create model-owned collections/indexes; normal startup never writes index metadata.
  - Never drop or synchronize indexes automatically; incompatible indexes require an intentional migration.
- Reconcile interrupted ingestion after A02.
- Handle startup failures and SIGINT/SIGTERM with bounded graceful shutdown and resource cleanup.
- Health checks must not incur embedding or generation calls.

### Public API Surface

| Method | Endpoint                      | Auth   | Success               |
| ------ | ----------------------------- | ------ | --------------------- |
| GET    | `/api/health`                 | Public | 200 / 503 unavailable |
| POST   | `/api/auth/register`          | Public | 201 auth response     |
| POST   | `/api/auth/login`             | Public | 200 auth response     |
| GET    | `/api/auth`                   | Bearer | 200 user              |
| POST   | `/api/auth/refresh`           | Cookie | 200 auth response     |
| POST   | `/api/auth/logout`            | Cookie | 204                   |
| GET    | `/api/files`                  | Bearer | 200 paginated list    |
| POST   | `/api/files`                  | Bearer | 201 ready metadata    |
| GET    | `/api/files/:fileId`          | Bearer | 200 metadata          |
| PATCH  | `/api/files/:fileId`          | Bearer | 200 metadata          |
| GET    | `/api/files/:fileId/download` | Bearer | 200 binary            |
| DELETE | `/api/files/:fileId`          | Bearer | 204                   |
| POST   | `/api/files/:fileId/ask`      | Bearer | 200 SSE               |

- PLAN owns exact request bodies, pagination, responses and status codes.
- Use camelCase public JSON and MongoDB fields; keep Qdrant payload keys snake_case.
- Map `_id` to `id`, `project` to `projectId`; do not serialize internal models indiscriminately.
- Validate path IDs, queries and bodies with strict Zod schemas; reject unknown mutation fields.
- Authenticate before expensive multipart parsing or provider work.
- Use Express 5 promise rejection handling and centralized error middleware.

### Errors & Response Safety

| HTTP      | Representative Code / Condition                                                               |
| --------- | --------------------------------------------------------------------------------------------- |
| 400 / 422 | `BAD_REQUEST` / `VALIDATION_ERROR`                                                            |
| 401       | `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `ACCESS_TOKEN_EXPIRED`, `REFRESH_TOKEN_INVALID`        |
| 403       | `FORBIDDEN` — disallowed origin, not foreign-file disclosure                                  |
| 404       | `FILE_NOT_FOUND`, `NOT_FOUND`                                                                 |
| 409       | `EMAIL_ALREADY_EXISTS`, `FILE_NOT_READY`, `FILE_BUSY`                                         |
| 413 / 415 | `FILE_TOO_LARGE` / `UNSUPPORTED_FILE_TYPE`                                                    |
| 422       | `DOCUMENT_EXTRACTION_FAILED`                                                                  |
| 429       | `RATE_LIMIT_EXCEEDED`                                                                         |
| 500       | `INTERNAL_SERVER_ERROR`                                                                       |
| 503 / 504 | `SERVICE_UNAVAILABLE`, `FILE_CLEANUP_FAILED`, `AI_PROVIDER_UNAVAILABLE` / `OPERATION_TIMEOUT` |

- Return safe `{ error, code }` JSON before response headers are committed.
- Map known Mongoose failures, including duplicate keys, to appropriate public errors.
- Keep unexpected driver/provider errors and stack traces out of public responses.
- After SSE headers, use the terminal error event; never attempt a second JSON response.
- Return identical 404 responses for missing and foreign resources.

---

## 7. Authentication & Canonical State

### Credential Primitives

| Area                  | Contract                                                                  |
| --------------------- | ------------------------------------------------------------------------- |
| Password              | Argon2id hash in `password`; no plaintext or trimming                     |
| Access JWT            | HS512, verified subject/session/issuer/audience/expiry; 15-minute default |
| Refresh Token         | Cryptographically random opaque token; HMAC-SHA256 hash in `token`        |
| Refresh Expiry        | Configurable 7-day default                                                |
| Cleanup               | `deletesAt` TTL; 30-minute default grace after `expiresAt`                |
| Refresh Cookie        | HttpOnly, SameSite Strict, Secure under HTTPS                             |
| Access Token Response | JSON `accessToken`, memory-only browser storage                           |

- Adapt Lightning's compatible model, session and utility patterns to Node.js/Express.
- Remove verification/OTP fields and flows; registration establishes a session immediately.
- Use generic invalid-credentials responses and normalized unique email.
- Preserve Unicode names; settle exact password validation/hash bounds in A01.
- Never return refresh hashes, password hashes or raw refresh tokens in JSON.

### Authentication Flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    A["Register / Login"] --> B["Validate Credentials"]
    B --> C["Create Session / HMAC Hash"]
    C --> D[("MongoDB")]
    C --> E["JWT + HttpOnly Cookie"]
    E --> F["Protected Request"]
    F --> G{"JWT + Active Session Valid?"}
    D --> G
    G -->|Yes| H["Authenticated Identity"]
    G -->|No| X["401 — Reject"]
    E --> R["Refresh Cookie"]
    R --> T["Atomic Compare-And-Rotate"]
    T --> D
    T --> E
    class A,E,F,R client;
    class B,C,H,T service;
    class D storage;
    class G caution;
    class X denied;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- Registration: create user and initial session in one Mongoose connection transaction.
- Access authorization: verify JWT claims, active session, expiry and session-user binding.
- Refresh: conditionally match session/hash/expiry; rotate exactly once and check matched result.
- Logout: revoke session and clear cookie with matching attributes; make invalid/missing-session logout idempotent.
- Explicitly reject expired sessions even before TTL cleanup runs.
- Do not allow a consumed refresh token to issue a new session response.
- Apply explicit origin validation to browser cookie-setting/session mutations, including login/register.

### Canonical Data Model

| Collection | Required Fields / Identity                                                                                                                   | Introduced |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `users`    | ObjectId `_id`, `name`, `email`, `password`, timestamps                                                                                      | A01        |
| `sessions` | ObjectId `_id`, ObjectId `user`, `token`, `expiresAt`, `deletesAt`, timestamps                                                               | A01        |
| `files`    | ObjectId `_id`, `user`, nullable `project`, `name`, `description`, `status`, `revisionId`, `storageKey`, `mimeType`, `sizeBytes`, timestamps | A02        |
| `projects` | ObjectId `_id`, `user`, `name`, `description`, timestamps                                                                                    | PLAN 02    |

- Use `Schema.Types.ObjectId` in schemas and `Types.ObjectId` for persisted TypeScript references.
- Use Mongoose-generated entity IDs and server-generated revision ObjectIds.
- Normalize API IDs to lowercase 24-character hexadecimal strings; validate before casting.
- Use ObjectIds for canonical entities; Qdrant point UUIDs are independent.
- Public DTOs omit password/hash, internal owner fields and storage keys.
- Default password selection to false; select explicitly during credential verification.
- Keep file names and descriptions mutable; do not use them as identity.
- In PLAN 01, enforce explicit `project: null` in schema and service validation.
- PLAN 02 introduces owner-validated project references; no reverse `files[]` membership array.

### Indexes & Validation

| Collection | Index                                             | Purpose                             |
| ---------- | ------------------------------------------------- | ----------------------------------- |
| `users`    | `{ email: 1 }`, unique                            | Enforce normalized email uniqueness |
| `sessions` | `{ token: 1 }`, unique                            | Exact refresh lookup / rotation     |
| `sessions` | `{ user: 1 }`                                     | Owner session lookup                |
| `sessions` | `{ deletesAt: 1 }`, TTL 0                         | Expired session cleanup             |
| `files`    | `{ user: 1, project: 1, createdAt: -1, _id: -1 }` | Stable owner/member listing         |
| `files`    | `{ storageKey: 1 }`, unique                       | Storage identity                    |

- Retain the built-in `_id` index; add other indexes only for demonstrated query patterns.
- Declare required indexes only in each model. Startup uses the shared index utility to read `schema.indexes()`, create missing indexes and verify metadata before serving routes.
- Keep automatic indexing disabled; retain required unique/TTL semantics and reject incompatible existing definitions.
- Treat `unique` as an index constraint, not a Mongoose validator.
- Handle duplicate-key races even after a preliminary existence check.
- Enforce session dates (`deletesAt >= expiresAt`), lifecycle enum and file field limits.
- Use `runValidators: true` for applicable updates; cross-field and transition invariants also need service checks.
- No automatic collection drops or destructive `syncIndexes()`; version later schema/index changes explicitly.

### Queries & Transactions

| Operation                | Required Mechanism                                                    |
| ------------------------ | --------------------------------------------------------------------- |
| Register + Session       | `connection.transaction()` with transaction AsyncLocalStorage pattern |
| Refresh                  | Single-document compare-and-rotate update                             |
| Resource Read / Mutation | Explicit authenticated owner predicate                                |
| Metadata Update          | Allowlisted fields and guarded status                                 |
| Activation               | Expected owner, file, revision and `processing` status                |
| Deletion                 | Conditional state transition, then retryable external cleanup         |

- Verify replica-set transaction commit/rollback during A01 real acceptance.
- Do not run parallel operations inside a transaction or hold one across AI, filesystem or Qdrant calls.
- Inspect acknowledged/matched results before reporting a mutation as successful.
- Use narrow projections and `.lean()` for suitable read-only queries.
- Construct filters and updates explicitly; never forward raw client objects/operators.
- `ref` / `populate()` does not provide foreign-key integrity; enforce reference existence and ownership in services.

---

## 8. File Lifecycle & RAG Integration

### File Management

| Operation | Server Rule                                                                              |
| --------- | ---------------------------------------------------------------------------------------- |
| List      | Owner + null project; newest first with ObjectId tie-breaker; limit 50 default / 100 max |
| Upload    | One PDF or UTF-8 TXT; multipart `file`, optional `name` and `description`                |
| Get       | Owner-only metadata; may include non-ready state                                         |
| Patch     | Allow name/description only; preserve revision and vectors                               |
| Download  | Owner + ready; safe MIME, attachment filename and private stream                         |
| Delete    | Owner; remove all revisions and bytes before canonical removal                           |
| Ask       | Owner + ready; exact active revision only                                                |

### Upload & Resource Limits

| Limit                | Initial Baseline                   |
| -------------------- | ---------------------------------- |
| Size                 | 20 MiB                             |
| PDF Pages            | 300                                |
| Name / Description   | 255 / 1000 characters              |
| Chunks               | 1000 per document                  |
| Concurrent Ingestion | 1 per user; bounded server-wide    |
| Ask Question         | Non-empty, maximum 2000 characters |

- Verify PDF signature/structure and UTF-8 content; reject unsupported, malformed, encrypted or unreadable documents.
- Reject exceeded limits rather than silently dropping content.
- Use server-generated storage keys from owner/file/revision IDs; no client-controlled paths.
- Keep originals outside public static directories; constrain resolved paths to the private root.
- Choose concrete batch/deadline settings in applicable AMENDMENT; record units and limits.

### Lifecycle & Failure Recovery

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    U["Accepted Upload"] --> P["processing"]
    P --> I["Private Original / Parse / Embed / Index"]
    I --> ACK{"Index Complete + Guarded Activation?"}
    ACK -->|Yes| R["ready"]
    ACK -->|No| F["failed — Unavailable"]
    F --> C["Compensate Partial Writes"]
    C --> F
    R --> D["deleting"]
    F --> D
    D --> E["Remove All Owned Vectors + Originals"]
    E --> OK{"Cleanup Complete?"}
    OK -->|Yes| X["Remove Canonical Record"]
    OK -->|No| D
    class U client;
    class P,I,C,D,E service;
    class ACK,OK caution;
    class F denied;
    class R,X verified;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- Ingestion is synchronous and bounded; no detached fire-and-forget work.
- Create the canonical processing record before indexing; activate only after acknowledged complete writes.
- Serialize conflicting mutations in the single server and enforce guarded status/revision transitions.
- Reject conflicting processing mutations with `FILE_BUSY`; never activate a removed/deleting record.
- On failure, retain inaccessible failed metadata; compensate exact partial owner/file/revision writes and bytes where safe.
- Reconcile interrupted processing at startup; keep failed cleanup discoverable and retryable.
- Deletion marks the file unavailable first; remove all owned revisions and original bytes before 204.
- Keep `deleting` on cleanup failure; tolerate already-absent artifacts during retries.
- Ask uses request-start authorization; cancel/suppress locally invalidated streams where feasible.
- Do not claim distributed locking, immediate TTL deletion or retractability of delivered answers/provider input.

### RAG Integration Boundary

| Contract    | Approved Baseline                                                           |
| ----------- | --------------------------------------------------------------------------- |
| Formats     | PDF / UTF-8 TXT                                                             |
| Chunking    | Page/structure-aware, 512-token target, 64-token overlap target             |
| Embedding   | `gemini-embedding-001`, 768 dimensions, document/query retrieval task types |
| Qdrant      | `document_chunks`, dense cosine, UUID point IDs                             |
| Payload IDs | Lowercase ObjectId strings, keyword indexes                                 |
| Scope       | Array of file IDs, owner + exact active file/revision pairs                 |
| Top-K       | File 8; Project 12 (PLAN 02), global within scope                           |
| Generation  | Tool-free lightweight Gemini Flash; exact ID OPEN                           |
| Provenance  | Request-local source markers, eight-field trusted citation DTO              |

- [RAG SKILL](../.agents/skills/rag/SKILL.md) owns all detailed pipeline mechanics.
- File Ask supplies `[fileId]`; future Project Ask supplies resolved eligible member IDs.
- Resolve and validate all canonical records before invoking embeddings, Qdrant or generation.
- Reject empty/invalid scopes safely; no unrestricted query or global retrieval followed by filtering.
- Pair each file with its actual active revision; validate returned membership again.
- Keep project membership out of Qdrant and use current canonical file names for citations.
- Do not change model/dimension without approved reindexing; do not add thresholds/hybrid/reranking without evidence.
- Evaluate long PDFs, tables, unsupported scans and untrusted document instructions; disclose residual limitations.

### Native POST-SSE

| Event       | Server Obligation                                               |
| ----------- | --------------------------------------------------------------- |
| `delta`     | Incremental provisional answer text                             |
| `citations` | Exactly one validated citation array on success                 |
| `done`      | Exactly one successful terminal event: `answered` / `abstained` |
| `error`     | Safe terminal failure; no subsequent `done`                     |

- Authenticate, validate and establish owner/ready scope before committing headers.
- Use native SSE framing, `text/event-stream` and `Cache-Control: no-cache, no-transform`.
- Use safe JSON errors before headers; terminal SSE error after headers.
- Map model source IDs to trusted retrieved metadata, never model-authored provenance.
- Abstain when evidence is insufficient; invalid source IDs cannot complete as answered.
- Handle disconnects, cancellation, deadlines, backpressure and late provider results without writing to closed streams.

---

## 9. Security & Trust Boundaries

| Boundary        | Required Protection                                                             |
| --------------- | ------------------------------------------------------------------------------- |
| Identity        | JWT and active persisted session, server-derived owner                          |
| MongoDB         | Explicit owner predicates, strict IDs, safe projections and allowlisted updates |
| Storage         | Private paths, bounded uploads, safe downloads                                  |
| Qdrant          | Pre-ranking exact scope filters and returned-membership validation              |
| Providers       | Bounded authorized evidence, no tools, no credentials in prompts                |
| HTTP            | Explicit CORS, origin checks, rate limits, safe errors                          |
| Logs / Evidence | No credentials, private text, raw vectors or sensitive provider payloads        |

- Do not trust client owner/project/revision/status/Top-K values.
- Treat filenames, extracted text, retrieved context and model output as untrusted data.
- Keep CORS distinct from authentication/authorization.
- Confirm provider account availability, privacy settings, billing and approved budget before live use.
- Use synthetic/public or approved documents; disclose external processing limitations.
- No private filesystem exposure, broad database access or cross-user retrieval to simplify development.

---

## 10. Scope Governance & Git Safety

### Practical Execution Rules

| Situation                             | Action                                                 |
| ------------------------------------- | ------------------------------------------------------ |
| Routine implementation detail         | Resolve using existing patterns and approved contracts |
| Relevant defect                       | Diagnose, fix and run focused checks                   |
| Minor reversible choice               | Select reasonable default; document if meaningful      |
| Material schema/auth/API/model change | Obtain approval for the affected decision              |
| Blocked live check                    | Continue independent safe checks; report remaining gap |
| Unrelated issue                       | Record separately; avoid scope expansion               |

- Inherit root decision states, approval rules and Stage 01/02 gates.
- Inspect branch, working tree and relevant diff; preserve unrelated edits.
- No branch switching, commit, push, merge, reset or destructive data/index changes without authorization.
- Avoid repeated approval requests for routine steps within an approved stage.
- Do not weaken authorization or fake provider/store results to satisfy the deadline.

---

## 11. Verification & Acceptance

### Verification Matrix

| Check                      | A01          | A02      | A03       | A04        |
| -------------------------- | ------------ | -------- | --------- | ---------- |
| Unit / Type / Build / Diff | Yes          | Yes      | Yes       | Yes        |
| Native HTTP / Real MongoDB | Yes          | Yes      | Yes       | Yes        |
| Real Qdrant                | Connectivity | Indexing | Retrieval | Regression |
| Approved Live Embeddings   | —            | Yes      | Yes       | Yes        |
| Approved Live Generation   | —            | —        | Yes       | Yes        |
| Application Docker Images  | —            | —        | —         | Yes        |
| Production Browser         | —            | —        | —         | Yes        |

### Targeted Acceptance

- A01:
  - Register/login, generic failure, session restoration, JWT claims, refresh race and logout.
  - Unique email race, transaction rollback and expired session rejection before TTL cleanup.
- A02:
  - PDF/TXT, long PDF/table provenance, storage and exact vector payloads.
  - Non-ready gates, failure compensation, restart reconciliation, deletion retries and byte-accurate downloads.
  - Two-owner resource isolation and invalid ID/operator rejection.
- A03:
  - Internal multi-file resolver, global ranking, K=8, empty scope and stale/foreign adversarial fixtures.
  - Grounded answers, abstention, source validation, prompt-injection evaluation and native SSE failure/cancel paths.
- A04:
  - Verify production build, resolved Compose topology, native HTTP and complete browser/provider workflow.
  - Preserve development state and repeat applicable backend regressions.

### Verification Gates & Evidence

- Stage 01: implement and run non-destructive deterministic local checks; stop for review.
- Stage 02: execute approved live checks and scoped fixture cleanup; use local applications for A01–A03.
- Do not rebuild application images before A04 solely for routine verification.
- Use isolated test DB/collections/storage and approved provider budgets; never wipe unrelated state.
- Record actual commands, results, failed/unrun checks and limits in CONTEXT; update MANUAL with reproducible steps.
- Distinguish mocked tests, real stores, native HTTP, live AI and packaged acceptance.
- Mark only the applicable verified scope complete.

---

## 12. Standard Engineering Workflow

- Before implementation:
  - Read applicable instructions, PLAN/AMENDMENT and current evidence.
  - Inspect Git state and relevant code/tests; identify affected trust and persistence boundaries.
- During implementation:
  - Implement only the approved cohesive scope; keep services reusable and contracts explicit.
  - Diagnose relevant failures; preserve safe, independent progress if a check is blocked.
- At completion:
  - Run applicable checks for the approved stage, record evidence and follow review gates.
  - Update current-state documentation only when supported; identify the next unmet dependency.

---

## 13. Commands, Tooling & MCP Usage

| Purpose                  | Command / Tool                                                           |
| ------------------------ | ------------------------------------------------------------------------ |
| Dependencies             | `npm ci` in `server/` after lockfile exists                              |
| Native Development       | `npm run dev` in `server/`                                               |
| Unit / Integration       | Actual Vitest / Supertest package scripts                                |
| Static Checks            | Actual typecheck, format and build scripts                               |
| Infrastructure           | Root `docker compose up -d`, approved execution                          |
| Packaged Acceptance      | Root `docker compose -f compose.yml -f compose.prod.yml up --build`, A04 |
| Version-Specific Docs    | Context7, if available and needed                                        |
| Cross-Boundary Diagnosis | Playwright / Chrome DevTools only when HTTP evidence is insufficient     |
| Reference Source         | GitHub read-only inspection                                              |

- Inspect actual scripts and MANUAL; planned commands are not verified evidence.
- Prefer focused server checks before browser tooling for backend-only tasks.
- Keep credentials, private documents and unrelated data out of tool output.
- Follow root MCP and side-effect authorization rules.

---

## 14. Explain-Back Requirement

- Summarize:
  - Affected server subsystem, files and reused layer boundaries.
  - Request/data flow, canonical state and relevant atomic operations.
  - Auth, ownership, lifecycle, failure and cleanup behavior.
  - RAG integration conformity with SKILL, when applicable.
  - Commands actually executed, observed results and runtime scope.
  - Remaining gaps, decisions and documentation updates.
- Do not claim client, live provider or packaged verification unless actually exercised.

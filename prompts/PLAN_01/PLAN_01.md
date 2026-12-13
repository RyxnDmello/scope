# PLAN_01 — Authenticated Single-File RAG

| Field               | PLAN Contract                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------ |
| Project             | Scope                                                                                            |
| Schedule            | Day 01 of the 48-hour assessment                                                                 |
| Status              | `IMPLEMENTED & VERIFIED`                                                                         |
| Prerequisites       | A01–A03, A04 native and final-container mandatory acceptance verified                            |
| Canonical Authority | MongoDB identity, ownership, readiness and active content revision                               |
| Retrieval Authority | Server-resolved ObjectId arrays; Qdrant dense/BM25 fusion; trusted provenance                    |
| Execution Gate      | Approved AMENDMENT; A01–A03 two-stage gates; A04 Stage 01/02A/03A/03B with deferred optional 02B |
| Amendments          | 4, sequential                                                                                    |
| Successor           | PLAN_02 — Project-Based RAG & Submission                                                         |

- Inherit applicable instructions from the Section 3 authority map.
- This PLAN defines the destination and acceptance, not blanket implementation approval.
- Execute only the separately approved AMENDMENT/stage.
- Record evidence in this PLAN's `CONTEXT.md` and reproducibility in `MANUAL.md` as work proceeds.

### Historical Native Execution Status — 2026-12-12

- A01–A03 retain independently `IMPLEMENTED & VERIFIED` native server acceptance.
- A04 Stage 01 is FINISHED / `IMPLEMENTED & VERIFIED` for deterministic foundation only; actual A01–A10 results and the independent PLAN crosswalk are in [CONTEXT](CONTEXT.md#2026-12-12--amendment-04-stage-01-foundation-and-documentation-closure).
- Renewed owner GO authorized A04 Stage 02 implementation and the reviewed native targets/budget. Stage 02 is FINISHED / `IMPLEMENTED & VERIFIED` for the functional native-browser MVP; see the [Stage 02 evidence](CONTEXT.md#2026-12-12--amendment-04-stage-02-functional-mvp-and-native-browser-acceptance).
- A04.01–A04.05 and P07 PASS. A04.06–A04.09 and P08–P09 remain outstanding for final packaging/acceptance and all-stage documentation. Native regression and cleanup contribute to A04.08; native production Next.js contributes to A04.07 but does not establish packaged acceptance.
- Optional 02B remains deferred without an owner skip/completion decision. Mandatory Stage 03 is unimplemented; A04 and PLAN 01 remain `NOT YET BUILT` overall. STOP; await owner choice on 02B and separate Stage 03 GO. No Git mutation is authorized.

## Current Stage 03 Policy — 2026-12-13

- Owner-approved supersession: optional Stage 02B is DEFERRED until the post-Stage-03B owner decision; it is not a prerequisite for Stage 03.
- Stage 03A covers packaging implementation, configuration and non-Docker local verification only. Docker commands (including config validation), containers, live datastore setup/writes and provider calls are prohibited.
- The owner explicitly approved Stage 03B after Stage 03A review and then authorized implementation. Final-container Docker/browser/live-provider, restart and ledgered cleanup acceptance passed; see the latest CONTEXT.
- Use final `scope-server:latest` / `scope-client:latest` images and containers with existing Scope infrastructure, network and persistent volumes. No temporary acceptance deployment/containers, reset or unrelated-data removal.
- Selected bootstrap: explicit host Node/npm readiness and additive setup through development loopback datastore ports, then the same single Compose file starts the final application services while retaining loopback-only datastore publications. Existing private configuration is preserved; a separate ignored packaged server environment is operator-prepared.
- No Git mutations, Stage 02B or PLAN 02 work is authorized. Each substage ends at its mandatory STOP.

### Current Implementation Status — 2026-12-13

- Stage 03A packaging/local checks and separately approved Stage 03B runtime acceptance are FINISHED. A04 and PLAN 01 are IMPLEMENTED & VERIFIED for all mandatory acceptance; historical local-only/Docker prohibitions remain preserved within 03A.
- A04.06–A04.09 and P08–P09 PASS from actual final-container, live provider, restart, cleanup, regression and documentation evidence. Prior A01–A03/P01–P07 and native acceptance remain retained. No RAG/public API contract changed.
- Stage 02B is DEFERRED until the post-03B owner decision, not a prerequisite. See the [03A evidence](CONTEXT.md#2026-12-13--amendment-04-stage-03a-containerization-and-local-verification) and [startup instructions](MANUAL.md#amendment-04-stage-03a--packaging-and-local-reproduction).
- Owner-approved README removal is preserved; current evaluator setup/reproduction is in MANUAL. This supersedes README wording in A04.09/P09 without dropping the documentation requirement. Final application images/containers are retained running.
- Next authorized action: NONE — STOP; await final owner review. No Stage 02B, PLAN 02 or Git mutation is authorized.

## 1. PLAN Objective & Completion Boundary

### Required End State

- **Identity:** Register, log in, restore an authenticated session and log out.
- **Workspace:** Upload private PDF/TXT files; list, inspect, edit metadata and permanently delete.
- **Ingestion:** Keep originals memory-only, preserve provenance, embed chunks and activate only after confirmed indexing.
- **File Ask:** Query one owned `ready` file through an array-based shared RAG service; file Top-K = 8.
- **Grounding:** Stream supported answers with trusted citations or explicit abstention.
- **Reliability:** Verify failure recovery, cross-user isolation, active-revision filtering and cancellation.
- **Delivery:** Verify local browser integration and reproducible packaged startup at A04.

### Completion Boundary

- The assessment prioritizes grounded answers, privacy, long PDFs/tables, untrusted documents, stale-content prevention and deletion.
- PLAN 01 is not complete when only authentication, ingestion, the Ask endpoint or a mocked UI works.
- Required evidence includes actual MongoDB/Qdrant, native HTTP, approved live AI and packaged browser acceptance.
- Replacement belongs to PLAN 02; revision-aware identity and filtering are mandatory in PLAN 01.
- PLAN 01 completion does not imply PLAN 02 completion.

## 2. Scope & Explicit Exclusions

### In Scope

| PLAN 01                                               | PLAN 02 / later                                  |
| ----------------------------------------------------- | ------------------------------------------------ |
| Authentication and sessions                           | Project CRUD and direct project uploads          |
| Top-level private PDF/TXT files                       | Project-scoped RAG, global Top-K 12              |
| Index-only ingestion, metadata and permanent deletion | Revision replacement and old-index cleanup       |
| Parsing, chunking, embedding and indexing             | Final regression, README and demo submission     |
| Array-based retrieval; file Ask Top-K 8               | File movement — future, not PLAN 02 MVP          |
| Grounded generation, citations, native SSE            | More formats/models only after approved evidence |
| Next.js UI and final Day 01 containerization          |                                                  |

### Explicit Exclusions

| Area           | Deferred / Excluded                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Organization   | Project CRUD/direct uploads and project Ask (PLAN 02); file movement (future); no nested folders/projects or reference bridges |
| Content        | Replacement (PLAN 02); OCR, DOCX, Markdown and other formats                                                                   |
| Identity       | Sharing, OAuth, OTP/email verification and password recovery                                                                   |
| RAG            | Persistent chat history, model memory and reranking                                                                            |
| Infrastructure | Redis, queue/worker infrastructure, speculative abstractions                                                                   |
| Assessment     | No ready-made chat-with-documents product or template                                                                          |

### Amendment 02 Supersessions And Current Gate

- Approved parser/chunker: `pdf-parse@2.4.5`, native strict UTF-8 `TextDecoder` and `@langchain/textsplitters@1.0.2` (`RecursiveCharacterTextSplitter`); preserve the pinned `Xenova/gpt-4o` artifact and 512/64 targets. Kreuzberg is superseded.
- Accepted extraction trade-offs: imperfect numerical tables, non-repeated headers and variable overlap. The 19/20 sampled-fact result is exploratory evidence, not a general accuracy guarantee; no custom table/layout/value repair.
- Original uploads are memory-only. MongoDB stores metadata, including approved internal `recoveryRequired`; Qdrant stores sensitive chunk text and vectors. No original storage/view/download/reconstruction or document volume.
- Amendment 02 is `IMPLEMENTED & VERIFIED` for approved native server acceptance. Real Stage 02 ingestion, lifecycle, restart and cleanup passed under the approved extraction limitations and activation rule. Check deadline before dispatch; exact confirmed ready completion may succeed after expiry.
- Preserve A02.01–A02.09: original-storage/download checks are superseded by non-retention, metadata/revision invariance and all-revision vector cleanup. P03 and P04 passed; see the independent Stage 02 ledgers in CONTEXT.
- A02 Stage 01 → STOP/review → separately approved A03 Stage 01 → STOP/review → separately approved combined Stage 02. Failed A02 qualification does not satisfy the A03 entry gate.
- Provider counting and embedding are external processing; local token counts differ from Gemini counts. Approved native model compatibility passed Stage 02; paid/privacy settings were user-attested and invoice billing was not audited.
- Re-parsing/rechunking and index-loss recovery normally require re-upload. Future replacement accepts new bytes, stages a new revision and removes superseded points.
- Actual decisions, versions, qualification failures and checks: [CONTEXT](CONTEXT.md); repeatable local commands: [MANUAL](MANUAL.md).

## 3. Prerequisites, Approved Stack & Authority

### Readiness & Instruction Hierarchy

| Source                                         | Role                                                                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| [Root AGENTS](../../AGENTS.md)                 | Repository governance, approved architecture, execution and verification boundaries |
| [Server AGENTS](../../server/AGENTS.md)        | MVC, MongoDB, authentication, lifecycle and API conventions                         |
| [Client AGENTS](../../client/AGENTS.md)        | Next.js, browser state, HTTP and SSE consumption                                    |
| [RAG SKILL](../../.agents/skills/rag/SKILL.md) | Provider, chunking, Qdrant, retrieval, grounding and citation mechanics             |
| Current AMENDMENT                              | Authorized implementation scope and applicable verification stage                   |

- Scope starts without a verified implementation baseline.
- Reuse compatible Lightning auth/model/service patterns; do not import Bun/Hono runtime, OTP or Lightning data.
- Validate local prerequisites and installed versions at the relevant AMENDMENT, not by speculative setup of downstream features.
- Record material conflicts and resolve only the affected decision; continue independent approved work.

### Approved Stack

| Area              | Approved baseline                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| Backend           | Node.js 24 LTS, Express 5, strict TypeScript, npm                                                            |
| Architecture      | Lightning-inspired MVC + functional services                                                                 |
| Frontend          | Next.js App Router, Tailwind CSS, shadcn/ui, Lucide React                                                    |
| Canonical data    | MongoDB Atlas Local 8.0 + Mongoose, schema validation and managed indexes                                    |
| Vector data       | Qdrant + `@qdrant/js-client-rest`, dense cosine                                                              |
| Persistence       | MongoDB metadata and Qdrant chunks/vectors; originals memory-only                                            |
| AI                | `@google/genai`, `gemini-embedding-001`, 768 dimensions; lightweight Gemini Flash generation                 |
| RAG               | PDF/TXT; 512/64 token targets; file K=8, project K=12; shared array-based pipeline over serialized ObjectIds |
| Validation/auth   | Zod, `jose`, `argon2`, `cookie-parser`, `node:crypto`, `date-fns`                                            |
| Upload/security   | `multer`, `helmet`, `express-rate-limit`, explicit `cors` configuration                                      |
| Client state      | TanStack Query, Zustand, React Hook Form, Zod                                                                |
| Transport/display | Native Fetch/ReadableStream, `react-markdown`, `remark-gfm`                                                  |
| Tooling           | `tsx`, Prettier, Vitest, Supertest, React Testing Library, Playwright                                        |
| Environments      | Local server/client during development; MongoDB/Qdrant in Docker; package applications at A04                |

- Use the approved dependencies only when needed by the current amendment; commit lockfiles.
- Verify supported versions and Node compatibility before installation.
- Do not add another ODM/ORM, LangChain or additional orchestration frameworks.
- Approved A03 generation model is `gemini-3.8-flash`: File MEDIUM and future Project HIGH. Approved Stage 02 confirmed model/account access, SDK counting/embedding/streaming compatibility and recorded usage; paid-tier/data-sharing status was user-attested without account changes.
- A03 is `IMPLEMENTED & VERIFIED` for approved native server acceptance. The approved dense/BM25 follow-up resolved M03; a full run on final code/prompt passed all twenty original cases, isolation, native SSE/cancellation, restart and cleanup. T03/T04/M03 historical failures remain in [CONTEXT](CONTEXT.md); keep the [MANUAL dataset](MANUAL.md#amendment-03--stage-02-semantic-evaluation) unchanged. P05/P06 pass within native server scope; A04's prerequisite is satisfied, but A04 is not authorized or started. Overall PLAN remains `NOT YET BUILT`.
- Confirm embedding model/task/dimension support and provider privacy/billing before A02 live calls.
- Use billing-enabled/private-data-appropriate settings for evaluator documents and disclose external processing/retention limitations.
- Provider credentials and paid-call budgets require approval.
- Numeric limits and chunk settings are approved starting baselines, not measured guarantees; report needed changes for approval.

## 4. Architecture & Ownership Boundaries

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
flowchart TD
    U["Browser"] --> C["Next.js App Router"]
    C -->|REST / multipart / POST-SSE| E["Express API"]
    E --> M["Auth / validation / rate limits"]
    M --> CT["Controllers"]
    CT --> S["Functional services"]
    S --> D[("MongoDB canonical state")]
    S --> R["Shared RAG orchestration"]
    R --> P["PDF/TXT parser and chunker"]
    P --> B["Embedding service"]
    B --> Q[("Qdrant derived index")]
    D --> A["Authorized file/revision scope"]
    A --> R
    R -->|Scoped search| Q
    R --> G["Grounded generation and citations"]
    B --> AI["Gemini API"]
    G --> AI
    G --> E
    class U,C client;
    class E,M,CT,S,R,P,B,A,G service;
    class D,Q storage;
    class AI caution;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

### Responsibility Map

| Component                   | Owns                                                                  | Must Not Own                                            |
| --------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| Next.js                     | Presentation, forms, client state, HTTP/SSE consumption               | Authorization or retrieval                              |
| Express Routes / Middleware | Routing, auth, validation, request protection                         | Canonical data or RAG logic                             |
| Controllers                 | HTTP adaptation                                                       | Persistence and orchestration                           |
| Functional Services         | Business rules, authorization, lifecycle and RAG orchestration        | Express-specific concerns where avoidable               |
| Mongoose / MongoDB          | Canonical identity, ownership, project reference, status and revision | Semantic ranking                                        |
| Qdrant                      | Derived vector index and chunk evidence                               | Canonical permissions or membership                     |
| Gemini                      | Embeddings and tool-free grounded generation                          | Credentials, database access or trusted source metadata |

- Browser → Express is the application API boundary.
- No duplicate Next.js backend or BFF.
- Only bounded, authorized evidence is passed to generation.

### 4.1. Development And Packaging

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
flowchart LR
    subgraph LOCAL["Local development processes"]
        C["Next.js :3000"] -->|Browser HTTP/SSE| E["Express :8080"]
    end
    subgraph DOCKER["Infrastructure Services From One Compose File"]
        MDB[("MongoDB Atlas Local :27017")]
        Q[("Qdrant :6333")]
    end
    E --> MDB
    E --> Q
    E --> AI["Gemini HTTPS"]
    class C client;
    class E service;
    class MDB,Q storage;
    class AI caution;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- A01 introduces `compose.yml` with `mongodb/mongodb-atlas-local:8.0` (single-node replica set) and Qdrant, independent named volumes and readiness/health checks.
  - Retain the Atlas Local data, search and config volumes.
  - Verify replica-set transaction readiness and host/container connectivity; use `directConnection=true` where needed for the local single-node topology.
  - Publish database/vector ports to `127.0.0.1` only for development.
  - Run server/client locally with `npm run dev` (nodemon + `node --import tsx` and Next.js dev).
- A01–A03 real acceptance uses native local applications with actual containerized stores. Do not build server/client images during those amendments.
- A04 introduces `server/Dockerfile` and `client/Dockerfile`, with all four services in one `compose.yml`.
  - The single Compose file includes both applications, correct service DNS and runtime/build configuration.
  - Keep datastore publications bound only to 127.0.0.1 for host setup/native development, including packaged execution by owner approval; validate the resolved Compose configuration in Stage 03B.
  - Do not expose databases publicly.
- Local development: `docker compose up -d mongodb qdrant` (after approval), then run `npm run dev` in each app.
  - Production evaluator startup after environment setup: `docker compose up --build`, optionally exposed through a root npm script.
- A04 Stage 03B uses final application containers and existing Scope project/network/volumes with ledgered synthetic fixtures; no separate temporary deployment. Preserve existing data.
  - No `down -v`, prune, reset, unapproved schema/index changes or paid calls.
  - Verify local HTTP cookie settings independently from HTTPS deployment settings.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
flowchart TD
    B["Browser"] --> C["Packaged Next.js"]
    B -->|Browser-reachable API URL| E["Packaged Express"]
    subgraph Private["Private Compose network"]
        E --> MDB[("MongoDB Atlas Local")]
        E --> Q[("Qdrant")]
    end
    E --> AI["Gemini HTTPS"]
    class B,C client;
    class E service;
    class MDB,Q storage;
    class AI caution;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- The browser must not use internal Docker hostname `server` as its API URL.
- Production API origin is configured and verified in A04. Build-time public Next.js variables must be supplied at the appropriate build stage.
- Keep business logic identical across environments.

### 4.2. Repository Layout

```text
scope/
├── AGENTS.md
├── README.md
├── package.json
├── .gitignore
├── compose.yml
├── .agents/skills/rag/SKILL.md
├── prompts/PLAN_01/
│   ├── PLAN_01.md
│   ├── AMENDMENT_01.md ... AMENDMENT_04.md
│   ├── CONTEXT.md
│   └── MANUAL.md
├── server/
│   ├── AGENTS.md
│   ├── .env.example
│   ├── Dockerfile                    # A04
│   ├── package.json / package-lock.json
│   ├── tsconfig.json / .prettierrc
│   ├── src/
│   └── tests/
└── client/
    ├── AGENTS.md
    ├── .env.example
    ├── Dockerfile                    # A04
    ├── package.json / package-lock.json
    ├── next.config.ts / tsconfig.json
    ├── src/
    └── tests/
```

- This is the end-of-PLAN layout, not an instruction to create empty modules or later amendment prompts in A01.

### 4.3. Backend Layout And Responsibilities

```text
server/src/
├── app.ts
├── server.ts
├── config/          # init, mongo, qdrant, document, gemini *.config.ts
├── constants/       # environment.ts, rag.ts
├── controllers/     # auth.controller.ts, file.controller.ts
├── errors/          # ApiError.ts, MongooseError.ts
├── middlewares/     # authorize, validator, upload, rateLimit, notFound, onError
├── models/          # user.model.ts, session.model.ts, file.model.ts
├── routes/          # auth.routes.ts, file.routes.ts
├── services/        # <domain>.service.ts and <domain>/<operation>.ts
├── types/           # auth, file, rag
├── utils/           # cookie, date, encryption, generator, token, sse
└── validators/      # auth/, file/, rag/, constants/env.validator.ts
```

| Service      | Responsibility                                          |
| ------------ | ------------------------------------------------------- |
| auth/session | Registration, login, rotation, logout, identity         |
| file         | Owner-scoped CRUD, index-only lifecycle, Ask delegation |
| ingestion    | Normalize, parse, chunk, coordinate indexing            |
| embedding    | Document/query provider calls                           |
| vector       | Collection checks, upsert, filtered retrieval, deletion |
| rag          | Resolve scope, retrieve, context, generate, citations   |

- Follow Lightning conventions from server AGENTS.
  - Thin controllers (`_login`, `_upload`) and functional services.
  - Mongoose models with explicit filters and validated updates.
  - Central safe error middleware.
- `app.ts` is importable for HTTP tests without listening or connecting on import; `server.ts` initializes configured infrastructure and handles graceful shutdown.
- Strict TypeScript, runtime-safe aliases, explicit types, no speculative service class hierarchies.

## 5. Canonical Data Model & Persistence

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
erDiagram
    USERS ||--o{ SESSIONS : owns
    USERS ||--o{ FILES : owns
    USERS {
        ObjectId _id PK
        string name
        string email UK
        string password
        date createdAt
        date updatedAt
    }
    SESSIONS {
        ObjectId _id PK
        ObjectId user "User reference"
        string token UK
        date expiresAt
        date deletesAt "TTL"
        date createdAt
        date updatedAt
    }
    FILES {
        ObjectId _id PK
        ObjectId user "Owner reference"
        ObjectId project "NULL in PLAN 01"
        string name
        string description
        string status
        ObjectId revisionId
        string mimeType
        number sizeBytes
        date createdAt
        date updatedAt
    }
```

| Collection | Constraints and indexes                                                                                                                                                                                                                                                            |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`    | ObjectId `_id`; name 1–100; normalized unique email up to 254; required Argon2id hash in `password` (excluded by default from queries); timestamps                                                                                                                                 |
| `sessions` | ObjectId `_id`; required ObjectId `user` reference; unique HMAC hash in `token`; required `expiresAt` and `deletesAt` with `deletesAt >= expiresAt`; timestamps; index `user`; TTL index on `deletesAt` with `expireAfterSeconds: 0`                                               |
| `files`    | ObjectId `_id`; required ObjectId `user` owner reference; nullable ObjectId `project` constrained to explicit null in PLAN 01; name 1–255; description default empty, max 1000; required status/revision/MIME/positive integer size; internal recoveryRequired boolean; timestamps |

### Canonical Field Definitions

| Collection | Field(s)                    | Type             | Constraint                                               |
| ---------- | --------------------------- | ---------------- | -------------------------------------------------------- |
| `users`    | `_id`                       | ObjectId         | Immutable primary identity                               |
| `users`    | `name`, `email`             | String           | Required; name 1–100; normalized email max 254           |
| `users`    | `password`                  | String           | Argon2id hash, excluded by default                       |
| `sessions` | `_id`, `user`               | ObjectId         | Required identity and owner reference                    |
| `sessions` | `token`                     | String           | Unique HMAC hash; not raw refresh token                  |
| `sessions` | `expiresAt`, `deletesAt`    | Date             | Required; deletesAt at or after expiresAt                |
| `files`    | `_id`, `user`, `revisionId` | ObjectId         | Required identity, owner and revision                    |
| `files`    | `project`                   | ObjectId or null | Explicit null during PLAN 01                             |
| `files`    | `name`, `description`       | String           | Name required 1–255; description default empty, max 1000 |
| `files`    | `status`                    | Enum             | processing, ready, failed, deleting                      |
| `files`    | `mimeType`                  | String enum      | Supported MIME; no storage key                           |
| `files`    | `sizeBytes`                 | Number           | Positive integer                                         |
| All        | `createdAt`, `updatedAt`    | Date             | Mongoose timestamps                                      |

### Index & Query Contract

| Collection | Index                                             | Purpose                                   |
| ---------- | ------------------------------------------------- | ----------------------------------------- |
| `users`    | `{ email: 1 }` unique                             | Registration/login, concurrent uniqueness |
| `sessions` | `{ token: 1 }` unique                             | Refresh lookup/rotation                   |
| `sessions` | `{ user: 1 }`                                     | Session ownership                         |
| `sessions` | `{ deletesAt: 1 }` TTL, expiry 0                  | Eventual cleanup                          |
| `files`    | `{ user: 1, project: 1, createdAt: -1, _id: -1 }` | Owner-scoped ordered listing              |

- Use immutable MongoDB-generated ObjectIds for entities and server-generated ObjectIds for revisions.
- Use `Schema.Types.ObjectId` in schemas and `Types.ObjectId` in TypeScript.
- Validate and serialize canonical IDs as lowercase 24-character hexadecimal strings at API/vector boundaries.
- No separate canonical UUID fields; Qdrant point IDs remain UUIDs.
- Enforce required schema constraints, valid lifecycle states and the compound file listing index `{ user: 1, project: 1, createdAt: -1, _id: -1 }`.
- Deterministic list ordering adds `_id` as tie breaker.
- A01 creates users/sessions; A02 creates files.
- Ensure required indexes exist before accepting requests; handle duplicate-key errors and use `runValidators: true` on applicable updates.
- No SQL migration framework; keep later schema/index changes explicit and versioned, and never automatically drop collections or destructively synchronize indexes.
- No projects collection yet.
- PLAN 02 introduces projects and owner-validated references; Mongoose references do not enforce referential integrity.
- Verify project existence/ownership in services and guard concurrent membership/deletion operations in PLAN 02.
- Keep one membership reference on each file, not a second array on the project.
- Construct explicit owner-scoped filters and allowlisted updates; never pass raw client objects to MongoDB.
- File names/descriptions are mutable, not identities.
- Metadata updates do not change revisions or embeddings.

## 6. Authentication & Session Lifecycle

### Credential Contract

| Parameter      | Selection                                                         |
| -------------- | ----------------------------------------------------------------- |
| Password       | Argon2id, exact input (no trimming)                               |
| Access         | HS512 JWT, default 15 minutes, memory-only client state           |
| Refresh        | Opaque random token, HMAC-SHA256 stored hash, default 7 days      |
| Cookie         | HttpOnly, SameSite Strict, Secure under HTTPS                     |
| Session Expiry | Explicit `expiresAt` check on every protected request and refresh |
| Cleanup        | `deletesAt` TTL; default 30-minute grace after expiry             |
| Rotation       | Atomic compare-and-rotate                                         |
| Logout         | Revoke persisted session, clear cookie                            |

### Implementation Contract

- Adapt Lightning's session model without OTP.
- Use Argon2id without password trimming.
- Enforce normalized unique email and generic invalid-credentials errors.
- Verify JWT subject, session ID, issuer, audience and expiry; restrict algorithm to HS512.
- Use cryptographically random opaque refresh tokens and the approved configurable lifetimes.
- Store only HMAC-SHA256 refresh hashes in MongoDB.
- Registration creates user and session in one `connection.transaction()` using Lightning’s `transactionAsyncLocalStorage` pattern.
- Reuse compatible Lightning models/services with ObjectId references, without OTP; verify transaction rollback on the real replica set.
- Verify active session for each protected request; refresh uses atomic compare-and-rotate and cannot reuse consumed tokens; logout revokes the session and clears cookie.
- Explicitly enforce `expiresAt` for access and refresh; TTL cleanup on `deletesAt` is asynchronous.
- Retain Lightning’s default cleanup grace of 30 minutes after expiration.
- Preserve Unicode names.
- Define/test password validation policy and hashing limits in A01; avoid silently importing Lightning's restrictive regex.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
sequenceDiagram
    participant C as Client
    participant A as Express
    participant D as MongoDB
    C->>A: Register or login
    A->>D: Verify/create user and persist session hash
    A-->>C: Access JWT + HttpOnly refresh cookie
    C->>A: Bearer protected request
    A->>D: Validate active session and owner
    A-->>C: Authorized response
    C->>A: Refresh cookie
    A->>D: Atomic token rotation
    A-->>C: New JWT + cookie
    C->>A: Logout
    A->>D: Revoke session
    A-->>C: Clear cookie, 204
```

- HttpOnly, SameSite=Strict refresh cookie; Secure under HTTPS, explicit configuration for evaluator HTTP.
- Match cookie clearing attributes.
- Explicit allowed origins and credentialed CORS; validate origin on browser cookie-authenticated mutations, including login/registration where cookies are set.
- Rate-limit auth and expensive endpoints, bound request bodies, sanitize errors, and never log passwords, tokens or private text.
- Browser access JWT is memory-only.
- Coalesce refresh requests; do not automatically replay unsafe mutations or started streams.

## 7. Document Lifecycle & Ingestion

### Upload & Input Limits

| Limit                | Initial baseline                              |
| -------------------- | --------------------------------------------- |
| Upload               | Single PDF or UTF-8 TXT, max 20 MiB           |
| PDF pages            | 300                                           |
| Name / description   | 255 / 1000 characters                         |
| Chunks per document  | 1000                                          |
| Concurrent ingestion | 1 per user; bounded server-wide concurrency   |
| Ask question         | 1–2000 characters after whitespace validation |

- Configure provider/ingestion timeouts and bounded retries.
- Select batch sizes, server-wide concurrency and deadlines in the applicable approved AMENDMENT after checking SDK limits.
- Reject oversize content rather than silently dropping it.
- Validate actual PDF signature/structure and UTF-8 text; reject unsupported/malformed/encrypted/unreadable inputs.
- No OCR.
- Original bytes remain request-owned memory only; no storage service, document volume, original viewer/download or reconstruction API.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
stateDiagram-v2
    [*] --> processing: Accepted upload
    processing --> ready: Index acknowledged and conditional activation
    processing --> failed: Error or interrupted ingestion
    ready --> deleting: Owner requests deletion
    failed --> deleting: Owner requests cleanup
    deleting --> deleting: Retry failed cleanup
    deleting --> [*]: All vectors removed, document deleted
```

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
sequenceDiagram
    participant C as Client
    participant A as Express
    participant P as MongoDB
    participant Q as Qdrant
    participant G as Gemini embeddings
    C->>A: Authenticated multipart upload
    A->>P: Create processing document and revision
    A->>A: Parse and chunk
    A->>G: Bounded embedding batches
    G-->>A: Validated vectors
    A->>Q: Upsert and await completion
    A->>P: Conditional processing-to-ready update
    A-->>C: 201 ready metadata
```

### Lifecycle & Failure Contract

| State        | Ask             | Management                                        |
| ------------ | --------------- | ------------------------------------------------- |
| `processing` | No              | Metadata inspection; block conflicting mutations  |
| `ready`      | Yes, owner only | Metadata edit and deletion                        |
| `failed`     | No              | Inspect failure state and delete                  |
| `deleting`   | No              | Retry exact cleanup; block conflicting operations |

- Use synchronous bounded ingestion, not detached work.
- File becomes ready only after all acknowledged indexing and conditional canonical activation.
- On failure, keep `failed` unavailable and compensate exact partial owner/file/revision vectors where writes are safely settled.
- Preserve failed metadata for visibility/deletion; retry cleanup when compensation fails.
- On restart reconcile interrupted processing before serving requests.
- Serialize conflicting mutations in the single process and use guarded atomic MongoDB status/revision updates; reject conflicting processing mutations with `409 FILE_BUSY`.
- Avoid holding MongoDB transactions across external provider calls.
- In-flight upload cannot activate a deleting/removed record.
- This design does not establish distributed locking guarantees.

- Deletion first marks the owned file `deleting`, then removes all its revisions in Qdrant, then removes its canonical document.
- Missing artifacts during retry are safe; cleanup failure returns retryable error and retains deleting state.
- New Ask requests cannot access the deleting file.
- Existing Ask uses a request-start snapshot; cancel/suppress output on local invalidation where feasible; already delivered answers or provider-transmitted content cannot be retracted.
- See RAG skill for indexing, provenance and revision details.

## 8. Authorized Retrieval, Grounding & Citations

### Shared Internal Contract

- The [RAG skill](../../.agents/skills/rag/SKILL.md) is normative for extraction, chunking, vector payloads, paired filters, provider integration, grounding and citation/SSE mechanics.
- This PLAN introduces only one RAG implementation.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
flowchart TD
    A["File Ask: fileId"] --> B["Resolve owned ready file"]
    B --> C["ObjectId string array: one file"]
    P["Future Project Ask"] -.-> D["Resolve owned ready member ObjectIds"]
    D -.-> C
    C --> E["Shared RAG service: authorize canonical active pairs"]
    E --> F["Embed question"]
    F --> G["One filtered dense + BM25 / RRF query"]
    G --> H["Validate result membership"]
    H --> I["Context and source IDs"]
    I --> J["Tool-free grounded generation"]
    J --> K["Validate citations and SSE completion"]
    class A client;
    class B,C,E,F,G,H,I,J,K service;
    class P,D planned;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- `ragService.ask({ userId, fileIds, question, topK, thinkingLevel, operation })` is an internal functional contract.
  - File Ask passes `[fileId]`, K=8.
  - Project Ask will pass resolved project member ObjectId strings, K=12 globally.
  - Neither array nor K is a public request field.
  - Normalize and deduplicate serialized ObjectIds.
  - Query MongoDB via Mongoose with explicit owner and ready predicates.
  - Verify every requested member resolves before invoking AI or Qdrant.
- Resolve owner, readiness and exact active `(file_id, revision_id)` pairs before embedding or searching.
  - Empty scope does not invoke AI or vectors.
  - Qdrant filter is owner AND OR-of-exact-file/revision pairs; validate returned payload membership.
  - No global retrieval then filtering; no per-file ranking/aggregation.
- One collection `document_chunks`, dense cosine, 768 dimensions, owner/file/revision/chunk/page/type/text payload.
  - Canonical IDs are lowercase hexadecimal ObjectId strings; Qdrant point IDs alone are UUIDs.
  - Use keyword indexes for `user_id`, `file_id`, `revision_id`.
  - Add the approved native BM25 text index over existing `text` evidence through explicit setup; startup only verifies compatibility. No additional embedding space or point-payload field.
  - No project ID or authoritative filename in vectors.
  - Preserve embedding model identity, validate existing collection compatibility, do not recreate it on mismatch.
- PDF parsing must preserve physical page provenance and library-extracted wording. The focused A02 replacement accepts imperfect table values/headers; no fabricated reconstruction or general table-fidelity claim.
  - TXT pages null.
  - Shared chunking targets 512 tokens with 64 overlap; use documented token counting and provider-safe limits.
  - Report table/coverage limitations honestly.
  - Use shared embedding space with document/query task types.
- Assign request-local source IDs `S1`, `S2`, etc.; fixed prompt treats document text as untrusted evidence.
  - Generation uses only bounded retrieved context, no tools/memory.
  - Answer supported parts with citations; identify unsupported parts as missing from supplied evidence, without claiming absence from the original document.
  - Abstain when none of the requested information is supported.
  - Model cannot create trusted source metadata.
- Unknown source IDs or invalid citation output prevent successful answered completion.
  - Citation mapping is not a proof of entailment; measure answer and citation correctness separately.
  - Do not add arbitrary score thresholds, reranking or hybrid retrieval without evidence and approval.

### Scope & Ranking Cases

| Input                             | Required Outcome                                              |
| --------------------------------- | ------------------------------------------------------------- |
| Owned ready selected file         | Exact owner/file/active-revision search; up to 8 chunks       |
| Missing or foreign file           | 404 `FILE_NOT_FOUND`; no AI/vector calls                      |
| Owned non-ready file              | 409 `FILE_NOT_READY`; no AI/vector calls                      |
| Empty or invalid internal array   | Fail closed; no provider/vector access                        |
| Duplicate IDs                     | Normalize and deduplicate before authorization                |
| Valid internal multi-file fixture | One global ranking; server-defined limit; no public endpoint  |
| Stale revision / wrong owner      | Excluded before ranking; any out-of-scope result fails closed |
| Partially supported question      | Cited supported answer; acknowledge gaps in supplied evidence |
| No substantive supported answer   | Successful abstention, no citations                           |

### Retrieval Policy & Resource Bounds

- File Top-K = 8; future project Top-K = 12 globally, not per file.
- Use the same exact pre-ranking filter on both global candidate branches and final fusion. Approved A03 supersession: native dense/BM25, equal-weight RRF k=2, 4× final K candidates per branch; retain final K=8/12. Fixed text-index/query parameters belong to the RAG skill.
- Set no arbitrary similarity cutoff in the initial baseline.
- Bound context by the selected model's input budget, including system instructions and question.
- Exclude whole lower-ranked chunks as needed; never silently truncate a cited passage.
- A03 fixes Gemini 3.8 Flash, File MEDIUM/future Project HIGH, provider sizing of complete text with conservative framing margin, 16384 input and 8192 output tokens. The RAG skill owns concrete mechanics; approved live qualification and remaining semantic limitations are recorded in CONTEXT.
- Do not add a retrieval technique to address an unmeasured problem.

## 9. Public API, Fallback & Native SSE

- Target: 12 APIs total — six A01 (including health), five A02 and one A03; no download endpoint.

- All endpoints under `/api`.
- Use camelCase MongoDB fields and public JSON; serialize `_id` as `id` and `project` as `projectId`.
- Qdrant payload keys remain snake_case.
- Authorization is Bearer JWT except public endpoints and refresh-cookie session endpoints.
- Auth/validation/resource failures precede SSE headers.
- Missing and foreign files both return the same non-disclosing 404.

| Method | Endpoint                 | Auth   | Success               |
| ------ | ------------------------ | ------ | --------------------- |
| GET    | `/api/health`            | Public | 200 / 503 unavailable |
| POST   | `/api/auth/register`     | Public | 201 auth response     |
| POST   | `/api/auth/login`        | Public | 200 auth response     |
| GET    | `/api/auth`              | Bearer | 200 user              |
| POST   | `/api/auth/refresh`      | Cookie | 200 auth response     |
| POST   | `/api/auth/logout`       | Cookie | 204                   |
| GET    | `/api/files`             | Bearer | 200 paginated list    |
| POST   | `/api/files`             | Bearer | 201 ready file        |
| GET    | `/api/files/:fileId`     | Bearer | 200 file              |
| PATCH  | `/api/files/:fileId`     | Bearer | 200 file              |
| DELETE | `/api/files/:fileId`     | Bearer | 204                   |
| POST   | `/api/files/:fileId/ask` | Bearer | 200 SSE               |

### 9.1. Health And Authentication

- `GET /api/health`: safe readiness response, no provider calls or sensitive details.
- A01 checks configured MongoDB/Qdrant dependencies; A02 includes vector collection compatibility.
- Example final shape:

```json
{
  "status": "healthy",
  "services": {
    "mongodb": "connected",
    "qdrant": "connected"
  }
}
```

- Return 503 if required dependencies unavailable, with safe status information.

- Registration request `{ "name": "Ryan", "email": "ryan@example.com", "password": "<password>" }`; login request `{ "email": "ryan@example.com", "password": "<password>" }`.
- Strict schemas.
- Register/login/refresh response:

```json
{
  "user": {
    "id": "<user-objectid>",
    "name": "Ryan",
    "email": "ryan@example.com"
  },
  "accessToken": "<jwt>"
}
```

- Set refresh cookie on register/login/refresh.
- GET auth returns only the user object.
- Refresh/logout accept no client-supplied user ID; validate session cookie and origin.
- Logout is idempotent and clears cookies even for already-invalid sessions.
- Do not return refresh tokens or password hashes in JSON.

### 9.2. Files

- Shared public File DTO (serialized ObjectId strings shown as placeholders):

```json
{
  "id": "<file-objectid>",
  "projectId": null,
  "name": "Handbook.pdf",
  "description": "Policies",
  "status": "ready",
  "revisionId": "<revision-objectid>",
  "mimeType": "application/pdf",
  "sizeBytes": 182400,
  "createdAt": "2026-12-11T08:00:00Z",
  "updatedAt": "2026-12-11T08:00:00Z"
}
```

| Operation | Request / semantics                                                                                                                                                                                                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List      | `limit` default 50, range 1–100; `offset` default 0, nonnegative. Filter authenticated owner and null project. Newest first with ObjectId tie-breaker. Response `{ files, total, limit, offset }`. Include lifecycle states for management.                                                     |
| Upload    | Multipart `file` required, `name` and `description` optional. Default name from sanitized original filename. Reject extra fields including `projectId` and `userId`. Return ready DTO only after ingestion; on failure return safe error and refresh list to discover failed record if created. |
| Get       | Validate path ObjectId string; return owned metadata including non-ready states.                                                                                                                                                                                                                |
| Patch     | JSON with `name` and/or `description`, at least one field, no ownership/status/revision/project edits. No re-embedding. Reject conflicting busy/deleting operations.                                                                                                                            |
| Delete    | Owner check, permanent cleanup, 204 only after all artifacts and canonical document removed. Retry a deleting record after cleanup failure.                                                                                                                                                     |

- TXT MIME is `text/plain`; PDF MIME is `application/pdf`.
- User ownership and recovery fields are internal; storage keys do not exist.
- Validate canonical IDs as 24-character hexadecimal ObjectId strings, normalize them to lowercase, and validate request bodies and list pagination at the HTTP boundary.
- Treat original filenames as data, not paths.

### 9.3. Ask And Citation Protocol

- `POST /api/files/:fileId/ask` body `{ "question": "What is the notice period?" }`.
- Reject extra fields including topK, fileIds, userId and history.
- Valid owner/ready scope only; return 409 for owned non-ready file.
- No provider/vector calls on auth/scope rejection.
- On success, stream `Content-Type: text/event-stream`, `Cache-Control: no-cache, no-transform`.

```text
event: delta
data: {"text":"The notice period is 30 days. [S1]"}

event: citations
data: {"citations":[{"sourceId":"S1","fileId":"<file-objectid>","fileName":"Agreement.pdf","revisionId":"<revision-objectid>","chunkId":"<point-uuid>","pageStart":12,"pageEnd":12,"excerpt":"30 days' written notice"}]}

event: done
data: {"status":"answered"}

```

- The eight-field citation DTO and event contract are defined in the RAG skill.
- Abstention uses explanatory delta text, empty citations and `done` with `status: "abstained"`.
- Post-header failures use terminal `error` with `{ error, code }`, never followed by done.
- EOF without successful completion is incomplete.
- The client displays only provisional deltas until citations and done validate.
- Use native fetch POST/ReadableStream, not EventSource.
- Support cancellation/timeout and fragmented UTF-8/SSE.

### 9.4. Error Vocabulary

```json
{ "error": "File not found.", "code": "FILE_NOT_FOUND" }
```

| HTTP | Codes                                                                                  |
| ---- | -------------------------------------------------------------------------------------- |
| 400  | `BAD_REQUEST`                                                                          |
| 401  | `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `ACCESS_TOKEN_EXPIRED`, `REFRESH_TOKEN_INVALID` |
| 403  | `FORBIDDEN` (e.g. disallowed mutation origin; not foreign file existence)              |
| 404  | `FILE_NOT_FOUND`, `NOT_FOUND`                                                          |
| 409  | `EMAIL_ALREADY_EXISTS`, `FILE_NOT_READY`, `FILE_BUSY`                                  |
| 413  | `FILE_TOO_LARGE`                                                                       |
| 415  | `UNSUPPORTED_FILE_TYPE`                                                                |
| 422  | `VALIDATION_ERROR`, `DOCUMENT_EXTRACTION_FAILED`                                       |
| 429  | `RATE_LIMIT_EXCEEDED`                                                                  |
| 500  | `INTERNAL_SERVER_ERROR`                                                                |
| 503  | `SERVICE_UNAVAILABLE`, `FILE_CLEANUP_FAILED`, `AI_PROVIDER_UNAVAILABLE`                |
| 504  | `OPERATION_TIMEOUT`                                                                    |

- Centralize codes/status mapping in `ApiError`.
- Sanitize unexpected MongoDB/Mongoose, filesystem and provider failures; no internal path, raw exception, token, private text or foreign identity in public errors.
- SSE errors reuse safe code/message payloads.

## 10. Browser Routes, State & Session Isolation

```text
client/src/
├── app/
│   ├── layout.tsx / page.tsx / globals.css
│   ├── login/page.tsx                 # Stage 02
│   ├── register/page.tsx              # Stage 02
│   └── files/[fileId]/page.tsx        # Stage 02
├── components/{ui,Auth,Layout,File,Ask}/
├── services/{auth.service.ts,file.service.ts,rag.service.ts,http/}
├── hooks/ / stores/ / providers/
├── validators/ / constants/ / types/ / utils/ / lib/
```

| Route                 | Behavior                                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `/`                   | Protected top-level file workspace after restoration; upload, edit, delete and lifecycle states (Stage 02)         |
| `/login`, `/register` | Accessible credential forms, validation, safe error feedback                                                       |
| `/files/[fileId]`     | Owner-scoped metadata, ready-only question composer, streamed answer, citations, cancellation/retry and abstention |

- Conceptual workspace (not a required pixel design):

```text
+--------------------------------------------------------+
| Scope                       My files         Account   |
|--------------------------------------------------------|
| [Upload PDF/TXT]                                        |
| Handbook.pdf         Ready        [Open] [Actions]     |
| Manual.txt           Failed       [Delete]             |
+--------------------------------------------------------+
| Handbook.pdf                         [Metadata]        |
| Q: What is the notice period?                          |
| A: 30 days' written notice. [S1]                       |
| Source S1: Handbook.pdf — page 12 — excerpt            |
| [Ask a question about this document...]       [Send]    |
+--------------------------------------------------------+
```

- Zustand owns memory-only auth; TanStack Query owns remote file state and mutations; React Hook Form/Zod own forms; local React state/hooks own route-local exchanges.
- Use one shared native Fetch API layer with exact API origin and credential handling.
- Restore auth before private requests; coalesce refresh; cancel/clear queries and chats on logout/account changes; suppress stale response publication.
- Never persist tokens or private query data in browser storage.
- Invalidate only relevant queries after mutations; handle upload waiting/failures clearly.
- Safe Markdown without raw HTML; validate generated links and citation DTOs.
- Canonical IDs are serialized ObjectIds; chunk IDs are Qdrant point UUIDs.
- Keep IDs as strings in the browser; no Mongoose/BSON dependency.
- TXT sources show no page number.
- Independent questions only, no history sent to model.
- Cancel on file/navigation/session change and do not replay on reload.
- Prioritize responsive accessible UI, keyboard/focus behavior and meaningful errors over decoration.

## 11. Configuration & Resource Budgets

- Validate server environment using Zod, fail startup safely for missing/malformed required configuration.
- Introduce variables only when the amendment uses them.
- Commit placeholder examples, never secrets.

| Group     | Variables / meaning                                                                                                                                             |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App       | `NODE_ENV`, `PORT`, `HOST`, `CLIENT_ORIGIN`                                                                                                                     |
| Database  | `MONGODB_URI`                                                                                                                                                   |
| Vectors   | `QDRANT_URL`, `QDRANT_COLLECTION`                                                                                                                               |
| Ingestion | `MAX_FILE_SIZE_MB`, `MAX_PDF_PAGES`, `MAX_DOCUMENT_CHUNKS`, `CHUNK_SIZE`, `CHUNK_OVERLAP`, `MAX_CONCURRENT_INGESTIONS`, `INGESTION_TIMEOUT_MS`, `AI_TIMEOUT_MS` |
| JWT       | `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`, `ACCESS_TOKEN_ISSUER`, `ACCESS_TOKEN_AUDIENCE`                                                                    |
| Session   | `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY`, `REFRESH_TOKEN_COOKIE`, explicit secure-cookie setting                                                          |
| AI        | `GEMINI_API_KEY`, `EMBEDDING_MODEL`, `GENERATION_MODEL`, `EMBEDDING_DIMENSIONS`                                                                                 |
| RAG       | `CHUNK_SIZE`, `CHUNK_OVERLAP`, `MAX_DOCUMENT_CHUNKS`                                                                                                            |
| Limits    | `MAX_CONCURRENT_INGESTIONS`, `INGESTION_TIMEOUT_MS`, `AI_TIMEOUT_MS` and bounded rate/batch settings                                                            |
| Client    | `NEXT_PUBLIC_API_URL=http://localhost:8080/api` for local development                                                                                           |

- Define units consistently (expiry seconds, timeouts milliseconds, size MiB).
- File Top-K=8 is a server constant, not client/config override.
- Project Top-K=12 is implemented in PLAN 02.
- Local host addresses differ from packaged `mongodb`, `qdrant` and server bind `0.0.0.0`; local bind loopback. No original-document volume.
- Validate cookie/origin behavior for the actual HTTP/HTTPS configuration.
- No secrets in `NEXT_PUBLIC_*`.

## 12. Delivery Workstreams & Dependencies

| AMENDMENT | Outcome                                 | Dependency | Runtime Boundary                                      |
| --------- | --------------------------------------- | ---------- | ----------------------------------------------------- |
| 01        | Foundation & Authentication             | None       | Local apps, real MongoDB/Qdrant connectivity          |
| 02        | Document Management & Ingestion         | A01        | Local Express, real stores, approved embeddings       |
| 03        | Shared RAG Pipeline & File Ask          | A02        | Local Express, real retrieval and approved generation |
| 04        | Frontend, Containerization & Acceptance | A03        | Local browser, then packaged full system              |

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif","textColor":"#cdd6f4","mainBkg":"#313244","nodeBorder":"#89b4fa","actorBkg":"#313244","actorBorder":"#89b4fa","actorTextColor":"#cdd6f4","actorLineColor":"#a6adc8","signalColor":"#94e2d5","signalTextColor":"#cdd6f4","labelBoxBkgColor":"#313244","labelBoxBorderColor":"#cba6f7","labelTextColor":"#cdd6f4","loopTextColor":"#cdd6f4","noteBkgColor":"#38362e","noteTextColor":"#cdd6f4","noteBorderColor":"#f9e2af","attributeBackgroundColorOdd":"#313244","attributeBackgroundColorEven":"#45475a"}}}%%
flowchart LR
    A["A01 Foundation/Auth"] --> B["A02 Files/Ingestion"]
    B --> C["A03 Shared RAG/File Ask"]
    C --> D["A04 Frontend/Packaging"]
    D --> E["PLAN 01 acceptance"]
    E --> F["PLAN 02"]
    class A,B,C,D,E,F planned;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- Each arrow requires verified predecessor scope or an explicit approved exception.
- Four cohesive amendments only.
- No new branch or commit without authorization.
- The detailed amendment prompt is prepared separately at its start; do not implement downstream work early.

### AMENDMENT 01 — Foundation & Authentication

- **Objective:** Establish local application foundation, infrastructure-only Compose and authenticated API.
- **Observed State:** Amendment 01 is `IMPLEMENTED & VERIFIED` for the user-approved server-only scope; real MongoDB/native HTTP evidence and the A01.01–A01.07 crosswalk are in [CONTEXT](CONTEXT.md). Local client runtime acceptance is explicitly excluded; prior client static/build evidence is historical. PLAN 01 remains `NOT YET BUILT`.
- **Approved A01 Configuration:** Nodemon watches TypeScript; explicit `db:setup` creates model indexes and startup only verifies them. Development/test may use wildcard origins with credentialed origin reflection and native clients; production requires an exact origin. JWT signing uses unchanged secret text as UTF-8; refresh/cookie key behavior remains unchanged.
- **Approved Local Exception:** User conditionally approved Node 26; Stage 01 passed on Node 26.9.0. This does not change the Node 24 LTS baseline or establish Node 24 execution evidence.

- **Implementation Scope:**
  - Root layout/scripts; local Express and Next.js scaffolding; strict TypeScript.
  - Environment validation, safe errors and security middleware.
  - Infrastructure-only MongoDB/Qdrant Compose and health.
  - Users/sessions models, indexes, authentication and session operations.
- No file models, ingestion, RAG or app Dockerfiles yet.
- Qdrant connectivity only, collection initialization in A02.

- Deliver endpoints: health and five auth endpoints in Section 9.

| ID     | Acceptance                                                                                                                                                                                                    |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01.01 | Strict type checks, unit tests, builds and diff checks pass; local dev entry points work.                                                                                                                     |
| A01.02 | Approved real MongoDB/Qdrant infrastructure starts, is healthy and loopback-bound; replica-set readiness, required indexes and transaction support are verified.                                              |
| A01.03 | Register/login/current-user requests succeed; concurrent duplicate normalized email rejected by unique index; Argon2id hash verified without exposing it; registration/session transaction rollback verified. |
| A01.04 | Invalid credentials/tokens/expired or revoked sessions rejected even before TTL cleanup; ObjectId serialization/validation and rejection of client-supplied identity/query operators verified.                |
| A01.05 | Refresh rotates atomically; replay and concurrent reuse fail; logout invalidates new protected requests and clears cookie.                                                                                    |
| A01.06 | Explicit CORS/origin checks, safe errors, input validation and auth rate limits tested.                                                                                                                       |
| A01.07 | Local native HTTP tests against real MongoDB pass; no secrets or unrelated state modified.                                                                                                                    |

- Completion: verified authentication/backend foundation, no ingestion or RAG.
- Budget estimate 2–3 focused hours; not a guarantee.

### AMENDMENT 02 — Document Management & Ingestion

- **Prerequisite:** A01 verified.
- **Objective:** Owned private documents become reliably indexed and manageable.

- **Implementation Scope:**
  - File model and indexes, five file APIs and memory-only originals.
  - Multipart validation, PDF/TXT parsing and shared chunking.
  - Embedding service, Qdrant collection/indexes and revision-aware upsert.
  - Synchronous ingestion, compensating cleanup and startup reconciliation.
  - List, metadata inspection/edit and deletion.
- No generation, public Ask or project persistence.
- Verify embedding compatibility and approved provider budget before live calls.

- Deliver endpoints: five file endpoints in Section 9 (excluding Ask).

| ID     | Acceptance                                                                                                                                                                                    |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A02.01 | Real HTTP PDF and TXT uploads succeed and return ready metadata; every file project ID is null.                                                                                               |
| A02.02 | Invalid types, malformed/empty/encrypted PDFs, invalid UTF-8, size/page/chunk overflow are safely rejected.                                                                                   |
| A02.03 | Real PDF page provenance and deterministic token-bounded chunking verified under approved table/header limitations; long PDF within limits evaluated.                                         |
| A02.04 | Approved live embedding batch has expected count, finite 768-dimensional vectors, correct ObjectId-string owner/file/revision keyword payload, UUID point IDs and acknowledged indexing.      |
| A02.05 | Partial/uncertain indexing cannot activate; check deadline before activation dispatch and accept exact confirmed ready completion after dispatch. Reconcile interrupted ingestion on restart. |
| A02.06 | Owner-only list/get/patch/delete/upload verified with two users; foreign/missing response indistinguishable; invalid ObjectIds and injected query/update operators rejected.                  |
| A02.07 | Metadata updates leave revision/vector identity unchanged; original bytes are neither persisted nor retrievable.                                                                              |
| A02.08 | Delete removes all owned revisions, then canonical document; failed cleanup remains unavailable and retryable.                                                                                |
| A02.09 | Ready documents survive restart; test fixture cleanup verified without changing unrelated data.                                                                                               |

- Completion: verified upload-to-vector-index and file lifecycle.
- Budget estimate 3 hours; parser and provider throughput are major risks.

### AMENDMENT 03 — Shared RAG Pipeline & File Ask

- **Prerequisite:** Separately reviewed successful A02 Stage 01 permits A03 Stage 01 only. Combined A02/A03 Stage 02 requires separate approval and independent ledgers.
- **Objective:** Complete one shared scoped retrieval/generation pipeline and expose single-file Ask.

- **Implementation Scope:**
  - Authorized ObjectId-array resolver and paired active-revision filters.
  - Query embeddings and global dense/BM25 fusion ranking.
  - Bounded context, source mapping and lightweight generation.
  - Abstention, citations, SSE and cancellation.
- No public multi-file or project endpoints; no new retrieval techniques.
- Use approved `gemini-3.8-flash` with MEDIUM thinking for File Ask; confirm account and live compatibility before separately approved integration.

- Deliver endpoint: `POST /api/files/:fileId/ask`.

| ID     | Acceptance                                                                                                                                                            |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A03.01 | Answerable questions retrieve relevant chunks and produce supported cited answers; file top-K <=8.                                                                    |
| A03.02 | Internal array resolver works with multiple owned ready files using one global ranking, not per-file K; duplicate IDs deduplicated.                                   |
| A03.03 | Empty, foreign, missing, non-ready and invalid scopes fail safely; unauthorized requests invoke no AI/vector operation.                                               |
| A03.04 | Real Qdrant adversarial fixture proves unauthorized/out-of-scope/stale revision chunks excluded before ranking even when more similar; returned membership validated. |
| A03.05 | Eight-field citations resolve trusted metadata; TXT page null; unknown/malformed citations cannot complete successfully.                                              |
| A03.06 | No-evidence and unanswerable questions abstain; document injection fixtures evaluated with model tool-free.                                                           |
| A03.07 | Native HTTP SSE event order/framing, cancellation, provider error/timeout and EOF failure behavior verified.                                                          |
| A03.08 | Deleted content unavailable to new Ask; no new requests use stale or failed revisions.                                                                                |
| A03.09 | Real stores and approved live embedding/generation calls exercised; semantic results/limitations recorded.                                                            |

- Completion: verified backend single-file RAG with tested multi-file internal primitive.
- Budget estimate 3 hours.

### AMENDMENT 04 — Frontend, Containerization & Acceptance

- **Prerequisite:** A03 verified.
- **Objective:** Deliver complete usable product, then package and verify the whole PLAN.

- **Implementation Scope:**
  - Frontend routes, auth restoration and refresh coordination.
  - File workspace, file operations, chat/SSE and citations.
  - Accessibility, responsive layout and error/loading states.
  - Local browser acceptance and production Dockerfiles/Compose extension.
  - Isolated packaged integration and browser regression.
  - README setup baseline and PLAN evidence.
- No projects or replacement yet.
- Follow [Amendment 04](AMENDMENTS/04_FRONTEND_CONTAINERIZATION_AND_ACCEPTANCE.md): Stage 01 foundation/deterministic checks only → STOP; Stage 02 functional MVP/native browser → STOP; optional 02B by explicit decision; Stage 03A packaging/local checks → STOP; separately approved Stage 03B Docker/final-container acceptance → STOP. Each successor requires separate approval.
- No standalone `/files` page; `/` owns the workspace. Domain services are invoked by hooks through the shared native `useFetch` request.
- Stage 03 tests the actual final application containers with protected existing Scope services and ledgered fixtures; no redundant temporary deployment. No application containerization before Stage 03.

| ID     | Acceptance                                                                                                                                                                  |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A04.01 | New user registers/logs in through local browser, session restores on reload, logout succeeds.                                                                              |
| A04.02 | Upload PDF/TXT, inspect metadata, edit and delete; loading/failed/deleting/empty states handled.                                                                            |
| A04.03 | File chat streams live grounded answers, renders valid citations and abstention; invalid/incomplete streams clearly fail.                                                   |
| A04.04 | Navigation/cancel/account switching retires streams and clears old caches; no implicit replay or previous-user exposure.                                                    |
| A04.05 | Direct route loads, expired sessions, malformed SSE, keyboard/accessibility and basic responsive behavior tested.                                                           |
| A04.06 | Production server/client builds, Docker images and resolved Compose config pass; correct browser API origin and datastore volumes; isolated packaged startup command works. |
| A04.07 | Production browser + native HTTP + real stores + approved live provider complete register→upload→Ask→citations→delete→logout workflow.                                      |
| A04.08 | Prior backend/auth/lifecycle/security regressions pass; isolated data cleaned without modifying dev state.                                                                  |
| A04.09 | Required checks, failures, limitations, README setup and CONTEXT/MANUAL reproducibility recorded accurately.                                                                |

- Completion: PLAN 01 verified only after all required acceptance passes.
- Budget estimate 2–3 hours plus contingency; final PLAN 02 submission repeats relevant packaged checks.

## 13. Verification Strategy & Evidence

| Check                             | A01          | A02   | A03    | A04        |
| --------------------------------- | ------------ | ----- | ------ | ---------- |
| Unit/type/build/diff checks       | Yes          | Yes   | Yes    | Yes        |
| Native local HTTP + real MongoDB  | Yes          | Yes   | Yes    | Yes        |
| Real Qdrant                       | Connectivity | Index | Search | Regression |
| Live embeddings (approved)        | —            | Yes   | Yes    | Yes        |
| Live generation (approved)        | —            | —     | Yes    | Yes        |
| Local browser                     | —            | —     | —      | Yes        |
| Application images + packaged E2E | —            | —     | —      | Yes        |

- Stage 01: implement current approved scope and run non-destructive local unit/type/build/format/diff checks.
- Stop after the authorized stage and assess its own acceptance. A04 Stage 01 may be `IMPLEMENTED & VERIFIED` for deterministic foundation scope alone; A04 and PLAN remain `NOT YET BUILT` while mandatory UI/packaging deliverables are absent.
- Stage 02: separate explicit approval for real infrastructure, schema/index changes, provider budget, browser/runtime checks and any allowed cleanup.
- A01–A03 may be marked `IMPLEMENTED & VERIFIED` for their scoped local-runtime evidence; not packaged evidence.
- A04 requires separately approved native browser and final-container packaged acceptance under its three mandatory stages and optional 02B.
- PLAN status is assessed independently; failed/blocked/unrun checks are never passes.

### 13.1. Evaluation Fixtures & Metrics

- Use synthetic, public or explicitly approved fixtures:
  - Handbook, agreement, financial table PDF and long technical PDF.
  - UTF-8 TXT and conflicting documents across users/scopes.
  - Stale revisions, malicious document instructions and unreadable/scanned PDF.
- At least 20 planned semantic questions: 6 direct, 4 table, 3 multi-passage, 4 unanswerable, 3 injection scenarios.
- Separate deterministic authorization/lifecycle tests.
- Run within approved provider budget; if insufficient, report missing cases rather than claiming completion.

- Record expected evidence and retrieval Hit@8.
- Assess answer, citation, abstention and table correctness.
- Measure ingestion time, first-token latency and total duration; record failures.
- Cross-user/out-of-scope/stale retrieval and fabricated citation metadata have zero tolerance.
- Measure semantic quality honestly; no universal accuracy claim.
- A04 includes live end-to-end and regression evidence; do not confuse deterministic stubs, real stores, native HTTP, live providers and packaged browser runs.

### 13.2. Evidence & Repository Workflow

- `CONTEXT.md`: chronological changes, decisions, actual commands/results, failures, skipped checks, approval, scope and status.
  - Preserve failed evidence and subsequent corrections.
  - Record a real AI mistake and detection/correction if encountered; never manufacture it.
- `MANUAL.md`: repeatable setup, approved commands, environment requirements, expected outcomes, safe fixture cleanup and troubleshooting. Not proof of fresh execution.
- `README.md`: setup/run command, architecture, decisions/trade-offs, deferred capabilities, risk/retention limitations.
  - Final submission adds repository history, AI instructions/prompts and short demo including decision defense.
- Inspect Git branch/status/diff before work.
  - One branch per PLAN and one meaningful verified-amendment commit when authorized.
  - No branch/commit/push/merge/reset/force or destructive operation without explicit permission.
  - Preserve unrelated edits and data.

## 14. PLAN Acceptance Criteria, Risks & Decision Ledger

### PLAN Acceptance Crosswalk

| ID  | Completion Criterion                                           | Required Evidence |
| --- | -------------------------------------------------------------- | ----------------- |
| P01 | Local foundation, replica-set and indexes                      | A01.01–A01.02     |
| P02 | Auth, session rotation, expiration and logout                  | A01.03–A01.07     |
| P03 | PDF/TXT ingestion, pages, tables, vectors and limits           | A02.01–A02.04     |
| P04 | Safe file lifecycle, cleanup and isolation                     | A02.05–A02.09     |
| P05 | Shared array scope, exact paired filters and global Top-K      | A03.01–A03.04     |
| P06 | Grounded citations, abstention, injection and SSE              | A03.05–A03.09     |
| P07 | Complete authenticated browser workflows and session isolation | A04.01–A04.05     |
| P08 | Packaged startup, real-provider E2E and regressions            | A04.06–A04.08     |
| P09 | Accurate reproducible evidence and README baseline             | A04.09            |

- Evaluate each crosswalk against the underlying recorded acceptance criteria.
- A missing or failed requirement remains outstanding unless explicitly revised and approved.
- No new test execution is implied by this crosswalk.

### Risks & Mitigations

| Risk                                                      | Treatment                                                                                                                                            |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Generation model/account availability                     | Approved `gemini-3.8-flash`; actual account access/privacy/billing remain Stage 02 evidence.                                                         |
| Embedding model availability and provider privacy/billing | Confirm before A02 live calls; synthetic documents until private data use approved.                                                                  |
| PDF tables, scans and extraction coverage                 | Representative fixtures; unsupported scans rejected; document limits, do not claim full fidelity.                                                    |
| Large documents and timeouts                              | Bounded batches/concurrency/input budgets; evaluate long PDFs.                                                                                       |
| Cross-store partial failure                               | Canonical state gate, exact cleanup, retryable deleting, reconciliation.                                                                             |
| Prompt injection and unsupported claims                   | Tool-free grounded prompt, trusted citations, adversarial tests; residual risk remains.                                                              |
| Compose/production origin and cookies                     | Validate isolated packaged config and local HTTP/HTTPS differences in A04.                                                                           |
| Deadline                                                  | Approximately 10–12 focused hours for PLAN 01 is an estimate; reduce optional polish before safety/acceptance. Report any scope change for approval. |

### Decision Ledger

| Decision                                          | State         | Selection / Treatment                                          |
| ------------------------------------------------- | ------------- | -------------------------------------------------------------- |
| Canonical Database / ODM                          | `LOCKED`      | MongoDB Atlas Local 8.0 + Mongoose                             |
| Canonical Identity                                | `LOCKED`      | ObjectIds; Qdrant point UUIDs only                             |
| Backend / Client                                  | `LOCKED`      | Express/TypeScript; Next.js/Tailwind                           |
| Document Formats                                  | `LOCKED`      | PDF and UTF-8 TXT                                              |
| Retrieval                                         | `LOCKED`      | Native dense/BM25 RRF; exact paired filters; final K=8/12      |
| Embedding                                         | `LOCKED`      | `gemini-embedding-001`, 768 dimensions; verify before live use |
| Chunking                                          | `LOCKED`      | 512/64 token targets; evaluate                                 |
| Generation Model                                  | `LOCKED`      | `gemini-3.8-flash`; account/live qualification remains OPEN    |
| Concrete Provider Batch / Deadline / Input Budget | `PROVISIONAL` | Resolve in applicable amendment within approved bounds         |
| Development                                       | `LOCKED`      | Local apps, Docker infrastructure; application images in A04   |
| Previous Persistence                              | `SUPERSEDED`  | PostgreSQL / pg and canonical UUID contracts                   |

## 15. Completion Gate & PLAN 02 Handoff

- Exit requires independently verified completion of Section 14:
  - Authentication, file lifecycle and PDF/TXT extraction/indexing.
  - Shared array-based scoped retrieval, file Top-K 8.
  - Grounded streaming, citations and abstention.
  - Browser workflow, real provider/store evidence and packaged startup.
- Record every acceptance outcome; no implied verification from documentation alone.

- PLAN 02 introduces:
  - Projects with ObjectId, owner, name and description.
  - Direct member files with nullable ObjectId project reference; services enforce existence and ownership.
  - Project Top-K 12 through the shared RAG service.
  - Document replacement through staged revision and active-revision switch.
  - Final submission regression and demo.
- No project membership data in Qdrant.
- File movement remains future.
- Do not start PLAN 02 until PLAN 01 acceptance or an explicit approved revised plan.

- **Initial state:** `NOT YET BUILT`.
- No implementation, tests, provider calls, infrastructure operations or repository changes are claimed by this specification.

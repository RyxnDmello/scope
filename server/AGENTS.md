# Scope — Server Engineering Standards

## Current PLAN 02 A05 Server Preservation Boundary — 2026-12-14

- Owner approved [A05](../prompts/PLAN_02/AMENDMENTS/05_UI_REFINEMENT_FINAL_ACCEPTANCE_AND_SUBMISSION.md) Stage 01 presentation only. Server implementation, tests, scripts, manifests and infrastructure configuration remain unchanged; this paragraph reconciles stage authority only.
- Preserve independently verified auth, lifecycle, replacement, exact paired retrieval, D14, SSE and citation contracts. External frontend skills cannot override them. No runtime authority carries forward from A04.
- Native 02A requires fresh exact targets, source/build identity, guarded budget, synthetic fixtures, controlled faults, cleanup and restoration approval. Existing A04 coordinator is pinned to an earlier checkpoint and is not a runnable A05 campaign without separately reviewed adaptation. Packaging/02C and final closure remain separately gated. See [current evidence](../prompts/PLAN_02/CONTEXT.md#a05-stage-01--2026-12-14).

## Current PLAN 02 A04 Integration Boundary — 2026-12-13

- Owner approved [A04](../prompts/PLAN_02/AMENDMENTS/04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md) complete client MVP, deterministic Stage 01 and separately approved native Stage 02. Stages 01/02 are FINISHED; A04 and functional MVP UI IMPLEMENTED & VERIFIED for all mandatory native acceptance. P07 PASS, P08–P10 NOT RUN; PLAN 02 NOT YET BUILT. Checkpoint 05 reached; STOP for owner review and separate commit/A05 approval. Current runtime authority is exhausted.
- A01–A03 / P01–P06 independently IMPLEMENTED & VERIFIED. No production server API/model/auth/retrieval/replacement change is authorized or needed. Client exact-pair snapshots do not replace server authorization or hidden recovery eligibility.
- Stage 01 may add guarded acceptance-only assets/observers, offline fixture qualification and deterministic regression. No Docker CLI, live stores/provider, native application startup, Git mutation or README.
- Stage 02 must identify actual targets, native processes, existing store transitions, fresh budgets/privacy, controlled faults, exact journal/cleanup and restoration before GO. Existing application containers stay stopped; no image build/recreation.
- A04 full native acceptance reaches Checkpoint 05; A05 separately owns polish and comprehensive final Linux container acceptance/startup/submission. PLAN 01 packaging references below remain historical.
- Actual native results, controlled/live distinctions, exact cleanup and preservation/restoration PASS: [CONTEXT](../prompts/PLAN_02/CONTEXT.md#a04-stage-02--2026-12-13), [MANUAL](../prompts/PLAN_02/MANUAL.md#a04-stage-02-actual-native-reproduction). All four original containers stopped; no continuing service/provider or Git authorization.

## Historical A03 Native Checkpoint 04

- A03 Stage 02 FINISHED / IMPLEMENTED & VERIFIED; eight full acceptance PASS. Native current compiled app, real stores/auth/multipart/SSE, sixteen paid semantic/regression cases and controlled lifecycle/acknowledgement/recovery/concurrency evidence passed. [CONTEXT](../prompts/PLAN_02/CONTEXT.md#a03-stage-02--2026-12-13) preserves failed harness checks and corrected reruns.
- Production behavior is unchanged after final Stage 01 source: same exact delete-first contract and shared timestamp-fenced ingestion. New Stage 02 utilities are acceptance-only, explicit-live/IPC gated, pre-dispatch journaled and capped; the six historical utilities remain unchanged.
- All fixtures exactly absent; unrelated data/configuration/images/resources preserved; all four existing containers restored stopped. No image build/recreation, client source, README, A04 or Git mutation. P01–P06 PASS; PLAN 02 NOT YET BUILT.
- STOP at Checkpoint 04; runtime approval is complete. Owner review, separate commit authorization and explicit A04 Stage 01 approval required. Historical local/Checkpoint 03 records below remain dated evidence.

## Historical PLAN 02 A03 Local Boundary

- A03 Stage 01: FINISHED / IMPLEMENTED & VERIFIED within deterministic/local scope (8/8 local PASS). A03: IMPLEMENTED, UNVERIFIED; Stage 02 NOT RUN.
- A03 adds protected `PATCH /api/files/:fileId/replace`; strict path, empty query and one multipart file with no text fields. Existing ten-field File DTO, HTTP 200 only after confirmed ready, and existing error codes apply. Metadata PATCH and CORS policy are unchanged.
- Inexpensive owner/parent/eligibility inspection precedes buffering. Full bytes validate before the shared owner/file mutation lock; canonical state is revalidated under that lock. Reuse one upload limiter/lease/deadline across root/member/replacement routes.
- Only revision/MIME/size lose schema immutability. Initial creation and guarded replacement rotation are their only production writers; owner/membership remain immutable. No index/migration/dependency change.
- Exact fenced transition confirms processing R1, exact R1 deletion completes, then a read-only owner/file count proves all-file absence. Only then rotate once and confirm processing R2. Replacement transitions use observed updatedAt plus a monotonic next timestamp to prevent stale retry-cycle matches.
- Shared `ingestion/processRevision.ts` owns parsing, embeddings, durable upsert marker, compensation and ready activation. New-file creation/reservation stays in ingest; project reservation ambiguity cannot enter processing compensation ownership. Shared marker/activation/failure writes also match and monotonically advance updatedAt to fence later same-revision retries.
- Cleanup failure retains unavailable R1; interrupted rotation retains the actual managed pointer. Unknown R2 upsert completion remains quarantined; count cannot clear it. Confirmed ready survives late deadline/lost acknowledgement. Startup recovery retains its exact-pointer/global bound and adds timestamp fencing; permanent all-file deletion is unchanged.
- Replacement occupies the existing project slot. Ask uses current eligible exact pairs and existing rechecks; no retrospective erasure or distributed atomicity. Client consumption remains deferred.
- See [A03 evidence](../prompts/PLAN_02/CONTEXT.md#a03-stage-01--2026-12-13) and [reproduction](../prompts/PLAN_02/MANUAL.md#a03-stage-01-local-reproduction). Full A03/Checkpoint 04 requires separately approved native Stage 02. No live operations, app images, Git mutations or client source changes in Stage 01.

## Historical PLAN 02 A01/A02 Boundary

- A01/A02 are independently IMPLEMENTED & VERIFIED after owner-approved combined Stage 02. Real native HTTP/SSE, MongoDB transactions/recovery, Qdrant isolation and paid synthetic semantics passed. [CONTEXT](../prompts/PLAN_02/CONTEXT.md#combined-a01a02-stage-02--2026-12-13) separates historical deterministic, new real-runtime and controlled-fault evidence. PLAN 02 remains NOT YET BUILT.
- Project model: immutable owner, trimmed name 1–255, description default empty/max 1000, timestamps, duplicate names allowed, index `{ user: 1, createdAt: -1, _id: -1 }`. Setup is explicit/additive; startup checks indexes without creating them.
- Private `/api/projects` CRUD/list and `/:projectId/files` list/upload use existing auth, Origin, strict validation and shared upload budgets. Public Project DTO is id/name/description/createdAt/updatedAt; page is projects/total/limit/offset, limit 50 default (1–100), offset nonnegative.
- File membership is immutable explicit null or Project ObjectId; DTO serializes projectId as null/string. Root files stay null-only. Individual GET/PATCH/DELETE validates canonical membership and parent ownership; mutation predicates retain observed membership/revision/status/recovery.
- Nonempty deletion, capacity 20 and busy parent return `PROJECT_NOT_EMPTY`, `PROJECT_CAPACITY_REACHED`, `PROJECT_BUSY` (409); missing/foreign uses `PROJECT_NOT_FOUND` (404). Malformed input remains 422; inconsistent internal membership fails safely.
- All canonical children count. Shared parent lock and short transaction perform a real monotonic updatedAt write plus child creation; IDs stay stable on callback retries. Empty deletion conflicts on the same parent. Confirm commit state before provider work; ambiguous absence never authorizes fresh-ID retries or broad cleanup. Single-server MVP only.
- Reconciliation spans both memberships with the global 100-record bound and exact parent validation. Unknown remote writes remain quarantined. No project vector payload/index field or provider/model/ranking/SSE contract changed.
- File Ask selects exactly one owned standalone/member file, validating explicit membership and owned parent. Project Ask selects complete eligible membership, bounded to 21 rows to detect overflow plus an owner-consistency guard. Empty eligible scope is `PROJECT_NOT_READY` (409); inconsistent scope is safe 503.
- Server-only File/Project selector and frozen owner/parent/file/membership/revision/MIME snapshot drive one shared RAG path. Policy is File K=8/MEDIUM or Project K=12/HIGH; one member does not change project policy. Recheck selected identities after embedding, before every evidence count, before generation and completion; never expand to new members.
- Both Ask routes share attempt/concurrency maps and one lease-owned SSE adapter. Citation DTO stays eight fields; only actual Project source maps may reach S12. Client consumers stay null-only/S1–S8 until A04/A05. A03 replacement was deferred at that historical checkpoint; see current local boundary.
- STOP at Checkpoint 03. Fixtures are absent and preservation passed; all four existing containers are stopped as approved. The explicit-opt-in acceptance scripts are isolated from app imports/builds/tests and add no production endpoints. No further runtime operation, Git mutation, client source edit or A03 is authorized. [Reproduction](../prompts/PLAN_02/MANUAL.md#combined-stage-02-native-runtime-reproduction) requires a new approved campaign.

## Current Packaging Policy — 2026-12-13

- Follow the [root Stage 03 policy](../AGENTS.md#historical-plan-01-stage-03-policy--2026-12-13): 03A preserved its local-only restriction; separately owner-approved 03B is FINISHED / IMPLEMENTED & VERIFIED. Final Linux Node 24/native dependencies, readiness, packaged provider/browser, persistence and exact cleanup passed. The historical closure STOP is superseded by the completed combined Stage 02 boundary above; Git actions remain unauthorized.
- Stage 02B remains DEFERRED until after 03B, not a prerequisite. Reuse final application containers and existing protected Scope infrastructure/volumes with ledgered fixtures.
- Dockerfile cosmetics follow the [root Dockerfile conventions](../AGENTS.md#dockerfile-cosmetic-conventions).
- Host initialization is explicit. Packaging retains existing public contracts and private environments; see [PLAN 01 MANUAL](../prompts/PLAN_01/MANUAL.md#amendment-04-stage-03a--packaging-and-local-reproduction) for commands.

- Scoped engineering instructions for `server/**`.
- Inherit [Root AGENTS](../AGENTS.md); these instructions specialize its contracts.
- Own canonical application state, authentication, file lifecycle and the authorized RAG integration boundary.
- Amendment 01 foundation/auth retains `IMPLEMENTED & VERIFIED` under its historical server-only boundary. A04 later verified mandatory client/packaged boundaries; A04 and PLAN 01 are now IMPLEMENTED & VERIFIED.
- Amendment 02 is `IMPLEMENTED & VERIFIED` for approved native server Stage 02 acceptance. Real ingestion, lifecycle faults, restart persistence, cleanup and preservation passed under the accepted extraction limitations and activation rule.
- Amendment 03 is `IMPLEMENTED & VERIFIED` for approved native server Stage 02. Native dense/BM25 fusion resolved M03; unchanged semantic cases, authorized ranking, live generation, native SSE/cancellation, restart and cleanup passed. See PLAN 01 CONTEXT/MANUAL for historical failures, independent ledgers and limitations. A04 Stages 01/02 foundation and native browser acceptance passed with existing backend contracts; the isolated campaign harness adds no production behavior. Stage 03B final-container acceptance subsequently passed under explicit owner approval; see the current packaging policy and PLAN 01 evidence.
- Local commands: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:import`, `npm run format:check`. See PLAN 01 MANUAL for configuration and runtime limitations.

---

## 0. Document Role & Instruction Hierarchy

### Authority

| Task           | Required Reading Order                                                                        |
| -------------- | --------------------------------------------------------------------------------------------- |
| Server         | Root AGENTS → Server AGENTS                                                                   |
| Server + RAG   | Root AGENTS → Server AGENTS → [RAG Skill](../.agents/skills/rag/SKILL.md)                     |
| Cross-Boundary | Root AGENTS → Server AGENTS → [Client AGENTS](../client/AGENTS.md) → RAG Skill, if applicable |

- Read the approved [PLAN 02](../prompts/PLAN_02/PLAN_02.md) and current AMENDMENT before implementation.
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
| File Management | Memory-only uploads, metadata and index deletion                       |
| Ingestion       | PDF/TXT validation, extraction, chunking, embedding and indexing       |
| File Ask        | Exact owned, ready file scope; grounded SSE and trusted citations      |
| Project Ask     | Future owned project membership resolution; reuse the same RAG service |
| Replacement     | A03 verified delete-first revision lifecycle                           |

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

| PLAN    | Server Destination                              | Initial Status           |
| ------- | ----------------------------------------------- | ------------------------ |
| PLAN 01 | Authenticated Single-File RAG                   | `IMPLEMENTED & VERIFIED` |
| PLAN 02 | Projects, Project Ask, Replacement & Submission | `NOT YET BUILT`          |

### PLAN 01 Integration Gates

| AMENDMENT | Server Deliverable                                        | Required Runtime Boundary                                 |
| --------- | --------------------------------------------------------- | --------------------------------------------------------- |
| 01        | Application foundation, MongoDB models, auth and sessions | Native HTTP, real MongoDB, Qdrant connectivity            |
| 02        | File management and index-only ingestion                  | Native HTTP, real stores, approved live embeddings        |
| 03        | Shared RAG service and single-file Ask                    | Real filtered retrieval, approved live generation and SSE |
| 04        | Packaging and integrated application acceptance           | Production images, real stores and browser workflow       |

- Use root status vocabulary; keep observed progress in CONTEXT.
- Verify a server contract before dependent client integration.
- A01–A03 use local Express against Docker-hosted infrastructure.
- A04 Stage 03 introduces the server Dockerfile and final-container packaged checks under separate approval; Stage 01 is client foundation/deterministic regression only. Preserve the existing public API, setup and runtime contracts.
- No project collection, project API, file movement or replacement implementation in PLAN 01.
- Do not introduce OCR, other formats, workers, Redis or reranking without approval. A03's approved native dense/BM25 fusion supersedes the earlier dense-only policy; the RAG skill owns fixed parameters and additive index requirements.

---

## 3. Architecture & Data Flow

### Technology Stack

| Area                  | Approved Selection                                                                         | Role                                         |
| --------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------- |
| Runtime               | Node.js 24 LTS, npm                                                                        | Runtime and reproducible dependencies        |
| Language / Framework  | Strict TypeScript, Express 5                                                               | HTTP application                             |
| Canonical Persistence | MongoDB Atlas Local 8.0, `mongoose`                                                        | Models, indexes, queries and transactions    |
| Vector Persistence    | Qdrant, `@qdrant/js-client-rest`                                                           | Dense cosine and native BM25 fusion          |
| Parsing               | `pdf-parse` 2.4.5 / native TXT / `@langchain/textsplitters` 1.0.2 / pinned `Xenova/gpt-4o` | Library extraction and token chunking        |
| AI                    | `@google/genai`                                                                            | Embedding and lightweight Flash generation   |
| Validation            | Zod                                                                                        | Environment, HTTP and integration boundaries |
| Credentials           | `jose`, `argon2`, `node:crypto`, `cookie-parser`                                           | JWT, password hash, refresh and cookies      |
| Dates                 | `date-fns`                                                                                 | Session expiry calculations                  |
| HTTP Security         | `helmet`, `cors`, `express-rate-limit`, `multer`                                           | Headers, origins, abuse limits and uploads   |
| Tooling               | `tsx`, Prettier, Vitest, Supertest                                                         | Development, formatting and testing          |

- Install only approved dependencies required by the active AMENDMENT.
- Verify installed API versions and Node compatibility; commit the npm lockfile.
- Approved generation model: `gemini-3.8-flash`, File MEDIUM and Project HIGH. Native SDK/provider compatibility passed approved Stage 02; paid/privacy settings were user-attested, invoice billing was not audited. Future runtime calls still require applicable target/budget approval.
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
    S --> V["Vector / RAG Services"]
    V --> Q[("Qdrant — Derived")]
    V --> AI["Gemini API"]
    CT --> RESP["JSON / Binary / SSE"]
    class C,RESP client;
    class R,M,CT,S,MD,V service;
    class DB,Q storage;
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

### 5.1. General Engineering Principles

- Write clean, readable, explicit and consistently organized TypeScript.
- Prioritize correctness, maintainability and simplicity over brevity or clever abstractions.
- Follow the established MVC architecture and functional service organization.
- Treat this section as the authoritative reference for server-side cosmetic coding conventions.
  - The examples provided here are sufficient for understanding and applying the required style.
  - Do not inspect external repositories solely to determine cosmetic coding conventions.
  - Examples illustrate coding style and organization; they do not supersede approved technical contracts.
- Preserve existing implementation behaviour when performing cosmetic alignment.
- Apply these conventions to newly introduced and modified code.
  - Leave already compliant code untouched.
  - Do not perform unrelated formatting sweeps.
  - Preserve existing user modifications.
- Use Prettier for mechanical formatting and these conventions for semantic code organization.

### 5.2. Naming & Exports

| Category              | Convention                         | Example                         |
| --------------------- | ---------------------------------- | ------------------------------- |
| Layer Directory       | Lowercase plural                   | `controllers/`, `models/`       |
| Domain File           | Singular domain + layer suffix     | `file.controller.ts`            |
| Configuration File    | Domain + `.config.ts`              | `mongo.config.ts`               |
| Middleware File       | Responsibility + `.middleware.ts`  | `authorize.middleware.ts`       |
| Validator File        | Operation + `.validator.ts`        | `upload.validator.ts`           |
| Service Aggregator    | Domain + `.service.ts`             | `file.service.ts`               |
| Service Operation     | camelCase                          | `resolveScope.ts`               |
| Controller Export     | Named, underscore-prefixed         | `_upload`, `_login`             |
| Model                 | PascalCase                         | `User`, `File`, `Session`       |
| Error Class           | PascalCase                         | `ApiError`, `MongooseError`     |
| Variables / Functions | camelCase                          | `refreshToken`, `createSession` |
| Types / Interfaces    | PascalCase                         | `SessionSchema`, `FileStatus`   |
| Constants / Env Keys  | UPPER_SNAKE_CASE                   | `FILE_TOP_K`                    |
| Test File             | Descriptive camelCase + `.test.ts` | `sessionRefresh.test.ts`        |
| Database Result       | Descriptive `db`-prefixed name     | `dbUser`, `dbFile`, `dbSession` |

- Prefer descriptive names that communicate responsibility.
- Avoid ambiguous abbreviations unless they are established domain terminology.
- Prefer names such as `result`, `data`, `dbFile`, `chunks` and `payload` when their surrounding context makes their meaning clear.
- Use plural names for collections and singular names for individual entities.
- Use predicate names beginning with `is`, `has`, `can` or `should` where appropriate.
- Preserve framework and tooling-required filename exceptions.
- Do not rename established identifiers solely for cosmetic consistency.

#### Export Conventions

| Declaration                  | Export Style                                      |
| ---------------------------- | ------------------------------------------------- |
| Individual Service Operation | Default export                                    |
| Service Aggregator           | Default-exported object                           |
| Mongoose Model               | Default export                                    |
| Controller Handler           | Named export                                      |
| Router                       | Default export                                    |
| Primary Middleware           | Default export                                    |
| Primary Validator            | Default export                                    |
| Shared Types / Interfaces    | Named export                                      |
| Shared Utilities             | Named exports where appropriate                   |
| Error Class                  | Default export when primary module responsibility |

Prefer a named declaration followed by a standalone default export.

```ts
const resolveScope = async (userId: string) => {
  // Implementation.
};

export default resolveScope;
```

Avoid anonymous default-exported functions.

```ts
// Avoid.
export default async (userId: string) => {
  // Implementation.
};
```

### 5.3. Mechanical Formatting

| Property               | Requirement   |
| ---------------------- | ------------- |
| Indentation            | Two spaces    |
| Tabs                   | Disabled      |
| Quotes                 | Double quotes |
| Semicolons             | Required      |
| Trailing Commas        | Enabled       |
| Line Endings           | LF            |
| Print Width            | 80 characters |
| Arrow Parameters       | Parenthesized |
| Object Bracket Spacing | Enabled       |
| Final Newline          | Required      |

The expected Prettier configuration is equivalent to:

```json
{
  "tabWidth": 2,
  "useTabs": false,
  "singleQuote": false,
  "semi": true,
  "trailingComma": "all",
  "endOfLine": "lf",
  "printWidth": 80,
  "arrowParens": "always",
  "bracketSpacing": true
}
```

- Use existing formatter configuration and package scripts.
- Do not introduce additional formatting dependencies.
- Respect generated files and formatter-managed line wrapping.
- Do not manually force line breaks that the configured formatter consistently removes.
- Exclude dependencies, generated output, build artifacts and unrelated files from formatting operations.

### 5.4. Imports & Module Resolution

#### Import Grouping

Organize imports by architectural responsibility, not as one alphabetically sorted block.

Use the following broad ordering:

1. Node.js built-in modules.
2. Third-party dependencies.
3. Internal application modules grouped by responsibility.

Internal groups commonly include:

- Configuration.
- Constants.
- Models.
- Services.
- Controllers.
- Middleware.
- Routes.
- Validators.
- Types.
- Utilities.
- Errors.
- Same-domain relative modules.

Internal group ordering may follow the module's primary responsibility and dependency relationships.

- Separate distinct logical import groups using exactly one blank line.
- Keep related imports together without blank lines.
- Do not place a blank line between every individual import.
- Do not alphabetically sort unrelated architectural groups.
- Keep imports from the same module consolidated.
- Use `import type` for type-only imports.
- Preserve side-effect import ordering where execution order matters.

#### Service Import Example

```ts
import { randomUUID } from "node:crypto";

import { Types } from "mongoose";

import File from "@models/file.model";

import embeddingService from "@services/embedding.service";
import vectorService from "@services/vector.service";

import type { DocumentChunk } from "@type/rag";
import type { FileStatus } from "@type/file";

import { serializeObjectId } from "@utils/objectId";

import ApiError from "@errors/ApiError";

import env from "@constants/environment";
```

#### Controller Import Example

```ts
import type { RequestHandler } from "express";

import fileService from "@services/file.service";

import { authenticatedIdentity } from "@type/auth";

import { validatedInput } from "@middlewares/validator.middleware";

import { updateValidatorSchema } from "@validators/file/update.validator";
```

#### Router Import Example

```ts
import { Router } from "express";

import {
  _get,
  _list,
  _upload,
  _update,
  _remove,
} from "@controllers/file.controller";

import origin from "@middlewares/origin.middleware";
import authorize from "@middlewares/authorize.middleware";

import listValidator from "@validators/file/list.validator";
import updateValidator from "@validators/file/update.validator";
```

#### Service Aggregator Import Example

Same-domain operations belong to one logical import group.

```ts
import get from "./file/get.ts";
import list from "./file/list.ts";
import upload from "./file/upload.ts";
import update from "./file/update.ts";
import remove from "./file/remove.ts";
```

Do not insert blank lines between closely related operation imports.

#### Source-Root Aliases

| Alias            | Target              |
| ---------------- | ------------------- |
| `@config/*`      | `src/config/*`      |
| `@constants/*`   | `src/constants/*`   |
| `@controllers/*` | `src/controllers/*` |
| `@errors/*`      | `src/errors/*`      |
| `@middlewares/*` | `src/middlewares/*` |
| `@models/*`      | `src/models/*`      |
| `@routes/*`      | `src/routes/*`      |
| `@services/*`    | `src/services/*`    |
| `@type/*`        | `src/types/*`       |
| `@utils/*`       | `src/utils/*`       |
| `@validators/*`  | `src/validators/*`  |
| `@/*`            | `src/*`             |

- Prefer extensionless cross-layer aliases.
- Preserve singular `@type/*`.
- Use short relative `.ts` imports within the same domain.
- Configure aliases centrally through TypeScript configuration.
- Preserve strict NodeNext module resolution.
- Preserve `rewriteRelativeImportExtensions` for relative `.ts` imports.
- Preserve the approved `tsc-alias` build-time rewrite to full relative `.js` paths.
- Production must execute emitted JavaScript through plain Node.js.
- Vitest uses the installed Vite `resolve.tsconfigPaths` option.
- Keep emitted-runtime `.mjs` smoke imports pointed at `.js`.
- Do not introduce additional alias tooling without an approved technical requirement.

### 5.5. Whitespace & Logical Separation

Blank lines communicate the boundaries between distinct operations.

Use one blank line between:

- Imports and module-level declarations.
- Related constant groups and implementation declarations.
- Database queries and their subsequent validation guards.
- Separate validation conditions.
- Data retrieval and transformation.
- Validation and business operations.
- Business operations and returned results.
- Independent function declarations.
- The final declaration and standalone default export.

Do not insert unnecessary blank lines:

- Between closely related assignments.
- Between properties of the same object.
- Between individual schema fields unless a meaningful logical grouping requires it.
- Between consecutive imports belonging to the same responsibility.
- Immediately inside the opening or closing braces of a function.

#### Preferred Function Organization

```ts
const getFile = async (userId: string, fileId: string) => {
  const dbFile = await File.findOne({
    _id: fileId,
    user: userId,
  }).lean({
    versionKey: false,
  });

  if (!dbFile) {
    throw new ApiError("File Not Found", "FILE_NOT_FOUND");
  }

  const result = toPublicFile(dbFile);

  return result;
};
```

#### Avoid Dense Organization

```ts
const getFile = async (userId: string, fileId: string) => {
  const dbFile = await File.findOne({ _id: fileId, user: userId }).lean({
    versionKey: false,
  });
  if (!dbFile) throw new ApiError("File Not Found", "FILE_NOT_FOUND");
  const result = toPublicFile(dbFile);
  return result;
};
```

Both examples may express equivalent behaviour, but the first provides clearer visual separation between retrieval, validation, transformation and return.

- Prefer one logical operation per statement.
- Group statements that participate in the same small operation.
- Avoid extracting trivial expressions into unnecessary variables solely to increase whitespace.
- Avoid multiple consecutive blank lines without a structural reason.

### 5.6. Functions & Control Flow

- Prefer named camelCase arrow functions for functional services, middleware and utilities.
- Keep functions focused on a single responsibility.
- Use descriptive parameter names and explicit domain types.
- Use inferred return types where the contract is obvious and stable.
- Add explicit return types where they clarify exported contracts, recursive functions or library boundaries.
- Prefer early returns and guard clauses.
- Use braces around conditional bodies.
- Avoid redundant `else` branches following unconditional returns or throws.
- Avoid deeply nested conditional structures.
- Avoid nested ternaries when explicit branching is clearer.
- Preserve meaningful execution order.
- Do not introduce classes for operations that are adequately represented by functions.

#### Guard Clauses

```ts
const assertReady = (status: FileStatus): void => {
  if (status === "processing") {
    throw new ApiError("File Is Being Processed", "FILE_BUSY");
  }

  if (status !== "ready") {
    throw new ApiError("File Is Not Ready", "FILE_NOT_READY");
  }
};
```

#### Asynchronous Operations

```ts
const processDocument = async (content: Buffer) => {
  const document = await extractDocument(content);

  if (!document.chunks.length) {
    throw new ApiError(
      "Document Contains No Extractable Content",
      "DOCUMENT_EXTRACTION_FAILED",
    );
  }

  const vectors = await embedDocuments(document.chunks);

  return {
    chunks: document.chunks,
    vectors,
  };
};
```

- Visually separate asynchronous operations that represent different processing stages.
- Use `async` / `await` where it improves readability.
- Use `Promise.all()` only for genuinely independent operations.
- Do not introduce parallelism, sequential execution or cancellation changes for cosmetic reasons.
- Preserve meaningful `return await` behaviour where required by error handling or cleanup.

### 5.7. Objects, Arrays & Method Chains

- Keep small and obvious expressions compact when appropriate.
- Prefer multiline structures for meaningful filters, projections, configuration options, DTOs and nested conditions.
- Keep related properties in a logical order.
- Avoid constructing complex objects inside unnecessarily dense expressions.
- Preserve property order where it has technical significance.
- Do not force multiline formatting for trivial objects solely for appearance.

#### Database Filter & Projection

```ts
const dbFile = await File.findOne(
  {
    _id: fileId,
    user: userId,
    status: "ready",
  },
  {
    _id: 1,
    name: 1,
    revisionId: 1,
    mimeType: 1,
  },
).lean({
  versionKey: false,
});
```

#### Conditional Database Update

```ts
const result = await File.updateOne(
  {
    _id: fileId,
    user: userId,
    revisionId,
    status: "processing",
  },
  {
    $set: {
      status: "ready",
    },
  },
  {
    runValidators: true,
  },
);
```

#### Method Chaining

```ts
const dbFiles = await File.find({
  user: userId,
  project: null,
})
  .sort({
    createdAt: -1,
    _id: -1,
  })
  .skip(offset)
  .limit(limit)
  .lean({
    versionKey: false,
  });
```

- Place significant stages of long method chains on separate lines.
- Keep nested object arguments vertically organized.
- Preserve the configured formatter's output for shorter chains.

### 5.8. TypeScript Types & Interfaces

- Use strict TypeScript throughout the server.
- Prefer named interfaces for domain objects and structured data.
- Prefer type aliases for unions, intersections, mapped types and inferred Zod types.
- Keep closely related types together.
- Place domain-specific types near their owning module unless shared across architectural layers.
- Avoid inline object types that obscure significant function contracts.
- Avoid duplicate DTO definitions.
- Avoid broad `any`, unchecked assertions and unnecessary non-null assertions.
- Treat external responses, parsed JSON and caught exceptions as `unknown` until validated or narrowed.
- Do not weaken compiler settings to bypass errors.

#### Interface Example

```ts
/**
 * Represents an extracted document chunk.
 *
 * Preserves source ordering, content classification and
 * physical page provenance for subsequent indexing.
 */
export interface DocumentChunk {
  chunkIndex: number;
  pageStart: number | null;
  pageEnd: number | null;
  contentType: "text" | "table";
  text: string;
}
```

#### Union Type Example

```ts
/**
 * Represents the canonical lifecycle state of a document.
 */
export type FileStatus = "processing" | "ready" | "failed" | "deleting";
```

For longer unions, allow Prettier to organize individual members across separate lines.

```ts
export type FileErrorCode =
  | "FILE_NOT_FOUND"
  | "FILE_NOT_READY"
  | "FILE_BUSY"
  | "FILE_TOO_LARGE"
  | "FILE_CLEANUP_FAILED";
```

### 5.9. Mongoose Models

#### Declaration Order

Organize model modules in the following order:

1. Imports.
2. Domain interface or document type.
3. Mongoose schema declaration.
4. Index declarations.
5. Applicable schema hooks.
6. Model declaration.
7. Standalone default export.

#### Model Conventions

- Use PascalCase model names.
- Use camelCase schema identifiers.
- Preserve the `DomainSchema` interface naming convention where established.
- Use `Schema.Types.ObjectId` for schema references and `Types.ObjectId` for TypeScript types.
- Organize schema fields and field options vertically.
- Use explicit schema options and meaningful validation messages.
- Keep indexes near their owning schema.
- Preserve model-owned index declarations.
- Do not duplicate index definitions in unrelated configuration modules.
- Document meaningful schema constraints and hooks.
- Preserve approved defaults, field types, validation rules, projections and collection identities.

#### Representative Model Example

The following example demonstrates model organization using a simplified document shape. Actual models must retain all fields and constraints required by the approved domain contract.

```ts
import { Schema, model } from "mongoose";
import type { Types } from "mongoose";

/**
 * Represents the canonical metadata of an indexed document.
 *
 * Associates the document with its owner and stores the
 * user-facing metadata independently of indexed content.
 */
export interface FileSchema {
  user: Types.ObjectId;
  name: string;
  description: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Defines the canonical document metadata schema.
 *
 * Configures field requirements, ownership references
 * and automatic creation and update timestamps.
 */
const fileSchema = new Schema<FileSchema>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: [true, "User ID Must Be Provided"],
    },
    name: {
      type: Schema.Types.String,
      required: [true, "Name Must Be Provided"],
      trim: true,
      minLength: [1, "Name Must Not Be Empty"],
      maxLength: [255, "Name Must Not Exceed 255 Characters"],
    },
    description: {
      type: Schema.Types.String,
      default: "",
      maxLength: [1000, "Description Must Not Exceed 1000 Characters"],
    },
  },
  {
    timestamps: true,
  },
);

/**
 * The Mongoose model used to manage document metadata.
 */
const File = model("file", fileSchema);

export default File;
```

#### Index Declaration Style

Declare compound indexes using readable, multiline key definitions.

```ts
fileSchema.index({
  user: 1,
  project: 1,
  createdAt: -1,
  _id: -1,
});
```

Use a separate options argument where required.

```ts
sessionSchema.index(
  {
    deletesAt: 1,
  },
  {
    expireAfterSeconds: 0,
  },
);
```

These examples illustrate formatting only. Do not duplicate an index that is already declared through field options or another authoritative schema declaration.

#### Schema Hook Style

Use normal functions when Mongoose requires its document-bound `this` context.

```ts
/**
 * Validates the relationship between session expiry and cleanup.
 *
 * Prevents the scheduled cleanup date from preceding the
 * session expiration date.
 */
sessionSchema.pre("validate", function () {
  if (this.deletesAt < this.expiresAt) {
    this.invalidate(
      "deletesAt",
      "Session Cleanup Cannot Precede Expiry",
      this.deletesAt,
    );
  }
});
```

### 5.10. Functional Services

#### Service Organization

Use one functional service aggregator per meaningful domain.

```text
services/
├── file.service.ts
├── file/
│   ├── get.ts
│   ├── list.ts
│   ├── upload.ts
│   ├── update.ts
│   └── remove.ts
├── embedding.service.ts
└── embedding/
    └── embedDocuments.ts
```

- Keep significant business operations in individual operation files.
- Use domain-local utilities only when they have a clear purpose.
- Do not create empty service directories or one-line delegation modules without a meaningful responsibility.
- Do not introduce repository, dependency-injection or service-class hierarchies solely for organization.

#### Service Aggregator

```ts
import get from "./file/get.ts";
import list from "./file/list.ts";
import upload from "./file/upload.ts";
import update from "./file/update.ts";
import remove from "./file/remove.ts";

/**
 * Groups document management operations into a single module.
 *
 * Provides the public service interface for controllers
 * while keeping individual business operations independent.
 *
 * @example
 * const file = await fileService.get(userId, fileId);
 */
export default {
  get,
  list,
  upload,
  update,
  remove,
};
```

#### Individual Service Operation

```ts
import File from "@models/file.model";

import type { PublicFile } from "@type/file";

import { toPublicFile } from "@utils/file";

import ApiError from "@errors/ApiError";

/**
 * Retrieves metadata for a document owned by the given user.
 *
 * Resolves the canonical document using an explicit ownership
 * predicate and returns its public metadata representation.
 *
 * @param userId - The authenticated user's identifier.
 * @param fileId - The requested document identifier.
 * @returns The public document metadata.
 * @throws An ApiError if the document is not accessible.
 *
 * @example
 * const file = await get(userId, fileId);
 */
const get = async (userId: string, fileId: string): Promise<PublicFile> => {
  const dbFile = await File.findOne({
    _id: fileId,
    user: userId,
  }).lean({
    versionKey: false,
  });

  if (!dbFile) {
    throw new ApiError("File Not Found", "FILE_NOT_FOUND");
  }

  return toPublicFile(dbFile);
};

export default get;
```

- Separate database access, authorization checks, validation, business operations and response transformation.
- Use explicit database filters and allowlisted updates.
- Preserve canonical identity, ownership and lifecycle predicates.
- Keep services independent of Express request and response objects where practical.
- Return domain results rather than transport-specific responses.

### 5.11. Controllers

- Use named underscore-prefixed controller exports.
- Use the established Express handler types.
- Keep controllers thin and focused on HTTP adaptation.
- Delegate business logic to functional services.
- Retrieve authenticated identity from trusted request-local state.
- Retrieve validated inputs through existing validation helpers.
- Keep cookie handling, response headers and HTTP status selection at the transport boundary.
- Do not embed database queries, provider orchestration or document-processing algorithms directly in controllers.

#### Controller Organization

Use the following sequence:

1. Extract authenticated identity.
2. Extract validated request inputs.
3. Invoke the corresponding service.
4. Perform applicable transport-specific operations.
5. Send the response.

```ts
import type { RequestHandler } from "express";

import fileService from "@services/file.service";

import { authenticatedIdentity } from "@type/auth";

import { validatedInput } from "@middlewares/validator.middleware";

import { fileIdValidatorSchema } from "@validators/file/id.validator";

/**
 * A controller function that retrieves document metadata.
 *
 * Extracts the authenticated identity and validated document
 * identifier before delegating to the file service.
 *
 * @param _req - The incoming Express request.
 * @param res - The response containing validated request-local data.
 * @returns A promise that resolves after sending the response.
 *
 * @example
 * router.get("/:fileId", authorize, idValidator, _get);
 */
export const _get: RequestHandler = async (_req, res) => {
  const { uid } = authenticatedIdentity(res);

  const { fileId } = validatedInput(res, fileIdValidatorSchema, "params");

  const result = await fileService.get(uid, fileId);

  res.status(200).json(result);
};
```

- Prefix intentionally unused handler parameters with `_`.
- Do not suppress legitimate compiler errors by marking used parameters as unused.
- Follow the existing Express 5 asynchronous error-handling contract.
- Do not add repetitive `try/catch` blocks that merely rethrow unchanged errors.

### 5.12. Routes & Application Composition

- Use direct, named Router declarations.
- Export the router at the bottom of the module.
- Group routes by related resource and operation.
- Use blank lines between meaningful route groups.
- Keep simple route declarations compact.
- Use multiline route declarations when several middleware functions participate.
- Make middleware execution order visually apparent.
- Preserve approved middleware ordering and authorization boundaries.
- Do not place business logic directly inside route declarations.

#### Route Organization Example

```ts
import { Router } from "express";

import { _get, _list, _update } from "@controllers/file.controller";

import origin from "@middlewares/origin.middleware";
import authorize from "@middlewares/authorize.middleware";

import idValidator from "@validators/file/id.validator";
import listValidator from "@validators/file/list.validator";
import updateValidator from "@validators/file/update.validator";

/**
 * Defines authenticated document management routes.
 *
 * Applies the required authorization and request-validation
 * middleware before invoking document controllers.
 */
const router = Router();

router.get("/", authorize, listValidator, _list);

router.get("/:fileId", authorize, idValidator, _get);

router.patch(
  "/:fileId",
  authorize,
  origin,
  idValidator,
  updateValidator,
  _update,
);

export default router;
```

Examples show formatting and route organization only; actual route declarations must include every middleware required by the approved API contract.

#### Application Composition

Separate logical application middleware and route groups.

```ts
const app = express();

app.disable("x-powered-by");

app.use(helmet());
app.use(cors(corsOptions));

app.use(express.json({ limit: "16kb" }));
app.use(cookieParser(REFRESH_TOKEN_COOKIE_SECRET));

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);

app.use(notFound);
app.use(onError);

export default app;
```

- Preserve application import safety.
- Do not connect stores, perform schema setup, invoke providers or listen for requests during application import.
- Keep startup and shutdown responsibilities in the appropriate server lifecycle modules.

### 5.13. Middleware

- Use named arrow functions with the appropriate Express handler types.
- Keep middleware focused on a single transport, validation, authorization or request-protection responsibility.
- Separate request extraction, validation and continuation.
- Use early guards to reject invalid requests.
- Return immediately after forwarding an error where necessary.
- Do not call `next()` multiple times.
- Preserve asynchronous error propagation.
- Document important middleware ordering requirements.

#### Middleware Example

```ts
import type { RequestHandler } from "express";

import ApiError from "@errors/ApiError";

/**
 * Requires incoming requests to contain a JSON content type.
 *
 * Rejects unsupported request content types before body
 * validation or controller execution.
 *
 * @param req - The incoming Express request.
 * @param _res - The Express response.
 * @param next - The next middleware in the request pipeline.
 *
 * @example
 * router.post("/", requireJson, bodyValidator, controller);
 */
const requireJson: RequestHandler = (req, _res, next) => {
  if (!req.is("application/json")) {
    return next(new ApiError("JSON Body Required", "BAD_REQUEST"));
  }

  next();
};

export default requireJson;
```

### 5.14. Zod Validators

#### Declaration Order

Organize validator modules in the following order:

1. Imports.
2. Zod schema declaration.
3. Validator middleware declaration.
4. Inferred types.
5. Standalone default export.

#### Validator Conventions

- Use explicit, readable Zod method chains.
- Place significant validation methods on separate lines.
- Use strict object schemas where required by the API contract.
- Infer TypeScript types from authoritative Zod schemas.
- Export schemas when required by typed validated-input helpers.
- Keep reusable field schemas close to their domain.
- Use shared name and email schemas to preserve Zod/Mongoose alignment.
- Preserve approved Unicode counts, normalization order and exact password handling.
- Use static, descriptive validation messages.
- Use Title Case for newly introduced field-validation messages where consistent with established messages.
- Preserve existing public error messages and codes.
- Expose only allowlisted static validation messages.
- Do not expose raw Zod issues, unknown keys or user-provided invalid values.

#### Validator Example

```ts
import { z } from "zod";

import validator from "@middlewares/validator.middleware";

import { VALIDATION_MESSAGES } from "@constants/validation";

/**
 * Defines the validation schema for document metadata updates.
 *
 * Accepts only the metadata fields supported by the public
 * update contract and rejects empty update requests.
 */
export const updateValidatorSchema = z
  .strictObject({
    name: z
      .string()
      .trim()
      .min(1, VALIDATION_MESSAGES.FILE_NAME_REQUIRED)
      .max(255, VALIDATION_MESSAGES.FILE_NAME_TOO_LONG)
      .optional(),
    description: z
      .string()
      .max(1000, VALIDATION_MESSAGES.FILE_DESCRIPTION_TOO_LONG)
      .optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.description !== undefined,
    VALIDATION_MESSAGES.FILE_UPDATE_REQUIRED,
  );

/**
 * Validates incoming document metadata update requests.
 *
 * @example
 * router.patch("/:fileId", authorize, updateValidator, _update);
 */
const updateValidator = validator("body", updateValidatorSchema);

/**
 * Represents validated document metadata update data.
 */
export type UpdateValidatorSchema = z.infer<typeof updateValidatorSchema>;

export default updateValidator;
```

- The illustrated validation constant names are representative.
- Reuse actual existing constants where available.
- Do not create duplicate constants or change validation semantics to match an example.
- Preserve typed Express locals and the existing native Zod middleware adapter.

### 5.15. Configuration & Constants

- Keep environment loading, validation and configuration responsibilities separate.
- Preserve the existing grouped environment structure and property names.
- Destructure frequently used environment values near the beginning of the consuming module.
- Use UPPER_SNAKE_CASE for environment values and fixed configuration constants.
- Use meaningful names that communicate units where applicable.
- Keep configuration objects vertically organized.
- Group related constants together.
- Separate distinct constant groups with a blank line.
- Avoid unnecessary aliases, duplicate configuration values and unexplained magic numbers.
- Do not move runtime-configurable values into fixed constants for cosmetic reasons.
- Do not introduce new environment variables solely for code organization.

#### Environment Consumption

```ts
import { GoogleGenAI } from "@google/genai";

import env from "@constants/environment";

const { GEMINI_API_KEY } = env.AI;

/**
 * Configures the Gemini SDK client.
 *
 * Provides the shared provider client used by the approved
 * embedding and generation operations.
 */
const gemini = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
});

export default gemini;
```

#### Constant Organization

```ts
export const FILE_TOP_K = 8;

export const SUPPORTED_MIME_TYPES = ["application/pdf", "text/plain"] as const;
```

Preserve the actual authoritative configuration group, values and lifecycle requirements. Examples do not authorize configuration changes.

### 5.16. Utilities & Error Classes

#### Utilities

- Keep utilities focused, reusable and independent of unrelated business responsibilities.
- Prefer descriptive named exports for shared helper functions.
- Avoid generic dumping-ground utility modules.
- Keep related utility functions together.
- Document meaningful inputs, output contracts and edge cases.
- Prefer native APIs or approved library functions over unnecessary custom implementations.

```ts
import { createHmac } from "node:crypto";

/**
 * Generates a deterministic HMAC-SHA256 token digest.
 *
 * @param token - The raw token to hash.
 * @param secret - The configured HMAC secret.
 * @returns The token digest as a hexadecimal string.
 *
 * @example
 * const digest = hashToken(token, secret);
 */
export const hashToken = (token: string, secret: Buffer): string => {
  return createHmac("sha256", secret).update(token).digest("hex");
};
```

#### Error Classes

- Use PascalCase error class names.
- Extend the established error hierarchy where appropriate.
- Preserve centralized error-code and HTTP-status mappings.
- Keep error properties, constructor, getters and serialization methods visually separated.
- Use explicit, readable error construction.
- Preserve safe public messages.
- Never expose raw provider, database, filesystem or document-processing exceptions.

Representative error class organization:

```ts
/**
 * Represents a standardized application-level API failure.
 *
 * Associates a safe public message with an application error
 * code and its corresponding HTTP status.
 */
class ApiError extends Error {
  /**
   * Creates an application-level API error.
   *
   * @param message - The safe public error message.
   * @param code - The application error code.
   */
  constructor(
    message: string,
    public readonly code: ErrorCode,
  ) {
    super(message);
  }

  /**
   * Returns the HTTP status associated with the error code.
   */
  get status(): number {
    return errorStatus[this.code];
  }

  /**
   * Serializes the error into its public response shape.
   *
   * @returns The standardized API error response.
   */
  toJSON(): CustomError {
    return {
      error: this.message,
      code: this.code,
    };
  }
}

export default ApiError;
```

#### Error Construction

```ts
if (!dbFile) {
  throw new ApiError("File Not Found", "FILE_NOT_FOUND");
}

if (dbFile.status !== "ready") {
  throw new ApiError("The Requested File Is Not Ready", "FILE_NOT_READY");
}
```

- Use meaningful static messages.
- Separate unrelated error conditions.
- Keep error handling explicit.
- Do not change existing error codes, status mappings or message contracts for cosmetic reasons.

### 5.17. External Libraries & Provider Operations

- Prefer approved library-provided functionality over custom implementations of generic algorithms.
- Keep library integrations behind focused functional modules.
- Separate configuration, invocation, response validation and domain transformation.
- Preserve native SDK interfaces and supported options.
- Do not introduce unnecessary wrappers around trivial library operations.
- Introduce an adapter only where it provides a meaningful application boundary.
- Validate external responses before treating them as trusted application data.
- Preserve approved limits, cancellation, timeout, retry and lifecycle behaviour.

#### Library Integration Organization

```ts
/**
 * Generates document embeddings through the configured provider.
 *
 * Validates the returned vectors before exposing them to the
 * document indexing pipeline.
 *
 * @param texts - The ordered document chunk texts.
 * @returns Validated vectors in the original input order.
 * @throws An ApiError if the provider response is unusable.
 */
const embedDocuments = async (texts: string[]) => {
  const response = await gemini.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: texts,
    config: {
      taskType: "RETRIEVAL_DOCUMENT",
      outputDimensionality: EMBEDDING_DIMENSIONS,
    },
  });

  const vectors = validateEmbeddingResponse(response, texts.length);

  return vectors;
};

export default embedDocuments;
```

This example demonstrates visual organization only. Actual provider calls must preserve all required batching, bounds, cancellation and response-validation contracts.

### 5.18. JSDoc & Source Documentation

#### Documentation Requirements

Use structured JSDoc for significant declarations, including:

- Exported interfaces and domain types.
- Mongoose schemas and models.
- Business service operations.
- Controller handlers.
- Middleware.
- Validation schemas and middleware.
- Configuration and lifecycle functions.
- Shared utilities.
- Error classes and meaningful methods.
- Provider integrations.
- Security-sensitive or non-obvious internal helpers.

JSDoc should explain the declaration's purpose, contract and meaningful behaviour without narrating every implementation statement.

#### Standard JSDoc Structure

Use the following order when applicable:

1. Concise summary.
2. Blank documentation line.
3. Additional behavioural or contractual explanation.
4. Blank documentation line.
5. Parameter documentation.
6. Return documentation.
7. Error documentation.
8. Blank documentation line.
9. Usage example.

```ts
/**
 * Concise description of the function.
 *
 * Explains relevant behaviour, constraints or important
 * guarantees that are not obvious from the declaration.
 *
 * @param input - Describes the input.
 * @returns Describes the returned result.
 * @throws Describes meaningful failure conditions.
 *
 * @example
 * const result = await operation(input);
 */
```

#### Supported JSDoc Tags

| Tag           | Purpose                                                            |
| ------------- | ------------------------------------------------------------------ |
| `@param`      | Describes an input and its role                                    |
| `@returns`    | Describes the returned result                                      |
| `@throws`     | Describes meaningful failure conditions                            |
| `@template`   | Describes generic type parameters                                  |
| `@example`    | Demonstrates representative usage                                  |
| `@see`        | References a relevant local declaration or contract when necessary |
| `@deprecated` | Explains an explicitly deprecated declaration                      |

Use only tags that add meaningful information.

- Do not repeat TypeScript types unnecessarily inside JSDoc.
- Do not use `@returns` for an obvious `void` result without additional useful information.
- Do not invent exceptions that the implementation cannot produce.
- Use concise example values and identifiers.
- Do not include real credentials, tokens, private document content or sensitive values in examples.

#### Interface Documentation Example

```ts
/**
 * Represents the authenticated identity of a request.
 *
 * Contains the canonical user and session identifiers
 * established by the authorization middleware.
 */
export interface AuthIdentity {
  uid: string;
  sid: string;
}
```

#### Generic Utility Documentation Example

```ts
/**
 * Divides an ordered collection into bounded batches.
 *
 * Preserves the original element order and permits the final
 * batch to contain fewer elements than the requested size.
 *
 * @template T - The element type of the collection.
 * @param items - The collection to divide.
 * @param size - The maximum number of elements per batch.
 * @returns Ordered batches of the supplied elements.
 * @throws A RangeError if the batch size is invalid.
 *
 * @example
 * const batches = batch([1, 2, 3, 4, 5], 2);
 */
const batch = <T>(items: T[], size: number): T[][] => {
  if (!Number.isSafeInteger(size) || size < 1) {
    throw new RangeError("Invalid batch size");
  }

  const batches: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }

  return batches;
};
```

This illustrates generic documentation style, not a requirement to implement a custom batching utility.

#### Security & Lifecycle Documentation Example

```ts
/**
 * Conditionally activates a fully indexed document revision.
 *
 * Activation requires the expected owner, revision identifier
 * and processing state to remain unchanged. A conflicting
 * lifecycle transition must prevent successful activation.
 *
 * @param userId - The canonical document owner's identifier.
 * @param fileId - The document identifier.
 * @param revisionId - The expected content revision.
 * @throws An ApiError if conditional activation fails.
 */
```

#### Inline Comments

Use inline comments only when they explain a non-obvious decision, limitation or invariant.

Preferred:

```ts
// TTL cleanup is asynchronous; expiry must be checked explicitly.
const active = session.expiresAt > new Date();
```

Avoid:

```ts
// Get the current date.
const now = new Date();

// Return the result.
return result;
```

- Do not add comments above every variable or statement.
- Avoid large decorative comment banners.
- Avoid comments that merely duplicate function or variable names.
- Correct stale framework references, parameter descriptions and behavioural claims.
- Preserve accurate existing documentation.
- Keep comments synchronized with implementation changes.

### 5.19. Tests & Verification Code

- Apply the same import, naming, whitespace and readability conventions to tests.
- Use descriptive test-suite and test-case names.
- Group cases by the responsibility or contract being verified.
- Separate fixture preparation, execution and assertions with logical blank lines.
- Keep related assertions together.
- Use descriptive fixture and result names.
- Prefer deterministic fixtures.
- Preserve existing test boundaries, assertions and mock behaviour.
- Do not weaken verification to simplify test formatting.
- Avoid excessive helper abstractions for small test suites.

#### Test Organization Example

```ts
import { describe, expect, it } from "vitest";

import { serializeObjectId } from "@utils/objectId";

describe("serializeObjectId", () => {
  it("normalizes a valid ObjectId to lowercase", () => {
    const id = "507F1F77BCF86CD799439011";

    const result = serializeObjectId(id);

    expect(result).toBe("507f1f77bcf86cd799439011");
  });

  it("rejects an invalid ObjectId", () => {
    const id = "invalid-object-id";

    expect(() => serializeObjectId(id)).toThrow();
  });
});
```

- Document complex test helpers and integration harnesses where their safety or reproduction contracts require explanation.
- JSDoc is unnecessary for ordinary test cases with descriptive names.
- Keep mock data distinct from actual runtime verification evidence.
- Preserve meaningful failure assertions and fixture cleanup.

### 5.20. Cosmetic Revision & Review

Before modifying code solely for cosmetic alignment:

1. Identify the exact authorized implementation scope.
2. Inspect the affected files and existing changes.
3. Determine whether each file already complies with this section.
4. Modify only non-compliant declarations or logical sections.
5. Preserve implementation behaviour and user modifications.
6. Review the resulting diff.
7. Execute applicable non-destructive verification checks.

#### Review Checklist

| Area          | Required Review                                      |
| ------------- | ---------------------------------------------------- |
| Imports       | Responsibility-based grouping and correct spacing    |
| Naming        | Descriptive, established naming conventions          |
| Exports       | Appropriate named and default exports                |
| Formatting    | Existing Prettier configuration                      |
| Whitespace    | Clear separation of logical operations               |
| Models        | Correct declaration order and readable field options |
| Services      | Focused functional operations and aggregators        |
| Controllers   | Thin handlers with distinct transport steps          |
| Routes        | Readable grouping and middleware order               |
| Middleware    | Explicit guards and continuation                     |
| Validators    | Readable schema chains and inferred types            |
| Configuration | Logical constants and options                        |
| JSDoc         | Accurate, useful declaration documentation           |
| Tests         | Clear setup, execution and assertions                |
| Behaviour     | No unintended semantic modifications                 |

#### Verification Requirements

- Run applicable formatting checks.
- Run strict TypeScript checks.
- Run relevant deterministic tests.
- Run applicable compilation and import-resolution checks.
- Run `git diff --check`.
- Review the final diff for unintended functional changes.
- Record actual verification outcomes.

Formatting compliance alone does not establish correctness.

Do not:

- Change business logic during a cosmetic-only task.
- Modify approved API, database, provider or lifecycle contracts.
- Add dependencies or speculative abstractions.
- Rename unrelated identifiers.
- Modify already compliant files.
- Perform repository-wide formatting without authorization.
- Execute runtime acceptance, Git mutations or external operations merely to verify cosmetic changes.

### 5.21. Documentation Ownership

| Document           | Responsibility                                             |
| ------------------ | ---------------------------------------------------------- |
| `AGENTS.md`        | Repository-wide engineering and governance conventions     |
| `server/AGENTS.md` | Server architecture, implementation and coding conventions |
| `SKILL.md`         | RAG pipeline mechanics and technical invariants            |
| `PLAN_XX.md`       | Approved architecture, scope, contracts and acceptance     |
| `AMENDMENT_XX.md`  | Authorized implementation task and execution boundaries    |
| `CONTEXT.md`       | Chronological implementation and verification evidence     |
| `MANUAL.md`        | Reproducible setup, procedures and expected outcomes       |

- Use Title Case for headings and subheadings.
- Prefer concise points, sub-points and meaningful tables.
- Use fenced code blocks with appropriate language identifiers.
- Use Catppuccin Mocha conventions for architectural Mermaid diagrams.
- Keep documentation scoped to its authoritative responsibility.
- Avoid duplicating complete technical contracts across documents.
- Record actual commands, outcomes, failures, corrections and limitations in CONTEXT.
- Record reproducible procedures and safe cleanup requirements in MANUAL.
- Preserve historical evidence and subsequent corrections.
- Update standing engineering conventions only when an approved, reusable convention changes.
- Do not repeatedly expand or rewrite this section after ordinary implementation tasks.

---

## 6. Configuration, Startup & API Contracts

### Environment Configuration

| Group       | Variables                                                                                                                                                       |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Application | `NODE_ENV`, `HOST`, `PORT`, `CLIENT_ORIGIN`                                                                                                                     |
| MongoDB     | `MONGODB_URI`                                                                                                                                                   |
| Qdrant      | `QDRANT_URL`, `QDRANT_COLLECTION`                                                                                                                               |
| JWT         | `ACCESS_TOKEN_SECRET`, `ACCESS_TOKEN_EXPIRY`, `ACCESS_TOKEN_ISSUER`, `ACCESS_TOKEN_AUDIENCE`                                                                    |
| Session     | `REFRESH_TOKEN_SECRET`, `REFRESH_TOKEN_EXPIRY`, `REFRESH_TOKEN_COOKIE`, explicit secure-cookie setting                                                          |
| Ingestion   | `MAX_FILE_SIZE_MB`, `MAX_PDF_PAGES`, `MAX_DOCUMENT_CHUNKS`, `CHUNK_SIZE`, `CHUNK_OVERLAP`, `MAX_CONCURRENT_INGESTIONS`, `INGESTION_TIMEOUT_MS`, `AI_TIMEOUT_MS` |
| AI          | `GEMINI_API_KEY`, `EMBEDDING_MODEL`, `EMBEDDING_DIMENSIONS`, `GENERATION_MODEL`                                                                                 |
| RAG         | `CHUNK_SIZE`, `CHUNK_OVERLAP`, `MAX_DOCUMENT_CHUNKS`                                                                                                            |
| Limits      | `MAX_CONCURRENT_INGESTIONS`, `INGESTION_TIMEOUT_MS`, `AI_TIMEOUT_MS`, approved batch/rate settings                                                              |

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
- Follow the [root environment conventions](../AGENTS.md#environment-file-conventions). Preserve the owner-approved banner sections, blank lines and variable order in server environment files. Every `server/.env.example` assignment is value-free (`VARIABLE=`); defaults and generated secrets belong in the explicit setup helper, never in the example.
- When aligning `server/.env`, preserve every existing parsed value and do not regenerate secrets. Never log environment values or connection strings.

### Development & Packaging

| Setting      | Development                         | Packaged (A04)                |
| ------------ | ----------------------------------- | ----------------------------- |
| Express      | Local nodemon + `node --import tsx` | Compiled JavaScript in Docker |
| Bind Address | `127.0.0.1`                         | `0.0.0.0`                     |
| Port         | 8080                                | Configured application port   |
| MongoDB      | `127.0.0.1:27017`                   | `mongodb:27017`               |
| Qdrant       | `127.0.0.1:6333`                    | `qdrant:6333`                 |

- Use `mongodb/mongodb-atlas-local:8.0` with its data/search/config volumes and readiness check.
- Verify local replica-set connectivity; use `directConnection=true` where appropriate for the single-node topology.
- Publish datastore ports only on 127.0.0.1 for both native development and packaged execution, per the owner-approved single-file Compose policy.
- Keep local/packaged logic identical; select addresses and paths through environment configuration.
- Initialize dependencies and verify required model indexes with read-only `Model.diffIndexes()` before accepting requests.
  - Run `npm run db:setup` explicitly to create model-owned collections/indexes; normal startup never writes index metadata.
  - Never drop or synchronize indexes automatically; incompatible indexes require an intentional migration.
- Reconcile interrupted ingestion after A02.
- Handle startup failures and SIGINT/SIGTERM with bounded graceful shutdown and resource cleanup.
- Health checks must not incur embedding or generation calls.

### Amendment 02 Local Contracts

- The five file APIs are mounted. PDF/TXT use in-memory extraction and `RecursiveCharacterTextSplitter` with the pinned tokenizer as its length function; final chunks are checked against 512 tokens. Physical PDF pages remain separate; TXT pages are null.
- Kreuzberg and its bundled-binding/layout setup are superseded. PDF tables remain plain text: numerical fidelity is imperfect, headers may not repeat and overlap varies. No custom layout, numerical repair or table reconstruction is permitted. A02's approved native server acceptance passed; detailed limitations remain in PLAN 01 CONTEXT.
- The internal durable `recoveryRequired` flag remains explicitly user-approved; the former native-binding exception is superseded. See [RAG Skill](../.agents/skills/rag/SKILL.md) for the exact artifact, provider bounds and recovery invariants.
- Defaults: 20 MiB; 300 PDF pages; 1000 chunks; local 512/64 tokens; one slot per user/two global; 10 upload attempts per user/15 minutes; 300000 ms overall and 30000 ms provider attempt.
- Provider batches hold at most 16 chunks; vector requests cap at 64 points (current orchestration submits each completed embedding batch). At most two additional transient embedding retries; no blind uncertain-write retry.
- Explicit scripts: `tokenizer:setup` acquires public tokenizer assets; `db:setup` and `vector:setup` perform opt-in setup and were not executed for A02. Existing private environments were preserved; the owner must supply the new provider key before later live startup.
- Startup reads model-owned MongoDB index differences and verifies Qdrant dense/model/index compatibility. Then bounded recovery may mark interrupted processing failed and clean exact safely settled revisions before listening; unknown writes block startup.
- Health retains the MongoDB/Qdrant-only public shape, includes vector compatibility and makes no provider calls. No original-storage readiness or document volume.
- Ready activation checks owner/file/revision/processing and completed vector writes. Unknown acknowledgement retains unavailable recovery authority; deletion cannot return 204 while an upsert might arrive late.
- Check the processing deadline immediately before activation dispatch. Await dispatched activation and canonical confirmation; an exact confirmed ready revision without recovery uncertainty counts as success even if the deadline expires meanwhile. Do not compensate committed ready evidence. Unconfirmed state retains safe errors/recovery handling; the five-minute processing budget is unchanged.
- A02 successful Stage 01 review is a prerequisite for separate A03 Stage 01 authorization. Combined Stage 02 needs separate approval; no client runtime claim.

### Public API Surface

| Method | Endpoint                 | Auth   | Success               |
| ------ | ------------------------ | ------ | --------------------- |
| GET    | `/api/health`            | Public | 200 / 503 unavailable |
| POST   | `/api/auth/register`     | Public | 201 auth response     |
| POST   | `/api/auth/login`        | Public | 200 auth response     |
| GET    | `/api/auth`              | Bearer | 200 user              |
| POST   | `/api/auth/refresh`      | Cookie | 200 auth response     |
| POST   | `/api/auth/logout`       | Cookie | 204                   |
| GET    | `/api/files`             | Bearer | 200 paginated list    |
| POST   | `/api/files`             | Bearer | 201 ready metadata    |
| GET    | `/api/files/:fileId`     | Bearer | 200 metadata          |
| PATCH  | `/api/files/:fileId`     | Bearer | 200 metadata          |
| DELETE | `/api/files/:fileId`     | Bearer | 204                   |
| POST   | `/api/files/:fileId/ask` | Bearer | 200 SSE               |

- A01 adds seven private Project CRUD/member routes listed in MANUAL; A02 adds `POST /api/projects/:projectId/ask` with the same strict question-only JSON, Origin/auth and SSE contract.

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
| 409       | `EMAIL_ALREADY_EXISTS`, `FILE_NOT_READY`, `FILE_BUSY`, `PROJECT_NOT_READY`                    |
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

| Collection | Required Fields / Identity                                                                                                                         | Introduced |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `users`    | ObjectId `_id`, `name`, `email`, `password`, timestamps                                                                                            | A01        |
| `sessions` | ObjectId `_id`, ObjectId `user`, `token`, `expiresAt`, `deletesAt`, timestamps                                                                     | A01        |
| `files`    | ObjectId `_id`, `user`, nullable `project`, `name`, `description`, `status`, `revisionId`, `recoveryRequired`, `mimeType`, `sizeBytes`, timestamps | A02        |
| `projects` | ObjectId `_id`, `user`, `name`, `description`, timestamps                                                                                          | PLAN 02    |

- Use `Schema.Types.ObjectId` in schemas and `Types.ObjectId` for persisted TypeScript references.
- Use Mongoose-generated entity IDs and server-generated revision ObjectIds.
- Normalize API IDs to lowercase 24-character hexadecimal strings; validate before casting.
- Use ObjectIds for canonical entities; Qdrant point UUIDs are independent.
- Public DTOs omit password/hash, internal owner/recovery fields.
- Default password selection to false; select explicitly during credential verification.
- Keep file names and descriptions mutable; do not use them as identity.
- PLAN 01 compatibility retains explicit null for root files and Ask; A01 schema and individual operations also support immutable validated member references.
- A01 implements owner-validated project references; no reverse `files[]` membership array. Independent A01 runtime acceptance passed in the combined Stage 02 campaign.

### Indexes & Validation

| Collection | Index                                             | Purpose                             |
| ---------- | ------------------------------------------------- | ----------------------------------- |
| `users`    | `{ email: 1 }`, unique                            | Enforce normalized email uniqueness |
| `sessions` | `{ token: 1 }`, unique                            | Exact refresh lookup / rotation     |
| `sessions` | `{ user: 1 }`                                     | Owner session lookup                |
| `sessions` | `{ deletesAt: 1 }`, TTL 0                         | Expired session cleanup             |
| `files`    | `{ user: 1, project: 1, createdAt: -1, _id: -1 }` | Stable owner/member listing         |
| `projects` | `{ user: 1, createdAt: -1, _id: -1 }`             | Stable private project listing      |

- Retain the built-in `_id` index; add other indexes only for demonstrated query patterns.
- Declare required indexes only in each model. Startup checks model index differences without writing indexes; run the explicit non-destructive `db:setup` script to create missing model-owned indexes before serving routes.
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
| Delete    | Owner; remove all revisions before canonical removal                                     |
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
- Keep original uploads in bounded request-owned memory only. Do not add original storage, output files, download/view endpoints or document caches.
- Choose concrete batch/deadline settings in applicable AMENDMENT; record units and limits.

### Lifecycle & Failure Recovery

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    U["Accepted Upload"] --> P["processing"]
    P --> I["Memory / Extract / Chunk / Embed / Index"]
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
- On failure, retain inaccessible failed metadata; compensate exact safely settled partial owner/file/revision vector writes. Original bytes are never persisted.
- Reconcile interrupted processing at startup; keep failed cleanup discoverable and retryable.
- Deletion marks the file unavailable first; remove all owned revisions before 204.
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
| Ranking     | Native dense/BM25 RRF; identical paired filters on both branches and fusion |
| Payload IDs | Lowercase ObjectId strings, keyword indexes                                 |
| Scope       | Server-only File/Project selector; exact active pair arrays                 |
| Top-K       | File 8; Project 12 (PLAN 02), global within scope                           |
| Generation  | `gemini-3.8-flash`; File MEDIUM, Project HIGH                               |
| Provenance  | Request-local source markers, eight-field trusted citation DTO              |

- [RAG SKILL](../.agents/skills/rag/SKILL.md) owns all detailed pipeline mechanics.
- File Ask supplies `{ kind: "file", fileId }`; Project Ask supplies `{ kind: "project", projectId }`. Resolution returns immutable arrays, including exact membership; no public member/policy override.
- Resolve and validate all canonical records before invoking embeddings, Qdrant or generation.
- Reject empty/invalid scopes safely; no unrestricted query or global retrieval followed by filtering.
- Pair each file with its actual active revision; validate returned membership again.
- Keep project membership out of Qdrant and use current canonical file names for citations.
- Approved partial answers remain `answered`: cite supported parts and acknowledge gaps in supplied evidence. Use abstention only when no requested information is supported; do not infer absence from the original document.
- Do not change model/dimension without approved reindexing or alter the approved native fusion policy without evidence and approval. No arbitrary thresholds or reranking.
- Evaluate long PDFs, tables, unsupported scans and untrusted document instructions; disclose residual limitations.

### Native POST-SSE

- A03 adds `POST /api/files/:fileId/ask`, the sixth file API and twelfth PLAN 01 endpoint. Body is question-only, trimmed/nonblank and at most 2000 Unicode code points; strict existing middleware applies.
- `ragService.ask` prepares authorized evidence independently of Express. File/Project services select fixed K=8/MEDIUM and K=12/HIGH; incompatible internal policy is rejected. Both controllers use `utils/askTransport.ts`.
- `GENERATION_MODEL` defaults to locked `gemini-3.8-flash`; `ASK_TIMEOUT_MS` defaults to 120000 and may only be reduced. Admission is 2/user and 6/process; Ask has an independent 60 attempts/user/15-minute budget.
- The [RAG skill](../.agents/skills/rag/SKILL.md) owns complete-input sizing/margin, finite buffers, marker/sentinel/finish validation and canonical rechecks. Preserve Section 5 conventions and existing ingestion/upload semantics.
- Native local HTTP with mocked store/provider boundaries is Stage 01 evidence; real datastore/model/privacy/billing and semantic acceptance remain Stage 02.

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

| Boundary        | Required Protection                                                                                                                                             |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity        | JWT and active persisted session, server-derived owner                                                                                                          |
| MongoDB         | Explicit owner predicates, strict IDs, safe projections and allowlisted updates                                                                                 |
| Ingestion       | `MAX_FILE_SIZE_MB`, `MAX_PDF_PAGES`, `MAX_DOCUMENT_CHUNKS`, `CHUNK_SIZE`, `CHUNK_OVERLAP`, `MAX_CONCURRENT_INGESTIONS`, `INGESTION_TIMEOUT_MS`, `AI_TIMEOUT_MS` |
| Qdrant          | Pre-ranking exact scope filters and returned-membership validation                                                                                              |
| Providers       | Bounded authorized evidence, no tools, no credentials in prompts                                                                                                |
| HTTP            | Explicit CORS, origin checks, rate limits, safe errors                                                                                                          |
| Logs / Evidence | No credentials, private text, raw vectors or sensitive provider payloads                                                                                        |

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
  - PDF/TXT, long PDF/table provenance, non-retention and exact vector payloads.
  - Non-ready gates, failure compensation, restart reconciliation, deletion retries and original non-retention.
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
- Use isolated test DB/collections and approved provider budgets; never wipe unrelated state.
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

| Purpose                  | Command / Tool                                                       |
| ------------------------ | -------------------------------------------------------------------- |
| Dependencies             | `npm ci` in `server/` after lockfile exists                          |
| Native Development       | `npm run dev` in `server/`                                           |
| Unit / Integration       | Actual Vitest / Supertest package scripts                            |
| Static Checks            | Actual typecheck, format and build scripts                           |
| Infrastructure           | Root `docker compose up -d`, approved execution                      |
| Packaged Acceptance      | Root `docker compose up --build`, A04                                |
| Version-Specific Docs    | Context7, if available and needed                                    |
| Cross-Boundary Diagnosis | Playwright / Chrome DevTools only when HTTP evidence is insufficient |
| Reference Source         | GitHub read-only inspection                                          |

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

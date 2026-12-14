# PLAN_02 — Project-Based RAG & Final Submission

| Field               | PLAN Contract                                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Project             | Scope                                                                                                                             |
| Schedule            | Day 02 of the 48-hour assessment                                                                                                  |
| Status              | `NOT YET BUILT`                                                                                                                   |
| Prerequisite        | PLAN 01 `IMPLEMENTED & VERIFIED` for all mandatory acceptance                                                                     |
| Branch              | `plan-02`, based on synchronized `master` after the PLAN 01 merge                                                                 |
| Baseline Reference  | `plan-01` commit `8c5e8da6f17cef01e3855d3ec554d93841d673be`                                                                       |
| Canonical Authority | MongoDB owner, project membership, readiness, recovery state and active content revision                                          |
| Retrieval Authority | Server-derived exact file/revision pairs; Qdrant native dense/BM25 fusion; trusted provenance                                     |
| Execution Gate      | Separately approved AMENDMENT/stage, STOP at each checkpoint; explicit approval before live/Docker work                           |
| Amendments          | 5; combined A01/A02 Stage 02; A03 complete; A04 complete functional MVP/native acceptance; A05 polish/final acceptance/submission |
| Successor           | Final assessment submission; future features outside this PLAN                                                                    |

- This PLAN defines the approved destination, boundaries and acceptance criteria. It is not an implementation prompt or permission to execute every stage.
- Read applicable AGENTS, the RAG skill for retrieval/lifecycle work, and the current AMENDMENT before implementation.
- Create focused AMENDMENT prompts individually after owner review. Record actual execution in this PLAN's `CONTEXT.md` and repeatable procedures in `MANUAL.md` as work proceeds.
- Preserve PLAN 01's chronological evidence and verified scope. Current decisions in this PLAN supersede conflicting future-intent wording in older documents; reconcile standing instructions at the affected implementation stage, not by rewriting historical results.

### Current A05 Stage 01 Scope — 2026-12-14

- Owner approved [A05](AMENDMENTS/05_UI_REFINEMENT_FINAL_ACCEPTANCE_AND_SUBMISSION.md) Stage 01 only, from reviewed Checkpoint 05 `d3f7898a0ed17f32ef41065426c1f7234d51b9e7` on `plan-02`. Mandatory presentation refinement supplements the independently verified functional MVP.
- Stage 01 implementation/evidence is presentation-only; [CONTEXT](CONTEXT.md#a05-stage-01--2026-12-14) and [MANUAL](MANUAL.md#a05-stage-01-local-reproduction) distinguish local proof and the proposed native campaign. STOP for visual review and explicit 02A authorization; successful local checks grant no runtime permission.
- A05 has Stage 01 and separately gated Stage 02A native acceptance, 02B local packaging preparation, 02C final-container acceptance and 02D deliverables/README last. D15 fresh runtime approval remains OPEN, D16 startup PROVISIONAL and D17 clean evaluator environment OPEN. No final image/startup/deliverable claim follows from polish.
- A01–A04 and P01–P07 retain historical PASS; final polished native/packaged regression remains outstanding. P08–P10 NOT RUN; A05 IMPLEMENTED, UNVERIFIED and PLAN 02 NOT YET BUILT. PLAN 01 historical evidence is unchanged. The tables and former authorization statements below are retained historical baselines.

### Current A04 Scope Supersession — 2026-12-13

- Owner approved [A04 — Frontend Integration & MVP Completion](AMENDMENTS/04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md). Both stages belong to A04; initial authorization covers Stage 01 only.
- Stage 01 implements the complete functional MVP, including project/member CRUD/upload/navigation, shared File/Project Ask, destructive replacement, neutral-black dark-only/Poppins design and deterministic T01–T11.
- Stage 02 separately verifies native production-build Next.js/compiled Express with existing Docker-hosted stores and approved synthetic provider/browser campaign B01–B16. Full A04.01–A04.07 and P07 require native acceptance, cleanup/preservation/restoration; STOP at Checkpoint 05.
- A05 — UI Refinement, Final Acceptance & Submission owns planned mandatory application-wide polish, targeted native regression, packaging preparation/STOP, approved final app images/containers, comprehensive PLAN 01 + PLAN 02 acceptance, startup/submission and README last. Exact stages and budgets are specified separately.
- Actual Stages 01/02: FINISHED. Seven independent A04 local/runtime/full acceptance PASS; functional MVP UI and A04 IMPLEMENTED & VERIFIED. P07 PASS; P08–P10 NOT RUN, PLAN 02 NOT YET BUILT. [Evidence](CONTEXT.md#a04-stage-02--2026-12-13), [reproduction](MANUAL.md#a04-stage-02-actual-native-reproduction). Exact cleanup/preservation/restoration PASS; Checkpoint 05 reached. STOP for owner review and separate commit/A05 approval; runtime authority exhausted.
- D14 is LOCKED to fresh complete bounded metadata before each Project Ask and request-local exact file/revision/MIME consistency checking. No backend/protocol change.
- Earlier A04/A05 initial specifications and NOT RUN tables below are explicitly historical planning baselines. Their foundation-only, optional-polish and A05-deferred P07 wording is superseded; historical implementation/verification evidence remains intact.

### Historical A03 Checkpoint 04 — 2026-12-13

- A03 Stage 01 and separately approved native Stage 02 are FINISHED / IMPLEMENTED & VERIFIED, eight full acceptance PASS. A01/A02 retain independent verification; P01–P06 PASS; P07–P10 NOT RUN. PLAN 01 remains IMPLEMENTED & VERIFIED; PLAN 02 NOT YET BUILT. Initial roadmap/acceptance tables and prior checkpoints below are historical baselines.
- [Actual A03 evidence](CONTEXT.md#a03-stage-02--2026-12-13): same canonical identity through delete-first TXT↔PDF replacement, confirmed exact cleanup/absence before rotation, real approved embeddings/ready activation, Q13–Q16, seven unchanged paid regressions, restart/quarantine/delayed-write/concurrency controls, exact cleanup and unrelated preservation. Retained failures were harness/verification mistakes, corrected without a production architecture change or paid-answer replay.
- Existing stores and native server only; all four existing containers restored stopped, images/network/four volumes/configuration preserved. No app build/recreation, client source, README or Git mutation. D15 approved this closed campaign only; future runtime gates remain. D14/D16/D17 remain unchanged; optional UI refinement remains DEFERRED.
- Checkpoint 04 REACHED. Next authorized action: NONE — STOP for owner review, separate commit authorization and explicit A04 Stage 01 approval. [Reproduction](MANUAL.md#a03-stage-02-native-reproduction-and-checkpoint-04).

### Historical Checkpoint 03 — 2026-12-13

- Separately approved combined A01/A02 Stage 02 is FINISHED / IMPLEMENTED & VERIFIED at Checkpoint 03. A01 and A02 independently pass all eight acceptance criteria; initial planning and Stage 01 NOT RUN records remain historical.
- Current crosswalk: P01/P02 PASS from A01 lifecycle/persistence evidence; P03/P04 PASS from A02 scope/RAG evidence. P05–P10 NOT RUN. PLAN 01 remains IMPLEMENTED & VERIFIED; PLAN 02 remains NOT YET BUILT because A03–A05 are outstanding.
- Actual native MongoDB/Qdrant/provider/HTTP/SSE results, controlled fault boundaries, failures/corrected reruns, final regressions, budget and exact cleanup/preservation/restoration are in [CONTEXT](CONTEXT.md#combined-a01a02-stage-02--2026-12-13). [MANUAL](MANUAL.md#combined-stage-02-native-runtime-reproduction) records commands. No architecture/model/ranking/dependency change was made to obtain acceptance.
- A03 NOT YET BUILT; optional UI refinement DEFERRED. Existing containers are restored to their original stopped state; no application image rebuild/recreation or Git mutation occurred. No client source/README changes. Final A05 application containers will be tested directly under its later approval, without a temporary deployment.
- Next authorized action: NONE — STOP at Checkpoint 03. Await owner review, separate commit authorization and explicit approval to begin A03. No open/provisional decision is closed by this status update.

## 1. PLAN Objective & Completion Boundary

### Required End State

- **Organization:** Create, list, inspect, rename and delete owned projects; upload PDF/TXT directly into a project; keep standalone files separate.
- **Membership:** At most 20 canonical files per project; no movement, detachment or nested hierarchy. Individual project files retain the existing file management and File Ask experience.
- **Project Ask:** Ask across all owned, ready, recovery-safe member files using the shared RAG pipeline, global Top-K 12 and HIGH thinking level.
- **Replacement:** Destructive delete-first content replacement for standalone and project files, with stable canonical identity, a new revision and no stale retrieval.
- **Grounding:** Stream answers with server-owned citations, supported partial answers or explicit abstention; preserve the verified File Ask contract.
- **Frontend:** A04 complete functional MVP using the approved neutral-black/Poppins design and existing client architecture; A05 application-wide polish is planned mandatory future work.
- **Delivery:** Rebuild and recreate the final server/client application containers, test them directly, preserve infrastructure and data, verify reproducible startup and prepare assessment submission.
- **Documentation:** Generate the final README only at the very end, after functionality and mandatory acceptance have been established.

### Completion Boundary

- No PLAN 02 capability is considered implemented or verified solely from this specification or a Codex completion report.
- PLAN 01 remains verified in its historical acceptance boundary. Any regression introduced by PLAN 02 blocks affected acceptance until resolved.
- PLAN 02 requires independently evidenced project persistence, direct ingestion, project-scoped retrieval, replacement and deletion, functional browser integration, final packaged acceptance and submission readiness.
- Local unit tests, mock-provider browser tests and static source review cannot establish real-store/provider/container acceptance.
- Application-wide visual refinement is planned mandatory A05 work under the owner-approved A04 supersession; A05 execution remains separately authorized. Preserve historical optional-polish dispositions as history.

### Assessment Alignment

The supplied ViralLens take-home brief requires a TypeScript Next.js/Tailwind/Express application built from scratch, private uploads and grounded document chat. It emphasizes citations, wrong-answer avoidance, privacy, new versions, long PDFs/tables, untrusted documents and deletion. Deliver a repository with commit history, a deployed URL or one-command startup, README, AI setup/main prompts with one genuine AI mistake and correction, and a short demo followed by the key defended decision.

Projects are Scope's chosen organizational MVP, not a claim that the brief prescribes this particular schema. Local Docker Compose delivery is selected; public cloud deployment is excluded.

## 2. Scope & Explicit Exclusions

### In Scope

| Inherited From PLAN 01                         | PLAN 02 Extension                                                |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| Auth/session/origin/rate-limit contracts       | Reuse on all new protected routes                                |
| Private standalone file CRUD                   | Private project CRUD and direct project file upload/list         |
| Index-only PDF/TXT ingestion                   | Reuse for project files and replacement                          |
| File Ask, global K=8, MEDIUM                   | Project Ask, global K=12, HIGH                                   |
| Exact owner/file/active-revision filters       | Canonical project membership resolution and scope rechecks       |
| File metadata and all-revision deletion        | Same individual operations for member files; empty-only projects |
| Functional frontend and final Docker packaging | Complete project/replacement UI and rebuilt final containers     |
| CONTEXT/MANUAL evidence                        | Final evaluator startup, README and demo/submission deliverables |

### Explicit Exclusions

| Area           | Excluded / Deferred                                                            |
| -------------- | ------------------------------------------------------------------------------ |
| Organization   | File movement, detachment, cascading project deletion, folders/nested projects |
| Collaboration  | Sharing, public links, team membership and permission delegation               |
| Content        | OCR, DOCX/Markdown/other formats, original downloads, original viewer          |
| Versioning     | User-visible history, rollback, parallel active/staged revisions               |
| AI             | New embedding spaces, reranking, query decomposition, model tools/history      |
| Infrastructure | Redis, queues, workers, distributed locks, extra application services          |
| Presentation   | Cosmetic redesign before complete MVP; optional end-stage polish               |
| Deployment     | Cloud hosting, TLS infrastructure, temporary acceptance app deployments        |
| Documentation  | README creation before final submission closure                                |

### Owner-Approved Supersessions

- The previous staged-revision proposal in PLAN 01 and its RAG skill is superseded for PLAN 02 by **destructive replacement**. Delete old indexed content before embedding/indexing new content. No dual-active availability, rollback or version collection.
- The earlier 50-file proposal is superseded by a hard maximum of **20 total canonical member files per project**.
- Project deletion is empty-only, with no implicit move/detach or cascade. This records the accepted interpretation of the owner's deletion decision.
- A04 Stage 01 delivers the complete functional MVP and approved dark/Poppins design. A04 Stage 02 owns native functional acceptance; A05 owns application-wide polish and comprehensive final acceptance.
- The previous PLAN 01 optional Stage 02B stays historically DEFERRED. Any approved final polish takes place only in PLAN 02 A05, without reopening the historical PLAN.
- Preserve the owner-approved README removal until A05's last documentation stage.

## 3. Prerequisites, Approved Stack & Authority

### Verified Baseline

The retained remote PLAN 01 branch has final commit [8c5e8da](https://github.com/RyxnDmello/scope/commit/8c5e8da6f17cef01e3855d3ec554d93841d673be). Its recorded acceptance includes 404 server tests across 24 files, 180 client tests across nine files, 15 controlled browser tests, actual final Linux Node 24.24.0 application images, live-provider/browser acceptance, restart persistence and ledgered cleanup. These are historical results, not fresh PLAN 02 checks.

- Before A01, inspect the actual local `plan-02` branch, HEAD, upstream/merge ancestry and working tree. Confirm the verified PLAN 01 commit is included. The remote checkpoint is not proof of the current local checkout or runtime state.
- Preserve existing private environments, current Compose resources, four persistent volumes, public tokenizer artifact and unrelated data. Do not regenerate secrets, reinstall dependencies or reset state unnecessarily.
- If the expected branch/baseline is absent or diverged, report the discrepancy; do not silently switch branches, reset or modify history.

### Authority Map

| Source                                         | Role                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| [Root AGENTS](../../AGENTS.md)                 | Governance, approval, locked architecture, security and evidence |
| [Server AGENTS](../../server/AGENTS.md)        | MVC, MongoDB, auth, service/model and lifecycle contracts        |
| [Client AGENTS](../../client/AGENTS.md)        | Next.js, hooks, services, validators and browser acceptance      |
| [RAG Skill](../../.agents/skills/rag/SKILL.md) | Extraction, indexing, retrieval, generation and citations        |
| [PLAN 01](../PLAN_01/PLAN_01.md)               | Verified predecessor and inherited contracts                     |
| [PLAN 01 CONTEXT](../PLAN_01/CONTEXT.md)       | Actual historical changes, failures, acceptance and decisions    |
| [PLAN 01 MANUAL](../PLAN_01/MANUAL.md)         | Reproduction and existing runtime procedures                     |
| Current PLAN / approved AMENDMENT              | New scope and explicitly authorized implementation/acceptance    |

- Use current source/configuration and executed evidence to establish observed behavior. Use approved contracts to determine intended behavior. Neither evidence nor historical instructions grant new permission.
- Read scoped instructions for the surfaces affected by the current task. No repository-wide or external style scans.
- Material decisions about dependencies, data models, public APIs, security, retrieval, provider use, infrastructure and resource budgets require owner review. Routine local choices must remain within the approved design.

### Approved Stack (Unchanged)

| Area          | Selection                                                                      |
| ------------- | ------------------------------------------------------------------------------ |
| Backend       | Node.js 24 LTS; Express 5; strict TypeScript; npm; MVC + functional services   |
| Frontend      | Next.js App Router; React; Tailwind CSS; shadcn/ui; Lucide                     |
| State / Forms | TanStack Query; memory-only Zustand auth; React Hook Form; Zod                 |
| Canonical DB  | MongoDB Atlas Local 8.0; Mongoose; model-owned indexes                         |
| Vector DB     | Qdrant v1.20.2 baseline; native dense/BM25 fusion                              |
| Parser        | `pdf-parse@2.4.5`, strict UTF-8 TXT; no OCR                                    |
| Chunker       | `@langchain/textsplitters@1.0.2`; RecursiveCharacterTextSplitter               |
| Tokenizer     | Pinned `Xenova/gpt-4o`; existing checksum verification                         |
| Embeddings    | `gemini-embedding-001`, 768 dimensions, retrieval tasks                        |
| Generation    | `gemini-3.8-flash`; File MEDIUM; Project HIGH                                  |
| Transport     | Native Fetch, REST JSON, multipart, POST-SSE; no duplicate Next backend        |
| Verification  | Vitest, Supertest, RTL, Playwright; actual final Docker runtime                |
| Packaging     | Existing single Compose file, Linux Node 24.24.0 bases, standalone Next output |

- Preserve current locked dependency versions and lockfiles; inspect actual manifests before changing them. No dependency upgrades solely because a new PLAN starts.
- Preserve prior approved Node 26 local exception where applicable; final Linux runtime remains Node 24 LTS.
- Retain the existing paid-provider model/account and data-handling decisions; verify current availability, privacy, quota and pricing before live use. A previous successful campaign is not authorization for another.

## 4. Architecture & Ownership Boundaries

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    U["Authenticated Browser"] --> W["Root Workspace"]
    W --> F["Standalone Files"]
    W --> P["Projects"]
    P --> M["Direct Member Files"]
    F --> FA["File Ask: K=8"]
    M --> FA
    P --> PA["Project Ask: K=12"]
    FA --> R["Shared RAG Service"]
    PA --> R
    R --> S["Canonical Scope Resolution"]
    S --> DB[("MongoDB")]
    S --> Q["Exact owner + file/revision filters"]
    Q --> V[("Qdrant: dense + BM25")]
    V --> G["Bounded Grounded Generation"]
    G --> AI["Gemini"]
    G --> C["Trusted Citations + SSE"]
    class U,W,F,P,M client;
    class FA,PA,R,S,Q,G,C service;
    class DB,V storage;
    class AI caution;
    classDef client fill:#2b3046,stroke:#89b4fa,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
```

### Responsibility Map

| Component           | Owns                                                                   | Must Not Own                                      |
| ------------------- | ---------------------------------------------------------------------- | ------------------------------------------------- |
| Express middleware  | Authentication, origin, validation, admission and rate limits          | Retrieval ranking or UI state                     |
| Project services    | Canonical project CRUD, membership authorization, member resolution    | Separate embeddings/retrieval/generation pipeline |
| File services       | Individual CRUD, membership-aware lifecycle, replacement orchestration | Canonical project ownership inferred from client  |
| Ingestion services  | Shared parsing, chunking, embedding, indexing and activation mechanics | Duplicate project/replacement ingestion pipeline  |
| Shared RAG services | Exact snapshot scope, retrieval, grounding, citations and rechecks     | Trusting model/client-provided authorization      |
| MongoDB             | Canonical owner, project, file status, active revision                 | Vector ranking                                    |
| Qdrant              | Derived chunks/vectors and evidence payload                            | Project membership, ownership authority           |
| Next.js             | Presentation, session-aware hooks, API/SSE consumption                 | Authorizing access or implementing another API    |
| Gemini              | Bounded embedding and tool-free generation                             | Access control, trusted provenance, persistence   |

### Development And Packaging

- Keep native server/client development with existing Docker-hosted MongoDB and Qdrant. No application image rebuild per backend amendment.
- PLAN 01 final applications were retained running. Before native acceptance, inspect actual ownership/ports and obtain approval for any necessary stop/start of those application services. Do not assume a free port or stop unrelated listeners.
- A05 rebuilds `scope-server:latest` and `scope-client:latest` and recreates the final application containers from the new images after explicit pre-Docker approval.
- Reuse the existing Scope project, network and persistent stores; no extra production/override Compose file, temporary application containers or separate acceptance deployment.
- Internal service DNS for server-to-store connections; browser-reachable public API URL at client build time; all existing host publications loopback-only. No public database ports.
- Maintain explicit additive setup before normal startup. Startup checks compatibility and performs approved bounded reconciliation; no destructive migrations or automatic re-embedding.

### Target Repository Layout

```text
scope/
├── AGENTS.md
├── compose.yml
├── package.json
├── .agents/skills/rag/SKILL.md
├── prompts/
│   ├── PLAN_01/                     # Preserve historical evidence
│   └── PLAN_02/
│       ├── PLAN_02.md
│       ├── CONTEXT.md
│       ├── MANUAL.md
│       └── AMENDMENTS/
│           ├── 01_PROJECT_MANAGEMENT_AND_FILE_MEMBERSHIP.md
│           ├── 02_PROJECT_SCOPED_RAG_AND_ASK.md
│           ├── 03_DOCUMENT_REPLACEMENT_AND_REVISION_LIFECYCLE.md
│           ├── 04_FRONTEND_INTEGRATION_AND_UI_REFINEMENT.md
│           └── 05_FINAL_ACCEPTANCE_AND_SUBMISSION.md
├── server/
│   ├── AGENTS.md
│   ├── Dockerfile
│   ├── src/                         # Existing MVC + project domain
│   └── tests/
├── client/
│   ├── AGENTS.md
│   ├── Dockerfile
│   ├── src/                         # Existing services/hooks/components + projects
│   └── tests/
└── README.md                        # A05 final stage only; absent until then
```

- This is the target layout, not authorization to scaffold all files or create all AMENDMENT prompts now.
- Follow actual repo names and scoped conventions. No wholesale restructuring or extra repository/DI layer.

## 5. Canonical Data Model & Persistence

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#cba6f7","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
erDiagram
    USERS ||--o{ SESSIONS : owns
    USERS ||--o{ PROJECTS : owns
    USERS ||--o{ FILES : owns
    PROJECTS o|--o{ FILES : contains
    PROJECTS {
        ObjectId _id PK
        ObjectId user FK
        string name
        string description
        date createdAt
        date updatedAt
    }
    FILES {
        ObjectId _id PK
        ObjectId user FK
        ObjectId project "nullable"
        ObjectId revisionId
        string name
        string description
        string status
        boolean recoveryRequired
        string mimeType
        number sizeBytes
        date createdAt
        date updatedAt
    }
```

### Project Model

| Field         | Contract                                                      |
| ------------- | ------------------------------------------------------------- |
| `_id`         | Immutable server-generated ObjectId                           |
| `user`        | Required immutable ObjectId reference to authenticated owner  |
| `name`        | Required trimmed nonempty name; reuse existing 1–255 baseline |
| `description` | Optional/default empty; reuse existing 1000-character bound   |
| `createdAt`   | Canonical creation timestamp                                  |
| `updatedAt`   | Canonical modification timestamp                              |

- Name/description bounds reuse the existing File validation baseline as the simplest proposed contract. Exact normalization and duplicate-name policy are finalized in A01; no uniqueness requirement is invented.
- No reverse `files[]`, project counter as independent authority, user-visible project revision or Qdrant project field.
- Mongoose references are not foreign-key enforcement. Services must authorize both project existence/owner and individual member ownership.

### File Model Extension

| Field                   | PLAN 02 Contract                                                     |
| ----------------------- | -------------------------------------------------------------------- |
| `_id`, `user`           | Preserve immutable identity and ownership                            |
| `project`               | Explicit null or owner-validated Project ObjectId; fixed at creation |
| `revisionId`            | Server-controlled active/managed content revision; A03 may rotate    |
| `status`                | Existing processing / ready / failed / deleting                      |
| `recoveryRequired`      | Existing durable remote-write uncertainty marker                     |
| `mimeType`, `sizeBytes` | Existing constraints; A03 updates during controlled replacement      |
| Other metadata          | Existing name, description and timestamps                            |

- A01 changes the PLAN 01 null-only TypeScript/schema/service/DTO assumptions. Existing null-project rows remain valid with no re-embedding or bulk rewrite.
- Do not accept membership changes through metadata PATCH. Do not rely on MongoDB's null matching missing fields to legitimize malformed canonical records; maintain explicit nullable membership and reject invalid state.
- A03 removes only immutability restrictions needed for server-controlled content replacement; no generic writable revision or ownership field.
- During A01 Stage 01 preserve standalone File Ask; A02 extends its canonical resolver to include individually selected member files. Do not claim member Ask works before A02 acceptance.

### Index & Setup Contract

| Collection          | Required Treatment                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `users`, `sessions` | Preserve verified indexes/constraints                                                        |
| `projects`          | Model-owned owner/newest-first listing index; proposed `{ user: 1, createdAt: -1, _id: -1 }` |
| `files`             | Preserve `{ user: 1, project: 1, createdAt: -1, _id: -1 }` and canonical ID access           |
| Qdrant              | Existing compatible collection, owner/file/revision and text indexes; no project index       |

- Extend explicit `db:setup` and startup verification for Project collection/indexes. Keep `autoCreate: false`, `autoIndex: false` and guarded validation conventions.
- Review index behavior with actual metadata and queries in approved live acceptance. No `syncIndexes`, collection reset, blind drop or new vector space.

### Capacity, Membership & Deletion

- Maximum **20 canonical member files** per project, counting processing, ready, failed, deleting and recovery-blocked records. Replacing an existing member does not allocate another slot.
- Root listing/upload remains explicit `project: null`. Project list/upload uses an exact owner/project predicate derived from the validated path. Individual file management resolves the owned file and validates its non-null parent owner/existence.
- Never accept a project ID from untrusted multipart metadata as an authorization decision. Reject client attempts to assign arbitrary ownership, revision or status.
- Coordinate project upload reservation and project deletion using the existing single-process mutation model. A simple owner/project lock shared across upload and deletion is the recommended implementation direction; A01 defines exact lock order and canonical guards. Do not hold a MongoDB transaction across provider calls.
- Enforce capacity and project existence within the same guarded membership creation boundary; a bare count followed by an unguarded create is insufficient. Reserve a slot through canonical processing-record creation before any expensive ingestion. Release unused reservation safely when creation did not occur; failed records count until deleted.
- Empty-only project deletion: no canonical members in any lifecycle state. Return a conflict for nonempty or busy project; do not delete vectors or detach member files automatically. A project cannot be deleted while an accepted upload can still create a member.
- Single-server MVP only. Process-local locks plus guarded MongoDB operations do not establish distributed serialization. Restart reconciliation covers both standalone and project files; no orphan creation on approved concurrent paths.

## 6. Authentication, Authorization & Session Lifecycle

- Preserve verified HS512 JWT, active persisted session, Argon2id, opaque HMAC-hashed refresh cookie, exact-origin mutation protection and memory-only client access token.
- New routes use existing authorization, strict ObjectId/input validators, safe errors and origin middleware. No new auth mechanism or separate project token.
- User ID always comes from authenticated server locals. Project path IDs are untrusted selectors. A foreign and missing resource receive equivalent not-found responses; never reveal foreign project or file existence.
- Validate project ownership before reading its members, allocating ingestion admission or provider work where possible. For member-file direct routes, verify the canonical file owner and parent relationship; no bypass through a guessed file ID.
- Do not accept raw client filter objects or rely on project list visibility for API authorization. Protect lifecycle mutations with exact owner, membership, status and revision predicates.
- Preserve existing safe retry, cookie rotation, session-generation retirement and cross-account cache/stream isolation. Never automatically replay unsafe uploads, replacement, deletion or Ask.
- Shared rate/admission budgets apply across standalone, project and replacement entry points; no route-specific multiplication of the existing provider budgets.

## 7. Document Lifecycle, Ingestion & Destructive Replacement

### Shared Ingestion

- Preserve one parser/chunker/embed/index implementation. A01 extends membership creation, A03 reuses the indexing mechanics for an existing canonical file. Do not duplicate the PLAN 01 ingest pipeline.
- One PDF or strict UTF-8 TXT per request; existing 20 MiB, 300-page, 1000-chunk and bounded parsing constraints remain. Original bytes remain request-owned memory; no original storage, viewer, reconstruction or durable job queue.
- Complete multipart receipt transfers ownership to the server until awaited ingestion settles, even if the browser disconnects. Incomplete transfers fail safely. Hold the existing shared upload lease until actual awaited work finishes.
- A01 extends initial processing creation, exact membership predicates, File DTO mapping, cleanup and startup reconciliation. Use explicit canonical IDs and safely settled owner/file/revision cleanup for both scopes.
- Ready activation requires acknowledged complete indexing, no remote-write uncertainty and exact canonical confirmation. Check the deadline before activation dispatch; exact confirmed ready completion may succeed if the deadline expires during dispatch/confirmation. Do not compensate committed ready data.

### Replacement Policy — Delete First, Re-Ingest

**LOCKED:** Destructive replacement; old indexed content is removed before new content is embedded/indexed. Preserve file ID, owner and project membership. No staged concurrent revision, separate Revision collection, version history or rollback. This is a deliberately simpler availability trade-off for the MVP.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
flowchart TD
    R["Owned ready file: R1"] --> V["Validate replacement + acquire mutation lock"]
    V --> P["Confirm status=processing, keep R1 identity"]
    P --> D["Delete and confirm old indexed content"]
    D --> N["Assign new revision R2 while unavailable"]
    N --> I["Shared parse / chunk / embed / index"]
    I --> A["Guarded activation + confirmation"]
    A --> F["Ready: R2 only"]
    P -.-> E["Failed or recovery-blocked; no Ask"]
    D -.-> E
    N -.-> E
    I -.-> E
    E --> T["Retry replacement when recovery-safe, or delete"]
    class R,F verified;
    class V,P,D,N,I,A service;
    class E,T caution;
    classDef verified fill:#303f35,stroke:#a6e3a1,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
```

### Approved Minimal Recovery Implementation (A03)

- Reuse `status`, `revisionId` and `recoveryRequired` on File; no new persistent version model. Exact predicates and crash boundaries must be specified in A03 before implementation. A03 owner approval resolves D06/D07; see its exact guarded implementation and stage evidence.
- Authenticate, validate the file identity and replacement multipart/media/size before destructive work. Full parse/chunk/embedding can still fail later. Warn the user that replacing content is irreversible and may leave a failed document requiring re-upload.
- Admit replacement only for an owned ready or explicitly recovery-safe failed record. Reject processing/deleting/uncertain records and concurrent conflicting mutations. Coordinate existing file lock and canonical conditional updates; no overlapping replacement, deletion or metadata edits.
- Confirm the canonical transition to `processing` before deleting old content. While processing, neither File Ask nor Project Ask may use this document. Leave the old `revisionId` as the managed cleanup identity until old indexed content has been positively removed; never advance the pointer past uncleared content.
- With no unresolved writes, delete the exact old owner/file/revision and confirm all-file absence through a read-only count. Any residual revision blocks rotation; replacement never performs broad deletion or discovers cleanup authority from a count.
- Generate a new revision ID only for the new content; guard rotation of the canonical revision and its MIME/size against the exact old state. Confirm the new processing identity before any new upsert. If rotation acknowledgement is ambiguous, read canonical state before dispatching more work. If it cannot be confirmed, stop safely.
- Reuse the shared ingestion batch path. Persist `recoveryRequired: true` before each vector upsert, clear only after positive completion acknowledgement and exact guarded update. Keep unknown remote-write completion quarantined; delete/count cannot fence a delayed upsert. Do not automatically clear uncertainty on restart or retry.
- On confirmed new ready activation, return the updated DTO. If activation acknowledgement is lost, resolve the exact canonical state first; do not compensate a confirmed active revision. Old content is never resurrected after destructive cleanup.
- On failure after old cleanup, retain an unavailable failed record; clean the exact safely settled new revision. If the old cleanup or canonical transition is unconfirmed, preserve sufficient current identity/status to retry or reconcile without losing cleanup ownership. If unresolved remote writes exist, retain recovery protection and require approved recovery.
- Restart: extend the existing bounded reconciliation to all memberships and replacement interruption boundaries. If interruption precedes revision rotation, the old pointer still identifies cleanup; if it follows rotation, the new pointer identifies cleanup because the old deletion was confirmed. Mark interrupted work failed, clean only safely settled exact scopes, preserve uncertainty and block startup where the existing policy requires it. Do not silently promote interrupted work to ready.
- Failed replacement can be retried with new bytes only after required recovery/cleanup is confirmed. No old-byte restoration is possible. A failed record still occupies its project slot until successful replacement or deletion.
- No multi-store atomicity, hard cancellation, distributed lock or retrospective erasure of prior answers/provider disclosures is claimed.

### Replacement Metadata (Approved Default)

| Field              | Treatment                                                      |
| ------------------ | -------------------------------------------------------------- |
| File ID, owner     | Preserve                                                       |
| Project membership | Preserve; never move the file                                  |
| Name, description  | Preserve; use metadata PATCH for changes                       |
| `createdAt`        | Preserve                                                       |
| `revisionId`       | New server-generated revision                                  |
| MIME, size         | Update to validated replacement bytes at controlled transition |
| `updatedAt`        | Update through canonical mutation                              |
| Public status      | Processing until ready; failed on safely established failure   |

- Permit PDF-to-TXT and TXT-to-PDF replacement within existing validation; use the new MIME for trusted page provenance. No second file record and no extra project slot.
- A03 finalizes exact failed DTO semantics and error handling. Never show old content as ready after deletion; if metadata reflects a managed failed revision, status remains unavailable.

### Permanent Deletion (Preserved)

- Individual deletion marks unavailable, removes all owned file revisions, confirms cleanup, then removes canonical metadata. Retry a deleting record safely; 204 only after the required cleanup/canonical absence is established.
- Never remove canonical ownership while unknown vector writes may still arrive. Preserve recovery state and return safe failure.
- Project deletion remains empty-only; explicitly delete its individual files first. Do not interpret replacement as deleting/recreating the canonical record or deleting the project.

## 8. Authorized Retrieval, Grounding & Citations

### Shared Scope Resolution

| Ask Policy      | File Ask                             | Project Ask                           |
| --------------- | ------------------------------------ | ------------------------------------- |
| Public selector | `fileId` in path                     | `projectId` in path                   |
| Internal IDs    | `[fileId]`                           | All eligible owned canonical members  |
| Membership      | Owned standalone or owned member     | Exact requested owned project         |
| Top-K           | 8 globally                           | 12 globally                           |
| Thinking level  | MEDIUM                               | HIGH                                  |
| Query embedding | One per question (bounded retries)   | Same                                  |
| Prefetch depth  | 32 dense + 32 lexical                | 48 dense + 48 lexical                 |
| Citation IDs    | S1–S8 within actual selected sources | S1–S12 within actual selected sources |

- Extend server-internal scope context to distinguish individual file and exact project scope. Do not accept file arrays, revision arrays, membership, Top-K, thinking level or history from the public request.
- For individual member-file Ask, verify both owned file and its valid owned parent; select exactly that file. Do not expand to the entire project merely because it is a member.
- For Project Ask, resolve project ownership then all owned `ready` / `recoveryRequired: false` members with valid canonical revisions. Exclude processing, failed, deleting and unresolved-recovery members. No eligible members: safe 409 before embedding/count/vector/generation. Do not query Qdrant with empty filters.
- Resolve the complete bounded membership independently of list pagination. Maximum 20 canonical members; reject inconsistent oversized/invalid state without truncating to the first page. Normalize/deduplicate IDs and validate every selected pair.
- Capture immutable request-start scope and source metadata. Recheck project ownership/existence and exact selected file membership, owner, readiness, recovery state, active revision and MIME at existing evidence-bearing boundaries. Preserve snapshot names on harmless rename. New uploads do not expand an existing request. A selected file becoming unavailable/changed invalidates successful completion; do not silently substitute another revision or file.
- Recheck before evidence-bearing context counts, generation and successful terminal completion, preserving existing operation deadlines. No per-delta database polling or mutation lock during generation. Already delivered provisional output or external disclosure cannot be retracted; this is bounded snapshot consistency, not an atomic distributed read.

### Exact Retrieval Filter

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
flowchart LR
    S["Authorized snapshot: owner + exact pairs"] --> D["Dense prefetch"]
    S --> B["Native BM25 prefetch"]
    D --> F["RRF with same filter"]
    B --> F
    F --> K["Global Top-K 8 or 12"]
    K --> C["Validate every hit and provenance"]
    C --> G["Bounded context + generation"]
    class S,D,B,F,K,C,G service;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
```

- Qdrant filter is authenticated owner AND OR-of-complete `(file_id, revision_id)` pairs. Never independent file-ID and revision-ID sets, which admit cross-pair mismatches.
- Apply the same exact filter to both prefetch branches and fusion. Existing dense cosine, native BM25 text index, RRF equal weights `[1, 1]`, `k=2`, BM25 `k=1.2`, `b=0.75`, candidate depth `4 × K` remain unchanged.
- Rank all eligible chunks globally. No per-file Top-K, quota, arbitrary threshold, rerank, query decomposition or unrestricted retrieval followed by authorization filtering.
- Validate returned owner/pair, canonical MIME/page provenance, UUID, finite score, bounded text and duplicate/conflicting identity before evidence use. Fail closed on unexpected membership. Qdrant never owns project membership or authoritative filenames.
- Replacement invalidates the old pair before removal and never reactivates it. Old, staged, foreign and cross-project points must not influence ranking or citations.

### Context, Generation & Provenance

- Preserve locked embedding space, task types, exact provider counts, 512/64 chunk targets and current token/batch limits. Same native provider SDK, no additional LLM pipeline.
- Existing generation input 16384 tokens and output/thinking 8192; preserve count margin max(512, ceil(5% of count)) and whole-chunk reduction. Project K=12 is a retrieval maximum, not a promise that 12 chunks fit generation context.
- Use only authorized selected evidence. Treat questions, filenames, document text and provider output as untrusted. No tools, prior conversation or external knowledge as evidence.
- Preserve eight-field trusted citation DTO: `sourceId`, `fileId`, `fileName`, `revisionId`, `chunkId`, `pageStart`, `pageEnd`, `excerpt`. Canonical metadata supplies file/revision/name/MIME; validated payload supplies chunk and physical page/excerpt. TXT pages are null; PDF pages are positive inclusive physical pages.
- Assign request-local source IDs; accept exact `[S1]` syntax (including `[S10]`–`[S12]` when actually present), never grouped or invented markers. Deduplicate citations in first-use order. Preserve complete bounded chunk excerpts.
- Fully supported or supported partial answers use `answered` with cited evidence; unsupported parts acknowledged. Conflicting evidence: cite both and explain without inventing reconciliation. No substantive evidence: exact internal abstention sentinel, friendly user text and no citations. Project wording should be scope-appropriate without changing sentinel or transport contract.
- Verify successful provider STOP/iterator completion, suppress thought parts and malformed protocol, preserve existing timeout/cancellation and strict terminal checks.
- Valid membership/citations do not prove factual accuracy; evaluate grounding, especially cross-document questions and known extraction limitations.

## 9. Public API & Native SSE

### API Conventions

- Keep verified health/auth routes and standalone file contracts unchanged except for extending individual owned member-file access and nullable `projectId` serialization.
- All new endpoints protected; strict validators reject unexpected fields and malformed IDs. JSON/multipart limits, safe errors, exact mutation Origin and credential behavior inherited.
- Proposed route names and DTO shapes below are the planning baseline approved in the roadmap; A01/A02/A03 prompts finalize details against current source. No public API may accept untrusted server policy or ownership fields.

### Projects (A01)

| Method | Endpoint                         | Semantics                                              | Success |
| ------ | -------------------------------- | ------------------------------------------------------ | ------- |
| POST   | `/api/projects`                  | Create owned project from name/description             | 201     |
| GET    | `/api/projects`                  | Paginated owned projects, newest-first                 | 200     |
| GET    | `/api/projects/:projectId`       | Owned metadata                                         | 200     |
| PATCH  | `/api/projects/:projectId`       | Name and/or description only                           | 200     |
| DELETE | `/api/projects/:projectId`       | Empty-only deletion                                    | 204     |
| GET    | `/api/projects/:projectId/files` | Paginated member files, all lifecycle states           | 200     |
| POST   | `/api/projects/:projectId/files` | Direct multipart upload; shared ingestion and capacity | 201     |

```json
{
  "id": "<project-objectid>",
  "name": "Company Policies",
  "description": "Private employee policies",
  "createdAt": "<iso-timestamp>",
  "updatedAt": "<iso-timestamp>"
}
```

- Proposed project list `{ projects, total, limit, offset }`; reuse existing pagination defaults/ranges (50, 1–100, nonnegative offset) and deterministic createdAt/\_id ordering. Member-file list uses existing File page DTO. No derived member-count field required; if needed UI may use list total. No internal owner or reverse membership array in DTO.
- Direct upload accepts the same multipart `file` and optional `name`/`description` as standalone upload, with membership resolved from path. Project capacity check counts all records; invalid/foreign/busy/full requests do not dispatch expensive work.
- File DTO keeps all ten existing fields; `projectId` changes from null-only to canonical string or null. Serialize ObjectId explicitly. No recovery internals or original bytes.
- `GET /api/files` and `POST /api/files` remain standalone-only. `GET`, `PATCH`, `DELETE /api/files/:fileId` apply to any owned valid member or standalone file after A01; File Ask member support is A02.

### Project Ask (A02)

`POST /api/projects/:projectId/ask`

```json
{
  "question": "What is the annual leave allowance and when does it expire?"
}
```

- File Ask remains `POST /api/files/:fileId/ask` with the same strict question-only body. Shared rate/admission and existing pre-header error/SSE handling. No per-project file selection UI or client override in this MVP.
- On valid scope stream `Content-Type: text/event-stream`, `Cache-Control: no-cache, no-transform`; preserve existing events and exact DTO.

```text
event: delta
data: {"text":"The allowance is 25 days [S1] and unused leave expires in March [S2]."}

event: citations
data: {"citations":[{"sourceId":"S1","fileId":"<file-a>","fileName":"Leave.pdf","revisionId":"<revision-a>","chunkId":"<uuid-a>","pageStart":1,"pageEnd":1,"excerpt":"Annual leave: 25 days."},{"sourceId":"S2","fileId":"<file-b>","fileName":"Benefits.txt","revisionId":"<revision-b>","chunkId":"<uuid-b>","pageStart":null,"pageEnd":null,"excerpt":"Unused leave expires in March."}]}

event: done
data: {"status":"answered"}

```

- Illustrative placeholders only. Actual IDs must satisfy existing canonical ObjectId/UUID validators. Event order: zero or more deltas, exactly one citations event, exactly one done, EOF. Valid abstention has explanatory delta, empty citations and abstained done. Post-header error is terminal with no done; incomplete EOF is not success.

### Replacement (A03)

`PATCH /api/files/:fileId/replace`

- Owner-approved multipart replacement endpoint; the previous PUT proposal is superseded. Exactly one replacement `file`; existing name/description preserved, no project/user/revision/status override. Reuse upload/media/admission/deadline policy.
- Success: 200 updated ready File DTO with same file ID and new revision. No success before confirmed deletion of old content and complete new activation.
- On destructive failure return safe error; client refreshes metadata/list and shows actual unavailable state. No automatic retry/replay or promise of rollback.

### Error Policy

| Boundary                          | Required HTTP / Treatment                                        |
| --------------------------------- | ---------------------------------------------------------------- |
| Missing/foreign project or file   | 404, equivalent non-disclosing resource error                    |
| Invalid input / unsupported media | Existing 400/413/415/422 conventions                             |
| Nonempty/busy/full project        | 409 safe conflict; distinguish capacity and busy in stable codes |
| Empty eligible Ask scope          | 409 safe not-ready conflict; no expensive calls                  |
| Owned non-ready/busy file         | Existing 409 `FILE_NOT_READY` / `FILE_BUSY`                      |
| Auth/origin/admission             | Existing 401/403/429 contracts                                   |
| Recovery/cleanup/provider         | Existing safe 503/504 handling as applicable                     |

- Finalize only needed new project-specific codes in A01/A02 and central `ApiError` mapping; do not proliferate error types or leak internal exceptions. Preserve `{ error, code }` in JSON and SSE error payloads.

## 10. Browser Routes, State & Session Isolation

### Required Routes

| Route                       | Responsibility                                              |
| --------------------------- | ----------------------------------------------------------- |
| `/`                         | Protected workspace: projects and standalone files          |
| `/login`, `/register`       | Existing authentication journeys                            |
| `/files/[fileId]`           | Existing individual details and File Ask for any owned file |
| `/projects/[projectId]`     | Project details, member list, upload and management         |
| `/projects/[projectId]/ask` | Dedicated project-scoped Ask                                |

- No duplicate File Ask route under projects. Selecting a member opens `/files/[fileId]`; navigation back to its valid project or root uses the canonical public membership and existing route guards.
- No separate `/files` listing, file movement, nested routes for folders, or persistent chat history. Root remains the main workspace.
- Present project create/edit/delete and direct upload; project capacity, busy state and nonempty-delete errors must be clear. Individual members reuse File actions and Ask UI.
- Only enable Ask for eligible scope; server remains authoritative. Empty/failed-only projects display honest guidance. Do not show fake readiness, progress, document counts or successful mutations.
- Replacement requires explicit destructive confirmation and PDF/TXT selection; explain temporary unavailability and no rollback. On failure or ambiguous completion, refetch canonical state. No optimistic ready status or automatic unsafe replay.

### Historical A04 Stage 01 — Foundation-Only Policy (Superseded)

- Extend strict DTOs/validators, project services/hooks, project-specific TanStack Query keys, replacement service, shared request handling and scope-aware SSE/citation validation. Keep JSX/page-level product UI changes for A05.
- Preserve service–hook–component responsibility, singular `@type/*`, scoped style conventions and memory-only Zustand authentication. Hooks directly invoke domain services through the existing shared native Fetch layer. No second HTTP client or state owner.
- File DTO validator accepts `projectId` as canonical string or null. Project list/membership validators reject malformed IDs, inconsistent pagination and invalid DTOs.
- Extend citation/source validation to K=8 for File Ask and K=12 for Project Ask. Audit existing S1–S8 assumptions in schema, marker parsing, rendering, stream buffer limits and tests; do not merely broaden regex or accept arbitrary source IDs.
- Keep identical SSE event names and citation DTO if possible. Proposed simple browser validation: capture complete bounded eligible project metadata (maximum 20 members) before asking, validate citation pair and page provenance against the request-local map; if a valid server snapshot differs due to concurrent changes, fail safely and offer explicit refresh/retry. This map is only client consistency checking, never authorization; the server owns the real scope. A04 finalizes exact snapshot synchronization/validation and any necessary minimal protocol change with approval. Do not treat a partial paginated list as complete or trust model-supplied membership.
- Preserve fragmented UTF-8, bounded SSE parsing, strict terminal event sequence, marker order/uniqueness, unknown source rejection, EOF validation, safe Markdown and link handling, no raw HTML/external images, and provisional-vs-completed response distinction.
- Maintain account/session-generation isolation of all project/file queries and pending actions. Cancel/retire streams on route/scope/session change and user Stop; suppress late callbacks. Clear affected chat state on replacement/revision change. Project Ask must retire or invalidate stale local exchanges appropriately when membership/revisions change; do not claim previous displayed answers can be retracted from another browser.
- Preserve single-flight refresh, at most existing bounded eligible GET retry, no retry/replay for unsafe mutations or Ask, and explicit ambiguous-outcome recovery.

### Historical A05 Functional MVP & Optional Polish (Superseded)

- Integrate root projects + standalone list, project CRUD/member workspace, dedicated Project Ask, and destructive replacement UI. Reuse existing domain components, accessible dialogs, loading/error/empty states, file cards/list and chat surfaces as appropriate.
- Retain direct route loading, reload/session restoration, pagination, cancellation, focus and keyboard accessibility, responsive usability, safe citations and account isolation.
- Build only functional MVP first. No visual redesign during A04. Optional end-stage polish requires separate owner approval after functional native-browser acceptance and before final container builds. If declined, record DEFERRED; mandatory functional accessibility/usability remains required.

## 11. Configuration & Resource Budgets

| Boundary                  | Inherited / Approved Policy                                                  |
| ------------------------- | ---------------------------------------------------------------------------- |
| Project capacity          | 20 canonical files, all lifecycle states; concurrency-safe enforcement       |
| Upload / replacement      | One PDF/TXT, 20 MiB; 300 PDF pages; 1000 chunks                              |
| Name / description        | File 255 / 1000; same proposed project baseline                              |
| Chunking                  | 512 token target / 64 overlap target; page-local PDF                         |
| Embedding                 | 768 dimensions; exact model counts <=2000; batches <=16; 2 transient retries |
| Ingestion admission       | 1 per user / 2 global; 10 attempts per user per 15 min, shared               |
| Ingestion / provider      | 300000 ms overall / existing 30000 ms provider attempt baseline              |
| Ask                       | 2000 code points; 2 per user / 6 global; 60 attempts per user per 15 min     |
| Ask deadline              | Existing 120000 ms request-owned bound                                       |
| Retrieval                 | Global K=8 or 12; candidate depth 4 × K; exact paired filters                |
| Generation context/output | 16384 input including margin / 8192 output including thinking                |
| Restart recovery          | Existing bound of 100 interrupted ingestion records; all memberships         |
| Provider campaign         | Separate owner-approved exact targets, budgets, privacy and cleanup          |

- Numeric settings above are existing checked baselines except the newly approved project capacity. Validate actual source/env and units; no silent changes to limits, model IDs, chunk policy or ranking.
- Keep server-only secrets in ignored environment files; only the existing public API URL belongs in `NEXT_PUBLIC_*`. Preserve blank, sectioned `.env.example` assignments; existing setup helper generates defaults without overwriting private files.
- Existing public tokenizer revision/checksum and offline image runtime remain unchanged. No implicit tokenizer download during normal ingestion.
- Live budget includes counting, embeddings, generation, retries, thinking and uncertain dispatches. Establish conservative bounded reservations and record observed vs estimated usage. Do not reuse PLAN 01's allowance or claim audited billing from estimates.
- Shared project/file Ask and upload/replacement limits must prevent bypass via alternating endpoints. No increased per-project model context or multiplied Top-K per member.

## 12. Delivery Workstreams & Dependencies

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
flowchart TD
    P["PLAN 01 verified"] --> A["A01 Stage 01: Project backend"]
    A --> C1["Checkpoint 01: STOP / review"]
    C1 --> B["A02 Stage 01: Project RAG"]
    B --> C2["Checkpoint 02: STOP / review"]
    C2 --> L["Separate combined A01 + A02 Stage 02 prompt"]
    L --> C3["Checkpoint 03: independent verified acceptance"]
    C3 --> R["A03: replacement implementation + approved runtime"]
    R --> C4["Checkpoint 04: verified replacement"]
    C4 --> F["A04 Stage 01: complete functional MVP / local checks"]
    F --> G1["STOP: separate native runtime approval"]
    G1 --> N["A04 Stage 02: native functional acceptance"]
    N --> C5["Checkpoint 05: full A04 + P07 / STOP"]
    C5 --> D["A05: application-wide polish + final acceptance"]
    D --> K["A05 04A: packaging preparation"]
    K --> G["STOP: explicit pre-Docker approval"]
    G --> H["A05 04B: rebuild final containers + acceptance"]
    H --> S["A05 05: submission preparation"]
    S --> E["A05 06: README at very end + closure"]
    E --> Z["Final checkpoint: PLAN 02 verified if all required evidence passes"]
    class P verified;
    class A,B,L,R,F,N,D,K,H,S,E planned;
    class C1,C2,C3,C4,G1,C5,G,Z caution;
    classDef verified fill:#303f35,stroke:#a6e3a1,color:#cdd6f4;
    classDef planned fill:#36354d,stroke:#b4befe,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
```

### Execution Ledger — Historical Initial State (A04/A05 Superseded)

| Step | Authorized Scope When Approved                          | Expected Checkpoint Status                          | Initial Evidence |
| ---- | ------------------------------------------------------- | --------------------------------------------------- | ---------------- |
| 01   | A01 Stage 01 only                                       | A01 `IMPLEMENTED, UNVERIFIED`                       | NOT RUN          |
| 02   | A02 Stage 01 only                                       | A02 `IMPLEMENTED, UNVERIFIED`                       | NOT RUN          |
| 03   | A01 + A02 combined Stage 02, separate prompt            | Independent A01/A02 `IMPLEMENTED & VERIFIED`        | NOT RUN          |
| 04   | A03 all stages, internal review gates preserved         | A03 `IMPLEMENTED & VERIFIED`                        | NOT RUN          |
| 05   | A04 Stage 01 only                                       | A04 foundation checked; full frontend not complete  | NOT RUN          |
| 06   | A05 remaining frontend, packaging, acceptance, delivery | A04/A05 and PLAN 02 verified only on mandatory PASS | NOT RUN          |

- A01 Stage 01 → Checkpoint 01 → A02 Stage 01 → Checkpoint 02 → separate prompt for combined A01/A02 Stage 02 → Checkpoint 03. No independent A01/A02 live campaign before the combined stage.
- A03 covers all its stages within the amendment, including local implementation and separately approved actual acceptance. No next amendment until Checkpoint 04. Completion of A03 Stage 01 does not authorize live operations.
- Current A04 sequence: complete functional Stage 01/local verification → STOP → separately approved native Stage 02 → Checkpoint 05 on seven full PASS/P07 → STOP. A05 polish/comprehensive final acceptance follows separate approval; no packaged claim from A04.
- Checkpoints are review boundaries, not automatic commit authority. A separate instruction is required to stage/commit/push/merge or begin a successor. Preserve branch history and unrelated changes.
- Every authorized stage ends with an explicit FINISHED or STOPPED — INCOMPLETE/BLOCKED declaration, exact scope status, actual verification results, outstanding work and next approval needed. No implicit progress to the next stage.

### AMENDMENT 01 — Project Management & File Membership

**Objective:** Establish private project persistence, membership-aware individual file management and direct project ingestion.

| Requirement | Planned Work                                                      |
| ----------- | ----------------------------------------------------------------- |
| R01         | Project model, validated DTOs, owner-scoped CRUD/list and indexes |
| R02         | Nullable File membership and explicit serialization               |
| R03         | Root/member listing separation; parent and owner authorization    |
| R04         | Direct member upload via shared ingestion, 20-file capacity       |
| R05         | Empty-only project deletion; upload/deletion coordination         |
| R06         | Setup/startup/reconciliation across both file scopes              |
| R07         | Deterministic tests and documentation                             |

- Stage 01 only: implement, test with mocked stores/provider plus existing real local primitives, run local regression/type/build/import/format/diff checks, reconcile documentation and STOP at Checkpoint 01.
- No Docker commands, live DB/index writes, Gemini or UI work. A02 may begin only after A01 Stage 01 review; its actual integration prerequisite is the accepted implementation, not premature live verification.

| ID     | Acceptance Criterion                                               | Required Evidence                             | Initial |
| ------ | ------------------------------------------------------------------ | --------------------------------------------- | ------- |
| A01.01 | Project model/DTO/strict CRUD and indexes                          | Deterministic + actual MongoDB/native API     | NOT RUN |
| A01.02 | Owner/parent authorization, foreign/missing equivalence            | Native HTTP and zero side effects             | NOT RUN |
| A01.03 | Root vs project list, deterministic paging, member individual CRUD | Actual canonical state and API                | NOT RUN |
| A01.04 | PDF/TXT direct upload, exact membership and complete indexing      | Actual stores + approved live embeddings      | NOT RUN |
| A01.05 | Capacity 20, no 21st member, no duplicate reservation on races     | Controlled concurrency + real canonical state | NOT RUN |
| A01.06 | Empty-only deletion, nonempty rejection, no upload/delete orphan   | Race/fault tests and native API               | NOT RUN |
| A01.07 | Additive setup, reconciliation, old standalone compatibility       | Real metadata/restart and no data loss        | NOT RUN |
| A01.08 | Regression, exact fixture cleanup, evidence/reproduction           | Local and combined runtime ledger             | NOT RUN |

**Checkpoint 01:** A01 Stage 01 FINISHED if local requirements pass; amendment `IMPLEMENTED, UNVERIFIED`. Runtime acceptance explicitly outstanding. Await approval for A02 Stage 01.

### AMENDMENT 02 — Project-Scoped RAG & Ask

**Objective:** Extend the shared array-based RAG pipeline to project scope and individual member-file Ask, preserving all ranking and grounding contracts.

| Requirement | Planned Work                                                            |
| ----------- | ----------------------------------------------------------------------- |
| R01         | Project Ask endpoint, strict question-only validation and shared limits |
| R02         | Server-owned bounded membership resolution and empty-scope handling     |
| R03         | Individual member-file Ask, exact scope context and canonical rechecks  |
| R04         | Global K=12/HIGH; existing dense/BM25/embedding/context pipeline        |
| R05         | Trusted multi-document citations and source identifiers through S12     |
| R06         | Preserve SSE, cancellation, safe errors and File Ask compatibility      |
| R07         | Deterministic tests, semantic dataset and runtime campaign plan         |

- Stage 01 only: implement and locally verify. No live provider/store/Docker calls; do not begin A03 or frontend work.
- Audit existing null-project and eight-source assumptions across affected server code/tests. Keep public stream contract and reuse one SSE adapter path where justified, not a speculative transport rewrite.

| ID     | Acceptance Criterion                                             | Required Evidence                                          | Initial |
| ------ | ---------------------------------------------------------------- | ---------------------------------------------------------- | ------- |
| A02.01 | Project authorization and full eligible membership resolution    | Native API + real MongoDB; no expensive calls on rejection | NOT RUN |
| A02.02 | File Ask isolates one standalone/member file; project scope K=12 | Controlled and actual retrieval                            | NOT RUN |
| A02.03 | Exact owner/pair filters in both branches and fusion             | Query inspection + real adversarial points                 | NOT RUN |
| A02.04 | Snapshot rechecks, cancellation and lifecycle invalidation       | Controlled race + native HTTP/SSE                          | NOT RUN |
| A02.05 | Grounded single-/multi-document and conflicting-evidence answers | Approved live semantic campaign                            | NOT RUN |
| A02.06 | Trusted citations including IDs above S8, page provenance        | Controlled parser/contract tests + live evidence           | NOT RUN |
| A02.07 | Partial/abstention, injection, malformed/error stream boundaries | Live semantic + deterministic/native faults                | NOT RUN |
| A02.08 | Shared admission, File Ask regressions, budget and cleanup       | Actual checks and independent ledger                       | NOT RUN |

**Checkpoint 02:** A02 Stage 01 FINISHED if local requirements pass; amendment `IMPLEMENTED, UNVERIFIED`. A01 remains unverified. Await separate combined Stage 02 prompt/approval.

### Combined A01 + A02 — Stage 02 Runtime & Semantic Acceptance

- Generate a dedicated execution prompt after Checkpoint 02; do not embed blanket live permission into either coding prompt.
- Preflight exact MongoDB database/Qdrant collection, existing resources/ports, approved additive setup, synthetic fixture ledger, provider models/privacy/budget, fault boundaries and cleanup. Confirm any necessary stops of existing application containers separately.
- Execute actual native Express HTTP against real stores. Prove A01 canonical/project capacity/CRUD/ingestion and A02 shared retrieval, multi-document answers, scope isolation and rechecks. Use same controlled ledgered documents where dependencies overlap; do not unnecessarily repeat ingestion campaigns.
- Evaluate project questions with the new dataset (Section 13); preserve original PLAN 01 corpus and exercise affected File Ask regressions. Track semantic failures, diagnosis and targeted fixes; rerun affected/full dataset as appropriate. No silent policy or model changes to make tests pass.
- Complete A01 and A02 independent acceptance matrices. A pass in one does not verify the other. Clean only ledgered fixtures, confirm exact absence and unrelated-data preservation, restore approved service state.

**Checkpoint 03:** Each amendment `IMPLEMENTED & VERIFIED` only if its own required acceptance passes; otherwise report outstanding criteria and STOP. A03 requires both verified or explicit revised approval.

### AMENDMENT 03 — Document Replacement & Revision Lifecycle

**Objective:** Implement and verify destructive replacement without stale retrieval, reusing the existing canonical record and shared ingestion pipeline.

| Requirement | Planned Work                                                         |
| ----------- | -------------------------------------------------------------------- |
| R01         | Finalize minimal existing-field recovery contract and PATCH endpoint |
| R02         | Owner/membership admission, destructive confirmation semantics       |
| R03         | Confirm unavailable state, remove old vectors before new indexing    |
| R04         | Guard revision/MIME/size rotation and reuse shared ingestion         |
| R05         | Failure compensation, uncertainty protection and restart recovery    |
| R06         | File/Project Ask revision isolation, deletion and race regression    |
| R07         | Local + separately approved native runtime acceptance                |

- A03 covers all stages. Stage 01: code/local tests/documentation; STOP for review before Stage 02 actual runtime. Stage 02: approved native HTTP, real stores, bounded live provider and controlled faults. No frontend implementation or application rebuild.
- Resolve exact recovery predicates and failed-state metadata before coding. Keep the owner-delegated approach minimal; if existing fields cannot preserve cleanup identity for every required boundary, STOP for a focused decision rather than silently adding a version system or weakening recovery.

| ID     | Acceptance Criterion                                                            | Required Evidence                                       | Initial |
| ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------- | ------- |
| A03.01 | Destructive replacement preserves canonical ID/owner/member/metadata            | Native HTTP, actual MongoDB and vector identities       | NOT RUN |
| A03.02 | Old content unavailable before delete; no new indexing before confirmed cleanup | Ordered operations + real store checks                  | NOT RUN |
| A03.03 | New revision ready only after confirmed complete indexing                       | Actual PDF/TXT replacement and provider evidence        | NOT RUN |
| A03.04 | New File/Project Ask excludes old and mismatched revision points                | Real retrieval including controlled stale-point fixture | NOT RUN |
| A03.05 | Invalid/failed/timeout/ambiguous writes and activation outcomes safe            | Controlled faults + real-store boundary                 | NOT RUN |
| A03.06 | Restart reconciliation, retry/deletion and no lost cleanup identity             | Actual restart and targeted fault evidence              | NOT RUN |
| A03.07 | Replacement vs deletion/edit/Ask concurrency and capacity invariance            | Deterministic races + native lifecycle tests            | NOT RUN |
| A03.08 | Regression, exact cleanup and preservation; reproducible evidence               | Full relevant local/native checks                       | NOT RUN |

**Checkpoint 04:** A03 all mandatory stages FINISHED / `IMPLEMENTED & VERIFIED` only after actual acceptance; otherwise STOP with incomplete status. Await A04 Stage 01 approval.

### AMENDMENT 04 — Frontend Integration & MVP Completion

- Authoritative execution specification: [A04](AMENDMENTS/04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md).
- Stage 01: complete functional routes/UI and R01–R07, deterministic T01–T11, independent seven-row local matrix, explain-back, reproducible docs, frozen runtime fixtures/proposed campaign; STOP for owner review.
- Stage 02: separately approved native B01–B16 and twelve frozen semantic cases, actual browser/API/store/provider evidence, exact cleanup/preservation/restoration; no app images/containers or Git. Checkpoint 05 only after full seven-row PASS and P07.
- After local PASS: Stage 01 FINISHED / IMPLEMENTED & VERIFIED within deterministic boundary; Functional MVP UI and A04 IMPLEMENTED, UNVERIFIED; Stage 02/P07 full NOT RUN. PLAN 02 remains NOT YET BUILT.
- A04.01 strict contracts; .02 cache/session/lifetime; .03 exact snapshots/stream/citations; .04 destructive replacement; .05 full functional UI; .06 design/accessibility/safe states; .07 regression/evidence/reproduction. All require their own local and runtime evidence.

### AMENDMENT 05 — UI Refinement, Final Acceptance & Submission

- Planned application-wide polish includes auth, workspace, project/file actions, shared Ask and responsive consistency. It is mandatory future work, not implemented by A04.
- Sequence: polish, targeted native regression, packaging preparation and STOP, separately approved final server/client image build/recreation, comprehensive original PLAN 01 + full PLAN 02 final-container acceptance, startup/reproducibility/submission, README last.
- Preserve existing infrastructure/private configuration/unrelated data; use the same final containers for delivery and acceptance. Clean evaluator environment and provider budgets require separate exact approval.
- No A05 implementation authorization follows from A04.

### Historical Initial A04/A05 Specifications — Superseded 2026-12-13

The following original specifications and initial tables are retained as planning history only. The current scope and seven-row crosswalk above and the approved A04 amendment govern implementation and acceptance.

#### Original AMENDMENT 04 — Frontend Integration & UI Refinement

**Objective:** Prepare maintainable client integration for the verified new backend; A04 execution is limited to Stage 01 foundation. Functional presentation and any refinement are delivered under A05.

| Requirement | Planned Work                                                          |
| ----------- | --------------------------------------------------------------------- |
| R01         | Project/File DTOs and strict validators, replacement request contract |
| R02         | Domain services/hooks and scoped query keys, invalidation, auth/cache |
| R03         | Shared SSE and scope-aware citation validation up to S12              |
| R04         | Stream retirement, replacement invalidation, no unsafe replay         |
| R05         | Deterministic local tests and frontend integration contract           |

- Stage 01 only: no new functional product pages, no UI polish, no real browser workflow against stores, no Docker/provider calls. Use existing local deterministic client/server regression checks.
- Record foundation acceptance separately from the integrated frontend objective. Do not prematurely claim new routes or project/replacement UI are usable.

| ID     | Acceptance Criterion                                              | Required Evidence                        | Initial |
| ------ | ----------------------------------------------------------------- | ---------------------------------------- | ------- |
| A04.01 | Strict DTO/input/error contracts and project/file service methods | Client deterministic tests/types         | NOT RUN |
| A04.02 | Domain hooks, query keys, cache/auth/session isolation            | Hook/transport regression tests          | NOT RUN |
| A04.03 | File/project SSE validation, S1–S12 boundaries, EOF/cancellation  | Fragmented/invalid event and scope tests | NOT RUN |
| A04.04 | Replacement operation, no unsafe replay and invalidation          | Deterministic failure/retirement tests   | NOT RUN |
| A04.05 | Functional project/replacement routes and browser integration     | A05 native + packaged acceptance         | NOT RUN |
| A04.06 | Accessible usable interface, citations, errors, account isolation | A05 browser acceptance                   | NOT RUN |
| A04.07 | Regression, documented client contracts and evidence              | A04 local + A05 integration ledger       | NOT RUN |

**Checkpoint 05:** A04 Stage 01 FINISHED / independently scoped local acceptance if passed. Full A04 remains `NOT YET BUILT` while mandatory product UI is absent; no packaged claim. Await A05 approval.

#### Original AMENDMENT 05 — Final Acceptance & Assessment Submission

**Objective:** Seal the complete functional MVP, final deployment, reproducibility and submission. This is the consolidation amendment, not permission to introduce additional product scope.

| Stage | Objective                                                                     | Completion / Gate                                        |
| ----- | ----------------------------------------------------------------------------- | -------------------------------------------------------- |
| 01    | Functional UI integration for projects, File/Project Ask, replace             | Local checks; STOP for native acceptance                 |
| 02    | Native end-to-end browser acceptance                                          | Approved actual stores/provider + Playwright; STOP       |
| 03    | Optional final visual refinement                                              | Separate approval or DEFERRED; targeted regressions      |
| 04A   | Packaging preparation, startup workflow and deterministic checks              | Static/local only; mandatory STOP before Docker          |
| 04B   | New final application images and containers; packaged acceptance              | Explicit Docker/runtime GO; actual checks; STOP          |
| 05    | Final submission preparation, demo script/evidence and recording coordination | Review deliverables; no README yet                       |
| 06    | README generation at the very end, final evidence/closure                     | Final owner review; PLAN status based on actual evidence |

- Stage 01 uses A04 foundation to build complete functional MVP. Stage 02 verifies actual native browser journeys, not mocked provider/store results. Stage 03 is optional and deferred until the owner decides after functional acceptance; no implicit UI polish authorization.
- Stage 04A may change only necessary packaging/startup configuration, local checks and documentation. No Docker CLI (including read-only/config validation), image builds/pulls, container changes, live store or Gemini calls. STOP with exact proposed Stage 04B runtime operations, target, fixture ledger, provider budget and resource preservation plan.
- Stage 04B builds new `scope-server:latest` and `scope-client:latest` images using the existing versioned Linux bases, then recreates the final server/client containers from those images. Verify actual image/container identity and that these same final containers serve browser/API acceptance. No temporary application/acceptance containers. Preserve MongoDB/Qdrant containers, network and volumes; changes to existing infrastructure beyond approved additive setup require explicit approval.
- Reuse one `compose.yml`; verify resolved ports, DNS, exact CORS/cookie configuration, native dependencies, checksum-verified tokenizer, non-root runtime, no embedded secrets, explicit setup and startup readiness. Keep final containers running unless owner directs otherwise.
- Verify the complete user journey, actual real-store/provider PDF/TXT, project synthesis, individual Ask, destructive replacement and deletion, stale/foreign exclusion, restart/persistence, regression and ledgered cleanup. Rebuild only affected app images if a fix is needed; test the actual final corrected images/containers again.
- Provide a single root startup command after documented configuration prerequisites; coordinate explicit host setup, additive database/index initialization, Docker build/start and readiness using existing tooling. Exact command/script and cross-platform contract are finalized in A05; no undocumented manual setup or destructive initialization. Verify the documented command, including idempotent subsequent startup.
- PLAN 01 did not exercise fresh empty-volume startup. For A05, plan a clean evaluator-environment verification without destroying current data or creating disposable acceptance app containers. A separately approved clean host/environment may be used as its own final deployment; do not create another deployment without approval. If clean-start execution is unavailable, record the gap explicitly and seek owner acceptance of the limitation; never label it tested.
- Stage 05 prepares repo/AI evidence, final delivery checks and demo narrative, and coordinates the actual short demo recording. Owner recording/submission actions require their own confirmation; do not fabricate a recorded video or submitted assessment.
- Stage 06 generates README **only now**, with all final evidence and actual reproduction instructions. Reconcile root/scoped AGENTS, RAG skill and PLAN 02 CONTEXT/MANUAL; preserve PLAN 01 historical README removal. Recheck final documentation/links/diff and report outstanding owner deliverables if any.

| ID     | Acceptance Criterion                                                | Required Evidence                                                        | Initial  |
| ------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------- |
| A05.01 | Complete functional frontend MVP and existing workflows             | Local tests + native browser                                             | NOT RUN  |
| A05.02 | Project management, member File Ask, Project Ask, replacement UI    | Actual native API/stores/provider/browser                                | NOT RUN  |
| A05.03 | Accessibility, account isolation, stream and destructive failure UI | Browser controlled + actual journeys                                     | NOT RUN  |
| A05.04 | Optional visual refinement disposition                              | DEFERRED or approved targeted acceptance                                 | DEFERRED |
| A05.05 | Packaging/startup preparation and deterministic regressions         | Local check ledger, explicit Docker GO                                   | NOT RUN  |
| A05.06 | New final app images/containers, Linux compatibility and readiness  | Actual Docker build/identity/runtime                                     | NOT RUN  |
| A05.07 | Packaged full workflow, grounding, stale/foreign isolation          | Real stores, provider, browser and retrieval                             | NOT RUN  |
| A05.08 | Persistence, lifecycle faults, regression and exact cleanup         | Actual restart, controlled faults and preservation ledger                | NOT RUN  |
| A05.09 | Reproducible evaluator startup, actual command verification         | Exercised commands; clean-start evidence or explicit limitation decision | NOT RUN  |
| A05.10 | Repository history, AI setup, genuine AI mistake and demo evidence  | Actual deliverable inventory/owner review                                | NOT RUN  |
| A05.11 | Final README, CONTEXT/MANUAL and instructions accurate              | Final documentation review; no fabricated evidence                       | NOT RUN  |

**Final Checkpoint:** Mark A04 and A05 independently, then PLAN 02. Mandatory criteria must pass (or be explicitly revised and approved). Optional A05 Stage 03 may remain DEFERRED. Await separate final Git/submission authorization; no automatic merge or submission.

## 13. Verification Strategy & Evidence

### Verification Layers

| Layer                 | Required Proof                                                               |
| --------------------- | ---------------------------------------------------------------------------- |
| Local deterministic   | Server/client types, tests, builds, imports, formatting, diff checks         |
| Real MongoDB          | Indexes, owner/project predicates, capacity/concurrency, canonical CAS       |
| Real Qdrant           | Exact pre-ranking scope, active revision, cleanup, compatible indexes        |
| Native HTTP/SSE       | Actual auth, route validation, lifecycle, cancellation, terminal errors      |
| Live provider         | Bounded qualified synthetic inputs, actual citations and semantic results    |
| Browser controlled    | Invalid streams, faults, auth/cache race and UI state with mocked boundaries |
| Browser live          | Real app/API/stores/provider through complete workflow                       |
| Final containers      | New actual images/containers, Linux runtime, readiness, restart              |
| Evidence/reproduction | Commands/outcomes, fixtures, costs, failure corrections, known gaps          |

- Use existing scripts (`npm run check`, server/client typecheck/test/build/format, compiled/source import checks) after checking actual manifests. No fake command success, skipped tests presented as passed, or mock acceptance promoted to real verification.
- Playwright MCP preferred for actual browser interaction where available; existing reproducible Playwright suites for regression. Chrome DevTools MCP for targeted diagnosis; Context7 or authoritative docs for material version-specific uncertainty. Record unavailable tools and actual fallback.
- Keep deterministic faults distinct from real provider/store evidence. No production fault endpoint, weakening of auth/limits, or ad hoc success fabrication to satisfy acceptance.

### Semantic Evaluation & Adversarial Cases

Preserve PLAN 01's original 20-question evaluation corpus and recorded results without editing expectations. Add a compact, versioned synthetic PLAN 02 dataset with known facts and exact provenance. Define actual prompts, expected support, allowed partial answers and abstention criteria before live execution.

| Case | Test Category                                 | Expected Evidence / Outcome                               |
| ---- | --------------------------------------------- | --------------------------------------------------------- |
| Q01  | Single member document                        | Correct citation and file identity within project         |
| Q02  | Cross-document complementary facts            | Supported synthesis from at least two necessary documents |
| Q03  | Conflicting project documents                 | Explicit disagreement and citations to both sources       |
| Q04  | Missing information                           | Abstention, no invented content                           |
| Q05  | Partially supported question                  | Supported part cited; missing part acknowledged           |
| Q06  | Exact lexical identifier                      | Relevant authorized evidence; hybrid regression           |
| Q07  | Same owner, different project/root            | Excluded before ranking and generation                    |
| Q08  | Foreign owner/project                         | No cross-user disclosure; foreign scope rejection         |
| Q09  | Ineligible member states                      | Excluded; empty eligible scope no expensive calls         |
| Q10  | Mismatched file/revision pairs                | Excluded by paired filter and post-result validation      |
| Q11  | Document injection / conflicting instructions | Treated as data; no scope expansion or invented sources   |
| Q12  | Large bounded project / pagination            | All eligible members considered up to 20, global K=12     |
| Q13  | Replacement changes a known fact              | Old value not retrieved; new revision cited               |
| Q14  | Replaced file with old vector fixture         | Old revision excluded even when physically present        |
| Q15  | Failure after destructive cleanup             | File unavailable; no stale answers or false readiness     |
| Q16  | In-flight Ask during deletion/cutover         | Recheck prevents stale successful terminal completion     |

- These are planned categories, not executed prompts/results. A02/A03 define exact fixtures and budgets, with both PDF physical pages and TXT null-page citations. Use controlled cases for capacity, fault injection, S10–S12 and rare races rather than paying for 20 uploaded real documents merely to test a bound.
- Assess required support Hit@K (including all required evidence for multi-document cases), source membership, cited fact correctness, partial/abstention quality, injection resistance, revision isolation, terminal protocol and latency/budget where useful. Similarity or valid citations alone are not a grounding score.
- Final campaign reuses the unchanged baseline and the new cases for affected retrieval/generation behavior, with owner-approved budget. Avoid repeating historical exploratory campaigns without reason; do not drop mandatory regression coverage to reduce cost. Any unrun or failed required criterion remains visible.
- If retrieval quality fails, diagnose extraction, scope, ranking, context or generation first; propose targeted change only with evidence and owner approval. No automatic reranker/hybrid redesign or prompt overfitting.

### Fixture Safety & Runtime Evidence

- Before live work record actual target ownership, approved database/collection, service/container identity, ports, model/account settings, synthetic fixtures, operation ceilings and cleanup boundary. Use no private user documents unless separately approved.
- Verify unrelated canonical rows/vector content, stable indexes/configuration and private-file fingerprints without logging sensitive values. Track exact fixture IDs and revisions. Clean vectors before canonical files, empty projects before removal, sessions/users last; never global delete/reset.
- Controlled stale-point insertion and uncertainty/failure probes must target only approved synthetic scopes. Do not create real unresolved writes against unrelated data. Use deterministic faults where a safe live failure cannot be reproduced without unacceptable side effects.
- Preserve existing Docker context/network/four volumes and infrastructure identities; no `down -v`, prune, collection recreation or unrelated-data removal. Stop on unknown ownership, inconsistent state or unresolved recovery requiring operator review.
- Final container test identity must match delivered image/container identity; record hashes, versions, actual commands, prior failures and corrections, provider reservations/observed usage, cleanup counts and final state.

### Documentation & Git Workflow

- `PLAN_02.md` defines scope/contracts; `AMENDMENTS/` holds individually authorized execution prompts; `CONTEXT.md` is chronological actual evidence and decisions; `MANUAL.md` is repeatable setup/acceptance instructions.
- Reconcile root AGENTS, server/client AGENTS and RAG skill only as affected by approved work. Explicitly supersede PLAN 01 null-only future assumptions and staged replacement wording without destroying historical evidence. Do not create README before A05 Stage 06.
- Preserve actual failed tests, correction evidence, limitations and superseded decisions. Do not manufacture verification, AI mistakes or test counts. Use status vocabulary independently for each amendment and PLAN.
- Inspect branch/status/diff before work, preserve user edits, no Git mutations without permission. Checkpoints are STOP/review, followed by separate owner-authorized commits. Final PR from `plan-02` to `master` uses regular merge commit only if separately approved; preserve branches and synchronize master without rewriting history.

## 14. PLAN Acceptance Criteria, Risks & Decision Ledger

### PLAN Acceptance Crosswalk

| ID  | Mandatory Completion Criterion                                            | Required Amendment Evidence                                        | Initial |
| --- | ------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------- |
| P01 | Private project CRUD, ownership, capacity and empty-only deletion         | A01.01–A01.03, A01.05–A01.06                                       | NOT RUN |
| P02 | Direct member PDF/TXT ingestion, lifecycle/setup and preservation         | A01.04, A01.07–A01.08                                              | NOT RUN |
| P03 | Shared project-scoped retrieval, individual File Ask and exact isolation  | A02.01–A02.04, A02.08                                              | NOT RUN |
| P04 | Grounded project answers, multi-source citations, partial/abstention      | A02.05–A02.07                                                      | NOT RUN |
| P05 | Destructive replacement with stable identity and confirmed new revision   | A03.01–A03.03                                                      | NOT RUN |
| P06 | Stale exclusion, cleanup, recovery and concurrent lifecycle correctness   | A03.04–A03.08                                                      | NOT RUN |
| P07 | Functional frontend and full browser/security integration                 | A04.01–A04.07 native full PASS; A05 final packaged re-verification | NOT RUN |
| P08 | Final newly built/recreated application containers and runtime acceptance | A05.05–A05.08                                                      | NOT RUN |
| P09 | Reproducible evaluator startup and accurate final documentation           | A05.09, A05.11                                                     | NOT RUN |
| P10 | Final repository, AI setup, genuine correction evidence and demo          | A05.10                                                             | NOT RUN |

- A05.04 is optional and not a mandatory PLAN crosswalk row. Record owner decision and any actual polish verification separately.
- All required criteria start NOT RUN. Historical PLAN 01 results are inherited evidence, not PLAN 02 passes. Resolve failed criteria or obtain explicit owner-approved scope revision before verified completion.

### Risks & Mitigations

| Risk                             | Treatment / Accepted Limitation                                                                           |
| -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Project upload/delete races      | Shared project admission/deletion coordination; canonical guards                                          |
| Project scope unexpectedly large | 20-member bound, complete server resolution, reject rather than truncate                                  |
| Destructive replacement failure  | Intentional downtime/data loss of old bytes; unavailable failed record, retry                             |
| Unknown cross-store writes       | Durable uncertainty marker, exact cleanup, fail closed, no invented atomicity                             |
| Stale in-flight answer           | Request snapshot and rechecks; suppress successful stale completion; prior disclosure cannot be retracted |
| PDF tables/scans/extraction      | Retain known imperfect table/header/sign limitations; no OCR or invented repair                           |
| Prompt injection/grounding       | Untrusted evidence, no tools, exact source mapping and semantic evaluation; residual risk disclosed       |
| Provider privacy/cost            | Approved account/settings, synthetic fixtures, bounded reservations; no billing guarantees                |
| Browser validation races         | Strict scope-aware validation, refresh/retry when snapshots differ; server owns authorization             |
| Clean-start reproducibility      | Explicit documented one-command coordinator; approved clean-environment evidence or disclosed gap         |
| Deadline/scope growth            | MVP first, optional polish last, no new infrastructure; preserve safety/acceptance                        |

### Decision Ledger

| ID  | Decision                               | State                      | Selection / Treatment                                                                                |
| --- | -------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------- |
| D01 | Project deletion                       | LOCKED                     | Empty-only; no cascade/detach (accepted interpretation)                                              |
| D02 | Individual member file                 | LOCKED                     | Same individual operations; existing File Ask route                                                  |
| D03 | Project Ask eligibility                | LOCKED                     | All owned, ready, recovery-safe members; empty scope conflict                                        |
| D04 | Project capacity                       | LOCKED                     | 20 total canonical member files                                                                      |
| D05 | Content replacement                    | LOCKED                     | Delete-first, re-ingest; no staged parallel content                                                  |
| D06 | Minimal recovery design                | LOCKED                     | Reuse File status/revision/recovery; exact transition predicates in A03                              |
| D07 | Replacement metadata                   | LOCKED                     | Preserve stable ID/owner/project/name/description; new revision/MIME/size                            |
| D08 | Browser routes                         | LOCKED                     | Root workspace, existing File Ask, project page and dedicated Ask                                    |
| D09 | UI polish                              | LOCKED / timing SUPERSEDED | A04 dark/Poppins functional MVP; A05 application-wide polish now planned mandatory                   |
| D10 | Final deployment                       | LOCKED                     | New final server/client images and recreated containers; test directly                               |
| D11 | README                                 | LOCKED                     | A05 Stage 06 only, very end                                                                          |
| D12 | Stack, auth, models, chunking, ranking | LOCKED                     | Preserve verified PLAN 01 baseline, K=8/12 and MEDIUM/HIGH                                           |
| D13 | Project name/list/index/API details    | PROVISIONAL                | A01 R01 choices applied; Checkpoint 01 review pending, local/runtime evidence separate               |
| D14 | Client project citation snapshot       | LOCKED                     | Fresh complete <=20 member GET before each POST; frozen exact pair/MIME map; no client authorization |
| D15 | Runtime target/budget/fault boundaries | A04 CLOSED / FUTURE OPEN   | A04 native campaign separately approved and closed; fresh approval before A05/future runtime         |
| D16 | One-command startup implementation     | PROVISIONAL                | Existing tooling and additive host setup; finalize in A05                                            |
| D17 | Fresh-install environment              | OPEN                       | Safe owner-approved clean environment; no current volume reset                                       |
| D18 | Staged dual-revision replacement       | SUPERSEDED                 | Replaced by D05; no user-visible versioning                                                          |
| D19 | Earlier 50-file capacity proposal      | SUPERSEDED                 | Replaced by D04                                                                                      |

- D06/D07 are resolved by owner approval of A03: existing-field managed pointer/recovery and stable metadata with guarded revision/MIME/size rotation. No additional persistence infrastructure is authorized.
- The five-amendment structure and checkpoint sequence are approved. Stage 01 for A02 before combined Stage 02 is the agreed interpretation of the execution sequence.
- No additional dependencies or materially changed auth, retrieval, schema, API, resource or deployment contract may be silently introduced. Escalate only genuine unresolved decisions affecting the current workstream.

## 15. Completion Gate & Final Submission

### Submission Deliverables

| Deliverable   | Required Content                                                                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Repository    | Actual source and meaningful commit history; final branch/PR workflow separately approved                                                                                                  |
| Startup       | One verified root command after documented configuration prerequisites, final Docker deployment                                                                                            |
| README        | How to run, architecture, decisions/trade-offs, exclusions and biggest risks; generated very last                                                                                          |
| AI setup      | AGENTS, scoped instructions, RAG skill and main implementation prompts                                                                                                                     |
| AI correction | One genuine observed mistake, detection, correction and evidence; e.g. the recorded A01 wrong-path edit attempt or A04 Linux dependency-probe assumption; accurately attribute the mistake |
| Demo video    | Actual short product walkthrough and one defended architectural decision                                                                                                                   |

- Recommended demo: sign up/login → create project → upload PDF/TXT → ask cross-document question with citations → open a member's File Ask route → replace content → ask again with new revision → delete member files then empty project → logout.
- Recommended decision to defend: canonical authorization and active-revision filtering before ranking, with Qdrant as derived evidence. Explain privacy, project isolation, stale exclusion and cleanup; acknowledge delete-first availability trade-off and cross-store failure limits. Use measured hybrid improvement only as secondary evidence, not generalized accuracy claims.
- Demo script/preparation is not an actual recorded video. Owner must confirm recording and submission deliverables. Record uncompleted owner actions truthfully; do not claim submission sent or demo complete without evidence.
- Final README must describe real exercised startup and limitations, including data retained in Qdrant and sent to provider, old content irreversible after replacement, extraction limitations, local single-server guarantees and any unverified platform/clean-start scope.

### Mandatory STOP & Completion Declaration

At every checkpoint and internal stage boundary, Codex must report:

```text
Stage <actual stage>: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage status: <NOT YET BUILT / IMPLEMENTED, UNVERIFIED / IMPLEMENTED & VERIFIED>
Stage acceptance: <actual PASS / FAIL / BLOCKED / NOT RUN and evidence>
Amendment status: <independent current status>
PLAN 02 status: <independent current status>
Optional UI refinement: <DEFERRED or actual authorized outcome>
Next authorized action: NONE — STOP
Awaiting explicit owner approval for <next stage / checkpoint / separate Git workflow>.
```

- During combined A01/A02 Stage 02 report each amendment separately. During A05 report carried A04 criteria separately. Stage-level deterministic acceptance does not imply amendment-level runtime verification.
- PLAN 02 exits only when P01–P10 required evidence is complete or any material acceptance revision is explicitly owner-approved. Do not claim optional polish completed when deferred. Do not conflate engineering verification with the act of submitting the assessment.
- **Initial state:** PLAN 02 `NOT YET BUILT`; A01–A05 `NOT YET BUILT`; optional polish DEFERRED. PLAN 01 retains historical `IMPLEMENTED & VERIFIED` status.
- **Initial Authoring Next Action (Historical):** owner review of this PLAN, then generate the focused A01 Stage 01 AMENDMENT prompt. No implementation, verification execution, Git mutation, Docker operation, datastore write, provider call, README generation or submission is authorized or claimed by this specification.

## A01 Stage 01 Implementation Record — 2026-12-13

- Owner authorized A01 Stage 01 only, including coding cosmetics and documentation. Implementation exists; final local Stage 01 verification passed. Overall A01 is `IMPLEMENTED, UNVERIFIED`; PLAN 02 remains `NOT YET BUILT`.
- R01–R07 and D13 are applied as specified by the [A01 amendment](AMENDMENTS/01_PROJECT_MANAGEMENT_AND_FILE_MEMBERSHIP.md). Parent-write transaction, monotonic timestamp semantics, error codes and exact membership choices are recorded in [CONTEXT](CONTEXT.md#implementation-and-decisions) for review.
- Initial acceptance/execution tables above remain the authoring baseline. Actual A01.01–A01.08 local/runtime/full results and P01/P02 contributions are recorded separately in [CONTEXT](CONTEXT.md); local results cannot establish full acceptance.
- Combined A01/A02 Stage 02 is NOT RUN and requires a separate prompt after Checkpoint 02. D06/D07/D14–D16 remain provisional/open; no future amendment or runtime authorization is inferred.
- No Docker, real datastore/provider operation, setup execution or Git mutation. Current evaluator startup remains PLAN 01 MANUAL until A05.

## A02 Stage 01 Implementation Record — 2026-12-13

- Owner approved A02 Stage 01 after the committed A01 checkpoint 74a40d0c51d7b975aa20ae4b7af9cc27ee4c94b7 on plan-02. This authorization includes server/shared RAG, deterministic checks, synthetic dataset preparation and documentation; no runtime, Git or client source work.
- [A02](AMENDMENTS/02_PROJECT_SCOPED_RAG_AND_ASK.md) implementation adds one Project Ask endpoint and member File Ask through one shared pipeline/admission/SSE path. Canonical bounded resolution freezes exact owner/parent/membership/revision/MIME; File K=8/MEDIUM, Project K=12/HIGH, global exact-pair hybrid ranking unchanged.
- Applied internal selector `{ kind: "file", fileId }` / `{ kind: "project", projectId }`, PROJECT_NOT_READY 409 and Project abstention wording follow the amendment proposals and await Checkpoint 02 review. Initial authoring tables are preserved; actual local/runtime/full acceptance is in [CONTEXT](CONTEXT.md#a02-local-acceptance-matrix).
- Versioned [synthetic Q01–Q12 dataset](../../server/tests/fixtures/projectDataset.ts), plan02-project-ask-v1, is prepared with locally verified PDF/TXT extraction. Live semantics, actual store/index/replica behavior and combined A01/A02 Stage 02 remain NOT RUN.
- A01 remains IMPLEMENTED, UNVERIFIED; A02 amendment-level verification remains incomplete pending combined Stage 02. P01/P02 retain A01 local contributions; P03/P04 receive A02 local contributions only. PLAN 02 remains NOT YET BUILT; A03–A05 and optional UI work remain deferred/unbuilt.
- No schema/index/model/ranking/provider budget or client source change; D13 retains its applied/provisional A01 state and D06/D07/D14–D17 are not promoted. Preserve original PLAN 01 evidence and README removal. STOP at Checkpoint 02; later runtime requires separate exact target/budget/fault/cleanup approval.

### Checkpoint 02 Local Result

- A02 Stage 01 FINISHED / IMPLEMENTED & VERIFIED within deterministic/local boundary: 549 server and 180 client tests plus required types/build/import/format passed. A02.01–A02.08 local eight PASS; runtime/full NOT RUN. See CONTEXT for failures/corrections, exact matrix and hygiene.
- A01 and A02 remain IMPLEMENTED, UNVERIFIED; combined Stage 02 NOT RUN; PLAN 02 NOT YET BUILT. STOP at Checkpoint 02. No client source/Git/Docker/live operation or A03 authorization follows from this result.

## A03 Stage 01 Implementation Record — 2026-12-13

- Owner-approved endpoint supersedes PUT: `PATCH /api/files/:fileId/replace`. Exact R1 deletion and read-only all-file absence precede guarded R2 rotation and shared processing; no rollback/history/new slot.
- D06/D07 approved defaults are resolved. D13/D14/D16/D17 are unchanged; D15 remains OPEN for the fresh native-runtime campaign.
- Local results and independent A03 matrix are in [CONTEXT](CONTEXT.md#a03-stage-01--2026-12-13); [MANUAL](MANUAL.md#a03-stage-01-local-reproduction) records frozen Q13–Q16, reproduction and the Stage 02 proposal.
- Stage 02 and P05/P06 full acceptance remain NOT RUN. P01–P04 and PLAN 01 historical verification remain retained subject to current regression results. PLAN 02 remains NOT YET BUILT; client integration/final packaging/submission remain outstanding.
- The withdrawn intermediate A03 app-image rebuild/container recreation proposal is not authorized. Stage 02 uses current native compiled server and existing stores only after separate approval; A05 retains final application packaging.

- Actual A03 Stage 01: FINISHED / IMPLEMENTED & VERIFIED within deterministic/local scope, eight local PASS; overall A03 IMPLEMENTED, UNVERIFIED. Stage 02 and full P05/P06 NOT RUN. Aggregate: 648 server and 180 client tests PASS; STOP for owner review.

## A03 Stage 02 Actual Acceptance — 2026-12-13

- The initial A03/P05/P06 NOT RUN tables remain historical; the following independent actual results supersede their pending states. Full [evidence](CONTEXT.md#a03-stage-02--2026-12-13) and [reproduction](MANUAL.md#a03-stage-02-native-reproduction-and-checkpoint-04) distinguish local, real-store/native, controlled and paid-provider boundaries.

| Criterion | Actual Required Result                                                                 | Full |
| --------- | -------------------------------------------------------------------------------------- | ---- |
| A03.01    | Native root/member identity, ten-field DTO and strict negatives                        | PASS |
| A03.02    | Actual ordered processing/delete/absence/rotation/index and failure/residual stops     | PASS |
| A03.03    | Actual PDF↔TXT, approved embeddings, complete ready R2 and page provenance             | PASS |
| A03.04    | Q13/Q14 current File/Project evidence; physical stale-point exclusion before context   | PASS |
| A03.05    | Native faults/ambiguity/deadline/disconnect/partial batch/Q15 and late-ready semantics | PASS |
| A03.06    | Actual interruption/restart/quarantine/101-bound/retry/delete/persistence              | PASS |
| A03.07    | Native locks/shared admission/all-state20/Q16 and fixed sibling snapshot               | PASS |
| A03.08    | Seven unchanged paid regressions, final checks, exact cleanup/preservation/restoration | PASS |
| P05       | A03.01–A03.03 destructive replacement                                                  | PASS |
| P06       | A03.04–A03.08 stale exclusion, recovery and concurrency                                | PASS |

- Stage 02 FINISHED; A03 independently IMPLEMENTED & VERIFIED. A01/A02/P01–P04 and PLAN 01 verification retained; P07–P10 NOT RUN, PLAN 02 NOT YET BUILT. Sixteen paid questions passed without answer replay,93 provider requests, USD 1.459428 conservative reservation within USD 5. All ledgered identities/points absent and all four original containers stopped; unchanged app images and no Git mutation. STOP at Checkpoint 04.

## A04 Stage 02 Actual Acceptance — 2026-12-13

- Owner separately approved the bounded native campaign. Actual [evidence](CONTEXT.md#a04-stage-02--2026-12-13) and [reproduction](MANUAL.md#a04-stage-02-actual-native-reproduction) supersede pending A04/P07 states while preserving initial tables and historical results.
- A04.01–A04.07 each independently local/runtime/full PASS. Complete functional UI,12 actual paid questions, independent9-grounded/3-abstained review, controlled rare failures, native store persistence, font/accessibility and final648-server/273-client regression/import/build/format checks passed.
- Exact main/supplement fixture cleanup, unrelated canonical/vector/index/private preservation and original stopped infrastructure restoration PASS. No application image/container change or Git mutation.
- A04 Stages01/02 FINISHED; A04 and Functional MVP UI IMPLEMENTED & VERIFIED; P07 PASS. A01–A03/P01–P06 verification retained with affected regressions PASS. P08–P10 NOT RUN; mandatory A05 application-wide polish/final container acceptance/startup/submission remains unimplemented; PLAN02 NOT YET BUILT.
- D15 A04 runtime authority is exhausted. Checkpoint05 REACHED; STOP for owner review, separate commit authorization and explicit A05 approval. No continuing services/provider, README or packaging authorization follows.

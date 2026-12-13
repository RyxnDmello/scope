# PLAN_02 — Amendment 01: Project Management & File Membership

## 1. Amendment Control

| Field                | Contract                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| Project / PLAN       | Scope / PLAN 02 — Project-Based RAG & Final Submission                                                  |
| Amendment            | 01 — Project Management & File Membership                                                               |
| Area                 | SERVER + canonical persistence + shared ingestion; documentation across affected boundaries             |
| Expected Branch      | `plan-02`, descended from the verified PLAN 01 merge on `master`                                        |
| Prerequisite         | PLAN 01 `IMPLEMENTED & VERIFIED` for its mandatory scope                                                |
| Initial Status       | `NOT YET BUILT`; no new acceptance evidence exists at authoring                                         |
| Authorized Execution | **Stage 01 ONLY** — implementation, deterministic/local checks and documentation                        |
| Stage 01 Exit        | Checkpoint 01: STOP for owner review; A01 `IMPLEMENTED, UNVERIFIED` if implementation/local checks pass |
| Runtime Gate         | A01 and A02 combined Stage 02, separately prompted and approved after both local checkpoints            |
| Successor            | A02 Stage 01 only, after explicit owner review and approval                                             |

- **Authority:** [PLAN 02](../PLAN_02.md), [Root AGENTS](../../../AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [Client AGENTS](../../../client/AGENTS.md), [RAG Skill](../../../.agents/skills/rag/SKILL.md), [PLAN 01](../../PLAN_01/PLAN_01.md), [PLAN 01 CONTEXT](../../PLAN_01/CONTEXT.md), [PLAN 01 MANUAL](../../PLAN_01/MANUAL.md).
- Owner decisions D01–D04 are binding: private projects, direct uploads only, empty-only project deletion, no detach/cascade/movement, maximum 20 canonical member files, existing individual File Ask route (member Ask implementation belongs to A02).
- This amendment finalizes the small Project/API/listing details assigned to A01 in PLAN decision D13. Its short reservation transaction and lock strategy are the proposed implementation of the PLAN's required membership guard, not permission to introduce new persistence infrastructure. If the actual checkout has a conflicting approved contract, report it instead of silently choosing a different strategy.
- The user authorizes this coding/local-check stage through a separate execution instruction. This document is not permission to start a live campaign, run Docker, modify Git, or implement future amendments.

## 2. Required Reading & Preflight

Read this amendment completely, then PLAN 02 Sections 3–7, 9, 11–15 and its decision ledger. Read latest PLAN 02 CONTEXT/MANUAL if present; initialize them during this amendment if absent. Read relevant PLAN 01 closure evidence and current reproduction instructions. Read root AGENTS, server AGENTS, RAG skill (membership affects ingestion/index cleanup and later retrieval scope), and the applicable client API/maturity sections for the consumer boundary. Do not transplant Atlas's Python/PostgreSQL contracts or rewrite unrelated code.

### Checkout And Evidence

- Run `git branch --show-current`, `git rev-parse HEAD`, `git status --short --untracked-files=all`, recent log, and inspect relevant staged/unstaged diffs. Confirm `plan-02` and ancestry of the verified predecessor (e.g. `git merge-base --is-ancestor 8c5e8da6f17cef01e3855d3ec554d93841d673be HEAD`). Confirm the expected master merge from available local refs/history. Do not fetch/pull, switch branches or reset under this authorization.
- Remote authoring reference: [PLAN 01 final commit 8c5e8da](https://github.com/RyxnDmello/scope/commit/8c5e8da6f17cef01e3855d3ec554d93841d673be). A compatible later approved checkpoint is acceptable; do not reset to this SHA. Current local state takes precedence over remote snapshots.
- Historical recorded baseline: 404 server tests / 24 files, 180 client tests / 9 files, 15 controlled browser tests, verified native and packaged workflows, 20 original semantic cases, final Linux Node 24.24.0 and exact fixture cleanup. These are prior evidence, not new PLAN 02 results or required exact future counts.
- STOP on incorrect checkout, missing approved PLAN, material contract conflict, or unsafe overlapping edits. Preserve unrelated owner changes. Untracked approved planning artifacts are expected; inspect, do not delete or stage them.
- Confirm installed Node/npm and actual package scripts. Preserve the approved Node 26.9.0 local exception if applicable; Linux Node 24 remains delivery baseline. No unnecessary dependency install or upgrade. Use current installed declarations or Context7/authoritative documentation for a material version-specific question; no new dependency without approval.

| Surface                      | Targeted Inspection                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Models, types and validators | `server/src/models/file.model.ts`, user/session model conventions, `server/src/types/file.ts`, `server/src/validators/file/fields.ts` and actual callers                               |
| File service                 | `file.service.ts`, `file/{inspect,list,get,patch,remove,upload,lock}.ts`, all ownerFilter and membership assumptions                                                                   |
| HTTP boundary                | `app.ts`, `routes/file.routes.ts`, `controllers/file.controller.ts`, authorization/origin/JSON/validator/upload middleware, `ApiError`, central error mapping                          |
| Ingestion lifecycle          | `ingestion/{ingest,reconcile,validateUpload,extractDocument}.ts`, ingestion service aggregator, operation deadlines, shared embedding/vector services and cleanup implementation       |
| Persistence                  | `config/{mongo,init}.config.ts`, `scripts/setupDatabase.ts`, its actual `src/commands/setupDatabase.ts` implementation, model index readiness, existing registration transaction usage |
| RAG compatibility            | `services/file/ask.ts`, `services/rag/resolveScope.ts`, current standalone scope and rechecks; inspect only to preserve A02 boundary                                                   |
| Tests / commands             | Actual file store fixtures, file/API/validation/model/lifecycle/recovery/setup/import tests, mock boundaries, server/client/root scripts                                               |
| Client boundary              | Existing null-only File DTO validator, file API paths and source scope assumptions; note deferred consumer changes, do not implement them                                              |

- Inspect private file ignore rules and safe examples without printing private values. Keep environment files, token cache, provider keys, images, networks, volumes and user data untouched. No actual MongoDB/Qdrant connection, Docker CLI or live service startup during Stage 01.
- Review local test entry points before running: confirm synthetic environment and blocked/mocked real datastore/provider/network boundaries. Do not execute historical acceptance scripts or setup commands just because they appear in MANUAL.

## 3. Objective & Observable End State

Implement private Project CRUD, bounded direct project ingestion and membership-aware individual document management on top of the existing verified File lifecycle, without creating a second ingestion pipeline or changing the verified File Ask path.

At the end of implementation, the server contracts must allow an authenticated user to create/list/get/rename/delete empty projects, upload directly into an owned project, list its member files, and use existing individual file metadata/edit/delete operations for owned standalone or project files. Root file list/upload still selects only standalone files. The project can never admit a 21st canonical member or disappear while an accepted reservation can still create a member. Missing and foreign resources are indistinguishable to callers.

The following diagram describes the intended backend boundary, not a completed deployment.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
flowchart TD
    U["Authenticated request"] --> H["Express routes / validated locals"]
    H --> P["Project services: owner + capacity"]
    H --> F["Individual File services"]
    P --> M[("MongoDB: Project / File")]
    F --> M
    P --> R["Guarded member reservation"]
    R --> I["Shared ingestion"]
    H -->|Standalone upload| I
    I --> M
    I --> E["Existing parser / chunker / embedding"]
    E --> Q[("Qdrant: owner/file/revision")]
    F -->|Delete all exact owned revisions| Q
    class U,H client;
    class P,F,R,I,E service;
    class M,Q storage;
    classDef client fill:#2b3046,stroke:#89b4fa,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,color:#cdd6f4;
```

- This is a server-only implementation checkpoint. Project routes are not exposed through a new UI yet. The existing root browser remains compatible with null-project files; direct member-file browser navigation is not accepted until A04/A05.
- Project Ask and individual member-file Ask are intentionally not implemented in A01. Existing standalone File Ask remains supported. The public member Ask endpoint must not accidentally expand to a project or bypass existing null-only scope validation.
- Stage 01 proves deterministic behavior and compile/import compatibility; only the later combined runtime campaign proves actual MongoDB transactions, real-store capacity and membership, provider ingestion, restart and cleanup.

## 4. Authorized Scope & Explicit Exclusions

| Authorized In Stage 01                                                                     | Explicitly Excluded                                                                                     |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Project model, validators, DTO, route/controller/service operations and index declarations | Project Ask, project retrieval, multi-file citations, member File Ask extension (A02)                   |
| Nullable explicit fixed File membership and membership-aware CRUD                          | File movement, detach, cascade, nested projects, sharing or bulk upload                                 |
| Guarded initial member reservation and shared PDF/TXT ingestion                            | Destructive replacement, new revision transitions or staged revision history (A03)                      |
| Empty-only project deletion and concurrency guards                                         | New infrastructure, distributed locks, workers, queues, caches or dependencies                          |
| Explicit additive setup code, startup checks and reconciliation for both memberships       | Executing setup/migrations, real store writes/connections, starting/stopping services or provider calls |
| Focused tests and deterministic regression; affected documentation                         | Client source, UI polish, browser acceptance, Docker/Compose changes, README                            |

- No change to embedding model/dimensions, parsing/chunking, vector schema/ranking, File Ask K=8/MEDIUM, generation model, citation fields, SSE protocol, auth/session/cookie semantics or budgets.
- No new public route accepting arbitrary file/project arrays, owner ID, revision ID, status, raw Mongo filter or internal recovery marker.
- No Git staging, commits, pushes, branch creation/switch, reset, rebase, merge or deletion. No destructive operations or automatic future work. Checkpoint is a review, not a commit authorization.
- Do not implement future client/project chat/replacement functionality to make an integration test pass. Add only the A01 domain surfaces and their necessary tests.

## 5. Inherited Contracts, Decisions & Invariants

| Decision / Boundary | State                       | Binding Treatment                                                                                                                                   |
| ------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01                 | LOCKED                      | Empty-only deletion, no cascade or detach                                                                                                           |
| D02                 | LOCKED                      | Owned member file uses existing individual file operations; member Ask deferred to A02                                                              |
| D03                 | LOCKED                      | Future project Ask uses all owned ready recovery-safe members; no implementation now                                                                |
| D04                 | LOCKED                      | Maximum 20 canonical files per project, all lifecycle states counted                                                                                |
| D05–D07             | Future A03                  | Delete-first replacement approved; exact recovery/metadata design later, no revision mutability now                                                 |
| D08–D11             | LOCKED                      | Frontend later, optional polish deferred, final new app containers in A05, README last                                                              |
| D12                 | LOCKED                      | Preserve all verified stack, auth, parser, model, RAG and rate policies                                                                             |
| D13                 | A01 proposal finalized here | Required name 1–255, optional description max 1000, duplicate names allowed, newest-first paging and owner index; endpoint and error choices in R01 |
| D15                 | OPEN                        | Exact future combined runtime resources, provider budget, fault and cleanup boundaries require approval                                             |

### Canonical And Security Invariants

- MongoDB owns identity, immutable owner, explicit project membership, status and active revision. Qdrant is a derived index, not canonical membership. Use authenticated `uid` and validated canonical path selectors; never trust client-supplied owner or raw body fields. Parent existence and ownership are verified for every member entry path.
- `project` is exactly null or a valid ObjectId reference established at file creation, and cannot subsequently be changed through public or generic updates. Root scope must not equate a missing membership field with explicit null. Preserve valid existing standalone rows; malformed/orphan/foreign-parent state fails closed rather than being repaired opportunistically.
- No vector payload or collection schema change. Retain the exact `user_id`, `file_id`, `revision_id` point scope and existing document provenance. Project names and membership never enter Qdrant authorization or point payload.
- Existing verified auth, Origin, strict request validation, error sanitization and session checks apply to every new route. Use the same upload limiter and admission instance across standalone/project uploads: one per user, two global baseline, ten attempts/user/15 minutes, existing operation deadline (300000 ms default). Do not allocate another budget by route.
- Original bytes are bounded request memory only. One PDF/TXT up to 20 MiB, 300 PDF pages, 1000 chunks, 512/64 target, exact provider counting, 768 dimensions, <=16 ordered embedding chunks/batch and existing retry policy. Actual limits come from approved current configuration; no implicit network download during ingestion.
- Before acknowledged ready activation all points must be indexed for the exact owner/file/revision and remote write uncertainty clear. Preserve the existing confirmed-ready-after-deadline rule, exact cleanup and server ownership after complete body receipt. Unknown remote upsert completion is not fenced by a delete/count observation.
- Existing single-server MVP is retained. Process-local locks are not distributed locks. Use bounded, acknowledged MongoDB guards and no transaction around parser, provider or Qdrant operations. No claims of cross-store atomicity, production HA or multi-replica lifecycle safety.

## 6. Implementation Requirements

### R01 — Project Persistence, DTO & Owner-Scoped CRUD

Introduce the Project domain using the existing MVC and functional service conventions (model, route, controller, validators, type/DTO, domain services and default aggregator). Follow actual server AGENTS Section 5 naming, import grouping, JSDoc, strict TypeScript and errors. Do not use an ODM/DI/repository abstraction or new package.

| Project Field            | Contract                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `_id`                    | Server-generated ObjectId; immutable                                                               |
| `user`                   | Required immutable ObjectId ref to the canonical user                                              |
| `name`                   | Required string, trimmed, nonempty, 1–255 using existing file name semantics                       |
| `description`            | Optional on create, defaults to empty string; max 1000, preserve submitted whitespace as with File |
| `createdAt`, `updatedAt` | Mongoose timestamps; explicit ISO serialization                                                    |

- Use `Schema.Types.ObjectId` and `Types.ObjectId` in their proper layers, model-owned `{ user: 1, createdAt: -1, _id: -1 }` listing index, `autoCreate: false`, `autoIndex: false`, strict schema/update validation as for File. No uniqueness constraint on names; duplicates within or across owners are permitted. No `files[]` reverse reference, counter as authority, deletion status or separate version collection.
- Create requires name; PATCH permits name and/or description with at least one present. Reject null, unexpected fields, operator injection, invalid types and invalid path IDs. Only the existing metadata fields are mutable; no ownership/timestamp/client-selected IDs. Reuse shared Zod field and decimal pagination rules with explicit parsed numeric locals; do not coerce arrays or scientific notation. Default list `limit=50`, `offset=0`, range 1–100 and nonnegative safe integer; stable descending `createdAt` then `_id` order. Counts and page use identical owner filters. Do not introduce search or sorting controls.
- Explicitly serialize exactly `id`, `name`, `description`, `createdAt`, `updatedAt` (no internal owner or file array); canonical IDs lowercase strings. List response exactly `{ projects, total, limit, offset }`; no extra count fields. Get/patch/create return Project DTO; delete 204 with empty body.
- Keep controller functions thin: read trusted auth/validated locals, call service, serialize safe response. Mount `project.routes.ts` at `/api/projects` using established route naming. Authentication before protected handlers; origin and existing bounded JSON middleware on mutations, validate params/query/body separately, reject unsupported/extra input. No state changes on GET. Respect existing optional-empty-body DELETE conventions and validation status semantics.

| Method | Endpoint                         | Input                                                      | Success          |
| ------ | -------------------------------- | ---------------------------------------------------------- | ---------------- |
| POST   | `/api/projects`                  | JSON name, optional description; no query                  | 201 Project      |
| GET    | `/api/projects`                  | Strict list pagination; no body                            | 200 Project page |
| GET    | `/api/projects/:projectId`       | Canonical path ID; empty query/body                        | 200 Project      |
| PATCH  | `/api/projects/:projectId`       | Strict metadata JSON; empty query                          | 200 Project      |
| DELETE | `/api/projects/:projectId`       | Canonical path ID; empty query and optional empty JSON     | 204              |
| GET    | `/api/projects/:projectId/files` | Strict list pagination; no body                            | 200 File page    |
| POST   | `/api/projects/:projectId/files` | One multipart file; optional name/description; empty query | 201 File         |

```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "Company Policies",
  "description": "Private documents",
  "createdAt": "2026-12-13T00:00:00.000Z",
  "updatedAt": "2026-12-13T00:00:00.000Z"
}
```

The above is synthetic shape evidence only, not a real user or result. Return no fabricated counts or lifecycle state for Project.

| Proposed Stable Code       | HTTP | Boundary                                                        |
| -------------------------- | ---- | --------------------------------------------------------------- |
| `PROJECT_NOT_FOUND`        | 404  | Missing or foreign project, same safe message                   |
| `PROJECT_NOT_EMPTY`        | 409  | Owned project has any member; require individual deletion first |
| `PROJECT_CAPACITY_REACHED` | 409  | Owned project has reached 20 canonical members                  |
| `PROJECT_BUSY`             | 409  | Conflicting guarded project mutation                            |

- Extend central `ApiError` mapping only for these needed codes. Existing malformed-ID/input semantics (including `VALIDATION_ERROR` 422), 400/413/415, auth/origin/429, `FILE_NOT_FOUND`, `FILE_BUSY`, `FILE_NOT_READY`, cleanup/timeout/provider 503/504 remain unchanged. Unclassified or inconsistent canonical state fails with safe sanitized error, not an internal exception string. No special error revealing foreign ownership.
- Read-only Project metadata and project list must never dispatch embedding/Qdrant calls. Duplicate names are not errors. Project deletion is implemented only according to R05.

### R02 — Explicit Nullable File Membership & DTO

Extend File model and type from null-only to nullable Project ObjectId. Define `project` as a schema ObjectId ref with explicit default null and immutable membership, and remove only the null-only validator. Preserve immutable user, `_id`, `revisionId`, MIME and size constraints until A03. Keep status enum, timestamps, recovery marker and current file listing index unchanged.

- All authorized creates explicitly pass `project: null` or a canonical project ObjectId. No public client can set it through standalone or project multipart metadata, PATCH, raw query or update operator. Existing standalone records do not require bulk mutation or vector reindexing.
- File serializer must explicitly convert valid member ObjectId to a lowercase hex string or return null for explicit standalone membership. Preserve exact ten public fields: `id`, `projectId`, `name`, `description`, `status`, `revisionId`, `mimeType`, `sizeBytes`, `createdAt`, `updatedAt`. Never expose owner, `recoveryRequired`, bytes, vector data, raw ObjectId object, or `__v`.
- Audit all server references to `project: null` and `ownerFilter`. Classify each as intentional standalone scope, generic individual owner scope, member scope, lifecycle guard, future RAG-only or historical test. Do not perform a global text replacement. For standalone matching require explicit null (e.g. null equality combined with existence, plus canonical value validation), not a query that accepts missing fields. Ensure persisted canonical membership type is valid; do not normalize malformed state into null.
- Reconcile test fixtures/type expectations for the new union without weakening assertions about owner, exact membership, DTO keys, or unauthorized access. Client `projectId: z.null()` remains an intentionally deferred consumer constraint until A04; root list returns only null rows, and A01 does not claim browser support for member files.

### R03 — Root / Member Listing And Individual File Authorization

Use explicit, validated canonical filters with separate responsibilities. Do not make the existing null-only ownerFilter permissive and then reuse it for root listing. Use simple named helpers appropriate to the domain; inspect actual call sites before changing signatures.

| Operation                   | Canonical Selection                                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `GET /api/files`            | Authenticated owner AND explicit null project; existing list/count pagination                                       |
| `POST /api/files`           | Authenticated owner; create explicit null project                                                                   |
| Project member list         | Verify requested Project owner/existence; authenticated file owner AND exact project ID; all lifecycle states       |
| Individual get/patch/delete | Exact authenticated owner + canonical file ID; validate actual membership and its non-null parent's owner/existence |
| Individual mutation         | Exact owner + file ID + observed membership + revision + applicable lifecycle/recovery guards                       |
| File Ask (existing)         | Keep current standalone-only resolver and behavior until A02                                                        |

- For member lists, verify parent before reading children; use identical owner/project filter for page and total; return the existing File page shape. Never accept client-selected membership via `GET /api/files?projectId=...`. Page offset beyond total is an empty page, not a cross-scope fallback. Processing, failed, deleting and recovery-blocked rows remain visible as metadata according to existing File contract.
- Direct member file IDs work with GET, PATCH and DELETE at the same `/api/files/:fileId` route. Resolve from the owned canonical file; if non-null, validate the owned parent before any write or vector action. A guessed foreign file or malformed/missing/foreign parent must not permit access; missing/foreign file responses are equivalent `FILE_NOT_FOUND`. Use a safe generic failure for detected inconsistent internal data when appropriate; no foreign identity disclosure.
- Preserve metadata PATCH readiness, validation and per-file mutation lock; update name/description only, no embedding/revision/MIME/membership changes. Preserve existing verified metadata update and ready status semantics, not speculative new behavior.
- Preserve all-revision individual deletion: mark unavailable with acknowledged exact canonical guard, require settled writes, delete exact owned file points for all revisions, then confirm canonical absence. Do not delete by project ID, weaken recoveryRequired guard, remove metadata first or delete another file's points. Retry known deleting state safely, preserve unavailable canonical row on cleanup failure, and require confirmed absence before 204. Strengthen exact guard/confirmation only where needed for membership correctness; do not silently fix unrelated behavior by changing public contracts.
- Project deletion cannot race with an existing member's mutation to orphan it: it must observe a member until the member's canonical removal is safely confirmed. No need to take a project lock for vector cleanup of an individual file; the nonempty guard protects the parent while its canonical child exists. Individual mutations retain file lock and exact membership predicates.

### R04 — Direct Project Upload & Shared Ingestion

Reuse the same existing upload middleware instances (`uploadLimiter`, `admitUpload`, `bufferUpload`, lease/release helpers) and validated in-memory upload contract. Do not duplicate Multer setup, admission maps, parsing, batching, provider adapters, point creation or ingestion lifecycle.

1. Authenticate, verify exact mutation Origin, validate project path ID and empty query; use shared upload rate limiter. Before allocating an upload lease/buffer, check the requested project's ownership/existence. An optional early full/busy check may reject clearly ineligible requests, but is not a reservation or authoritative capacity check.
2. Acquire the existing bounded upload lease, buffer one allowed multipart file, validate bytes and optional metadata through existing ingestion validator. Reject `projectId`, owner, revision, status, multiple files, unsupported types and invalid encodings/signatures. Validated project selector is a server-owned argument separate from the untrusted `DocumentUpload` body.
3. Generate canonical file/revision ObjectIds server-side, perform the guarded reservation in R05 before parsing/embedding/indexing. No expensive work until exact processing record and membership creation confirmed. Keep the current server-owned timeout/disconnect behavior and release lease/buffer only after awaited work settles, including early project failure after buffering.
4. Use the existing shared ingestion implementation from processing record creation through extraction, embedding, exact point upserts, guarded activation and recovery. Extend internal scope explicitly (null or authorized project); preserve standalone call compatibility, no duplicate full project-specific ingest implementation. A small reusable creation/reservation function is justified; no generalized replacement engine or future revision interface in A01.
5. Use exact owner/file/membership/revision/status/recovery predicates for every durable marker, activation, failure and readback. Preserve the uncertain-write marker preceding each dispatch and exact guarded clear only after acknowledged completion. Check operation deadline before dispatch; exact confirmed ready after activation is success even if the deadline subsequently expires. Never compensate confirmed ready state. On known settled failure, retain failed canonical record and clean only its exact revision. On uncertainty, preserve durable quarantine; never declare cleanup confirmed merely because a later count is zero.
6. Return 201 only after exact confirmed ready DTO with canonical `projectId`; no extra bytes/chunks. On parse/embed/cleanup failure, use existing safe error contract. An invalid upload rejected before canonical create consumes no member slot; after canonical creation, failed/processing/deleting rows consume a slot until individual deletion. No implicit cleanup of user data, no retry generating a second file after an unknown create/commit outcome.

### R05 — Capacity And Empty-Only Deletion Guard

Use a shared owner/project mutation guard for member reservation and empty-only project deletion (and short Project PATCH if needed for coherent Project writes). Preserve the existing nonblocking lock style: busy requests fail safely rather than wait indefinitely. Keep the lock in one module shared by the relevant service paths, keyed by normalized owner + project identity. Do not lock while receiving multipart bytes, and do not hold the lock during parser/provider/Qdrant work.

The following is the selected narrow implementation direction for the membership boundary: reuse the existing MongoDB replica-set transaction primitive for short **canonical-only** reservation/deletion transactions, with a shared parent-document write conflict. A process-local lock prevents normal competing calls; the parent write also fences a delayed/ambiguous canonical creation across a crash or transaction retry. An unguarded count/create, or a transaction that only reads the parent and writes an unrelated child, is not an adequate deletion fence. No new counter, lock document or service is required.

| Reservation (Project Upload)                                                                                                                                            | Empty-Only Project Deletion                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Acquire owner/project lock after validation and before authoritative checks                                                                                             | Acquire same owner/project lock before authoritative checks                                                      |
| In a short MongoDB transaction, verify exact owned parent, check capacity and create the processing File                                                                | In a short MongoDB transaction, verify owned parent, verify no canonical member exists, then delete exact parent |
| Make an acknowledged actual write to the same Project in the transaction (touch existing `updatedAt` for membership reservation) so deletion conflicts with reservation | Delete the same Project row with exact owner/ID predicate, confirming acknowledgement and canonical absence      |
| Commit and confirm exact child; release lock before external work                                                                                                       | Commit and confirm absent; release lock; return 204 only on confirmed deletion                                   |

- Reuse the existing configured Mongoose transaction/AsyncLocalStorage mechanism or explicit session propagation, according to installed API. No parallel operations within a transaction. Generate file/revision IDs once outside retry callbacks. Callback may be retried; no embedding, vector write, byte parsing, response or non-idempotent external side effect inside. Use existing operation deadline/bounded datastore calls; do not abandon an in-flight transaction or claim a hard cancellation guarantee. For deletion use the current bounded datastore/operation conventions, not a new public timeout policy.
- The parent touch must be a real guarded write (not a no-op `$set` or merely a read). Set a server-derived monotonic `updatedAt` relative to the observed value, preserve all other project fields, confirm the match/write and re-evaluate under a retry. This timestamp change records the reservation's parent modification; it is not a derived complete activity counter, nor does listing order change (sort by creation). This is an author-selected routine canonical guard using existing schema, not user-visible version history. If the current approved timestamp contract forbids this or the installed API cannot provide the guard, STOP and request a narrow decision rather than introducing a new field or weakening the invariant.
- Authorize again inside reservation transaction, count **all canonical records** for the project (processing, ready, failed, deleting, recovery-blocked). Count with owner/exact project predicate; detect and refuse inconsistent foreign-owner membership instead of allowing an orphan or exposing foreign rows. For deletion, after authorizing the parent, ensure no canonical references to its ID exist, including inconsistent owner records; a malformed/orphan case is a safe internal failure, not permission to detach/delete it. No Qdrant inspection is needed for an empty project.
- Count 19 permits at most one additional reservation; count 20 or greater rejects further upload before expensive work. Do not cap only ready files, list first page, derive capacity from Qdrant points, or create a reverse membership array/counter. No reliance on the shared per-user upload lease alone for integrity; test the service guard directly under controlled interleavings.
- Both operations must serialize the same parent write and exact child predicates; ensure the reservation transaction cannot create a member of a parent deleted by the competing transaction. A conflicting parent deletion/create must fail/retry under current transaction semantics, never proceed after the parent disappeared. Keep project lock acquisition outside the transaction, release in `finally` after settlement or guarded unknown-outcome handling. Do not acquire a file lock while holding the project lock or reacquire the same lock recursively. Project and individual file mutation paths do not nest locks.
- Handle canonical create/commit ambiguity explicitly: do not dispatch provider work unless exact owner/project/file/revision/processing state is confirmed and parent remains valid. A known successful commit can be confirmed by exact readback; an unknown outcome with no reliable confirmation returns a safe failure without dispatch or blind retry. Any late committed processing row stays canonical, consumes a slot and is recovered by startup; the transaction's shared parent write prevents an orphan. Do not delete by broad query to compensate uncertain create, declare absence from one stale read, or release and retry with fresh IDs automatically. Record limitations of driver commit ambiguity and test controlled outcomes; real transaction behavior remains Stage 02 evidence.
- Project deletion must check all lifecycle states including failed/processing/uncertain/deleting; return `PROJECT_NOT_EMPTY` for valid owned members, `PROJECT_BUSY` for a conflicting guard, and identical 404 for missing/foreign parent. No cascade, detachment, reparenting, automatic file deletion, vector API call or provider call. Delete confirmation must be based on the exact owned Project identity; ambiguous deletion may return safe failure if absence cannot be confirmed. Do not create an artificial project-level recovery workflow or generic delete job.
- Keep scope to the existing single-server lifecycle. The short transaction is an additional canonical guard, not authorization for distributed deployment or multi-process lifecycle coordination. Do not claim a mocked transaction proves actual replica-set isolation.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825"}}}%%
flowchart TD
    U["Validated complete upload"] --> L["Shared owner/project lock"]
    L --> T["Short canonical transaction"]
    T --> C{"Owned parent + member count < 20?"}
    C -->|No| X["Safe error; no provider work"]
    C -->|Yes| W["Guarded parent write + processing File"]
    W --> K["Commit and confirm exact reservation"]
    K --> S["Release project lock"]
    S --> I["Existing server-owned ingestion"]
    D["Delete project"] --> B["Same project lock + transaction"]
    B --> E{"Owned parent and no member rows?"}
    E -->|No| X
    E -->|Yes| F["Delete parent + confirm absence"]
    class U,L,T,W,K,S,I,D,B,F service;
    class C,E caution;
    class X denied;
    classDef service fill:#2c3642,stroke:#94e2af,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
    classDef denied fill:#39303f,stroke:#f38ba8,color:#cdd6f4;
```

### R06 — Additive Setup, Startup & Membership-Aware Recovery

Extend actual database setup command and startup checks to include Project. Keep explicit setup separate from normal initialization. Inspect actual `scripts/setupDatabase.ts` forwarding command and implementation, not just the wrapper. Preserve existing model collection/index setup, replica-set readiness, explicit model indexes and unrelated indexes.

- Add Project collection and required index to `db:setup` additively, using existing model setup style; no `syncIndexes`, drop/recreate, database reset, re-embedding or bulk rewrite. Existing file listing index retained. No new Qdrant project field, text index change or vector setup policy change. Normal startup read-only index validation must include Project and fail safely with setup guidance if prerequisites missing/incompatible.
- A01 changes setup **code only**. Do not execute `db:setup`, `vector:setup`, `deps:ready` against configured stores, start application runtime, or inspect real datastore contents. All setup/startup tests use mocked persistence/connection boundaries and synthetic config.
- Audit existing interrupted-ingestion reconciliation: it currently selects `project: null` and checks uncertainty within null-project rows. Extend bounded recovery across both standalone and project membership; global existing maximum 100 interrupted records, not 100 per project. Before mutation/cleanup validate exact canonical identities and valid explicit membership, verify owned parent for members, and fail safely on inconsistent/missing parent, malformed record or unconfirmed write. Do not automatically repair ownership or project relationships.
- Preserve durable guard behavior: safely settled interrupted processing records become failed, exact revision cleanup as appropriate, all member records still count. Recovery-required rows in either scope prevent normal startup according to the existing uncertainty rule; no delete/count-based clearance of unknown remote writes. Guard state transitions by owner/file/project/revision/status and applicable recovery state. If cleanup fails, preserve unavailable/retryable state and report actual remaining risk; no global unscoped cleanup or removal of canonical rows. Startup must not introduce provider calls.
- Confirm source/compiled import of app remains side-effect free; registering Project model/router must not connect, initialize collections or listen on import. Startup setup and recovery require future separate approval; document that the current running PLAN 01 images do not acquire A01 code merely because the branch changes.

### R07 — Deterministic Coverage & Documentation

Implement meaningful tests around existing test style and production primitives. Update mock adapters intentionally for membership filters/transactions, do not turn guard checks into unconditional mock successes. Reuse current synthetic auth, Multer, Zod, local parser/tokenizer and mocked store/provider boundaries. Include controlled interleaving/fault tests with observable ordering and exact predicates; no sleeps as correctness proof. Use real local Mongoose schema validation without connecting. Follow Sections 7, 9 and 10.

- No new test framework, test-only production route, live harness execution, UI or speculative future provider evaluation. Stage 02 planning only records needed scenarios and unresolved approvals, not a second implementation prompt.

## 7. Stage 01 — Implementation & Local Acceptance

### Implementation Sequence

1. Establish checkout and inherited contract baseline; map intentional null-only restrictions.
2. Add Project model, validators, DTO and CRUD; extend File membership and owner/parent-aware individual routes while preserving root-only listing.
3. Implement guarded project reservation/deletion, shared ingestion membership, exact lifecycle predicates and explicit setup/startup/reconciliation updates.
4. Add deterministic tests and regressions, run actual local checks, reconcile documentation and STOP at Checkpoint 01.

### Required Deterministic Test Groups

| Group                    | Minimum Observable Proof                                                                                                                                                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| T01 — Model / DTO        | Project field bounds, defaults, duplicate names permitted, immutable owner; explicit File null/ObjectId membership, immutable membership, exact DTO fields/string IDs and no internals                                                                                                     |
| T02 — Project API        | Authenticated CRUD statuses, stable paging/tie-break/count, PATCH allowlist, invalid types/path/extra query/body/Origin, no provider/vector work for metadata                                                                                                                              |
| T03 — Tenant / Parent    | Two synthetic owners; missing/foreign project equivalent; foreign file, member wrong parent/orphan, malformed/missing membership denied before writes; no raw client owner/revision/project metadata trusted                                                                               |
| T04 — File Compatibility | Root list excludes project files; project lists exclude root/other-project/other-owner; all lifecycle rows counted; direct get/patch/delete correctly scoped, metadata invariance, all-revision vector deletion and exact canonical confirmation                                           |
| T05 — Direct Upload      | PDF and TXT real local parsing with mocked embedding/store; exact project processing reservation before dispatch; ready readback; invalid/foreign/full requests no provider/vector dispatch; shared limiter/lease across routes, incomplete transfer and complete body disconnect behavior |
| T06 — Capacity           | 19 → 20 succeeds; next valid upload at 20 rejected; failed/processing/deleting/uncertain rows count; no phantom slot for pre-create rejection; controlled racing reservation, exact guard, transaction retry/unknown outcome and lease/lock release                                        |
| T07 — Project Deletion   | Empty succeeds; nonempty in every lifecycle state returns 409; no vector/AI calls; both upload/delete interleavings; failed guard/commit confirmation never permits orphan; same-parent write predicate and lock release verified                                                          |
| T08 — Ingestion Faults   | Existing settled vs unknown vector-write behavior for members; activation acknowledgement/readback and deadline completion; parent/membership mismatch blocks side effects; no compensation of confirmed ready; canonical failure retained                                                 |
| T09 — Setup / Restart    | Mock Project create/index/setup declarations and startup checks; missing index blocks startup; unrelated indexes preserved; bounded mixed-scope interrupted recovery, exact cleanup, missing parent and unknown-write fail-closed; no live stores or implicit setup on import              |
| T10 — Inherited          | Existing standalone File Ask still uses K=8 and exact standalone scope; member Ask remains safely unsupported; standalone CRUD/ingestion, auth, sessions, RAG and client deterministic regressions remain green                                                                            |

- Cover strict Zod transformed outputs rather than passing raw request data, model declarations and update predicates, response status and exact safe codes. Assert no side effects on unauthorized inputs. Use synthetic fixture identifiers only, no real documents/accounts/secrets.
- Controlled concurrent tests must bypass the incidental per-user upload lease at the service boundary to exercise the actual shared parent guard; also test real HTTP admission behavior via Supertest. Verify both ordering cases: upload reservation wins → delete sees member/conflict; delete wins → reservation cannot create. Test that a retry callback does not duplicate File IDs or dispatch provider work. Simulated transaction/driver failure results must be labeled simulated, not proof of real transaction isolation.
- Do not weaken historical tests or delete their failure cases merely to match changed mocks. Extend expected File membership type and index checks narrowly. Any discovered regression must be addressed within approved scope, or recorded as a blocker without unrelated refactoring.

### Local Commands

Use actual existing scripts (baseline shown); run build before compiled import. Root `check` includes server/client deterministic suites; avoid unnecessary duplicate full runs if root succeeds. Run explicit source import separately and inspect actual script isolation. Commands must not touch real stores/providers or Docker. Record exit status, counts and failure/correction sequence for every executed command. If required checks fail, diagnose and rerun affected/final aggregate as appropriate.

```bash
# Repository root; read-only checkout checks before edits.
git branch --show-current
git rev-parse HEAD
git status --short --untracked-files=all

# Applicable deterministic regression (inspect scripts before executing).
npm run check
npm --prefix server run test:import:source
git diff --check
```

- If aggregate check cannot run, record why and execute the equivalent existing server typecheck/test/build/compiled import/format and client build/typecheck/test/format independently, preserving the failed aggregate record. Verify no side effects from imports; do not report a pass for unrun steps. Use existing public pinned tokenizer artifact only; if missing, report prerequisite and obtain approval for public acquisition rather than introducing implicit downloads.
- Historical Windows `tsx` `uv_os_get_passwd`/ENOMEM before source import is a recorded host/sandbox limitation. Reproduce and report the actual failure if present; use reviewed guarded rerun only if the owner/tool authorization permits. Do not patch production runtime for this host issue. Do not claim Node 24 packaged compatibility from Node 26 local checks.
- Check staged/unstaged diff, new/untracked authored paths for whitespace/EOF/LF, relative documentation links and accidental private/generated outputs. Do not stage anything to perform checks; do not format unrelated history. Preserve ignored local artifacts and user files.
- Stage 01 is FINISHED only when required implementation, local checks and reconciliation succeed. Actual provider/store, transaction races, restart and packaged behavior remain NOT RUN; source inspection and mocks cannot promote A01 or P01/P02 to verified.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

**NOT AUTHORIZED NOW.** There is no separate A01 runtime campaign. Following Checkpoint 01 the owner may approve A02 Stage 01 only; after Checkpoint 02 a new combined A01 + A02 Stage 02 execution prompt will establish exact live targets and permissions. Do not prepare or execute standalone live scripts prematurely. No Docker CLI, native service start, actual datastore/index setup, provider dispatch or fixture cleanup during A01 Stage 01.

### Combined Stage 02 Preparation Only

| Later Evidence        | Required A01 Contribution                                                                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Target & preservation | Exact existing Scope Docker context/resources/volumes, native ports/processes, private config fingerprints, MongoDB database/Qdrant collection and ownership; explicit review before stopping any current PLAN 01 application container        |
| Additive setup        | Actual Project collection/index, compatible existing File indexes, unchanged vector schema, actual replica-set transaction behavior and read-only startup checks                                                                               |
| Native HTTP           | Two owners, Project CRUD, strict input and missing/foreign equivalence, root/member lists, direct file access and safe deletion                                                                                                                |
| Ingestion             | Approved synthetic PDF/TXT member uploads, actual canonical ready rows, exact stored vector payload/finite dimensions/provenance; reuse files for A02 semantics where possible                                                                 |
| Concurrency           | Real native HTTP and actual canonical state, capacity at 19/20, 21st rejection, same-parent creation/deletion guard; use synthetic non-provider fixtures for capacity/fault cases where justified, not 20 paid uploads solely to prove a count |
| Lifecycle             | Controlled transaction/activation/write faults, no orphan and no unknown-write false recovery; restart safe mixed membership, old standalone compatibility                                                                                     |
| Cleanup               | Exact run-owned points (all revisions as appropriate), files, empty projects, sessions/users; confirm zero fixtures and unrelated state preservation; unresolved writes stay quarantined                                                       |

- Before live work, owner must approve exact target names, ports, service state transitions, additive setup, privacy/account/model compatibility, conservative budget including counts/retries, fixture manifest/ownership ledger and controlled failure boundaries. No reuse of old provider spending approval. Avoid touching private documents; no destructive migration, volume reset or cleanup of unrelated data.
- Combined stage may share one synthetic dataset, runtime and verification ledger, but A01 and A02 retain independent acceptance and status. Do not infer A01 complete from a successful Project Ask demonstration. Cleanup dependent A02 evidence only after dependent checks finish. Record failures, fixes, exact pre/post resource/fixture state and actual results.
- A03 cannot start until both A01 and A02 have verified mandatory acceptance, or the owner explicitly approves a revised boundary. Final packaged and UI acceptance remain A05; no app-image build in A01/A02.

## 9. Acceptance Criteria & Evidence Matrix

Keep these PLAN A01 IDs stable; use Stage 01 and combined Stage 02 columns separately. All rows begin NOT RUN. PASS means observed required evidence, not an implementation report or a static assumption. Stage 01 PASS indicates the specified local portion only. Full row PASS requires all applicable local/runtime evidence and documentation. FAIL/BLOCKED must retain actual reason and affected scope; unexecuted items remain NOT RUN.

| PLAN ID | Stage 01 — Required Local Evidence                                                                                                              | Combined Stage 02 — Remaining Evidence                                                                       | Local   | Runtime | Full    |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------- | ------- | ------- |
| A01.01  | R01: Project schema/DTO, strict CRUD/list, exact index declarations; T01/T02/T09                                                                | Actual Project collection/index metadata, native CRUD and persisted DTO                                      | NOT RUN | NOT RUN | NOT RUN |
| A01.02  | R01–R03: two-owner/parent negatives, exact auth predicates, zero unauthorized side effects; T02/T03                                             | Native HTTP equivalent missing/foreign errors, real records/zero unauthorized writes                         | NOT RUN | NOT RUN | NOT RUN |
| A01.03  | R02/R03: explicit root/member isolation, deterministic pagination, individual member CRUD and immutable metadata; T01/T04                       | Actual canonical paging/state and owner/member access, no unrelated points changed                           | NOT RUN | NOT RUN | NOT RUN |
| A01.04  | R04: local PDF/TXT parsing with mock provider/store, exact reservation/activation/recovery, admission; T05/T08                                  | Real MongoDB/Qdrant + approved live embeddings for direct PDF/TXT; exact membership and complete ready index | NOT RUN | NOT RUN | NOT RUN |
| A01.05  | R04/R05: all-state capacity, shared lock and short transaction parent guard, controlled races/ambiguous create; T06                             | Actual concurrent canonical reservation, no 21st member, no duplicate reservation/child or orphan            | NOT RUN | NOT RUN | NOT RUN |
| A01.06  | R05: empty-only deletion, all-state nonempty and competing upload/delete order, no vector/provider calls; T07                                   | Native API + actual transaction/race/fault evidence, confirmed deletion/no orphan                            | NOT RUN | NOT RUN | NOT RUN |
| A01.07  | R02/R06: additive setup and read-only startup mock, mixed-scope bounded reconciliation, exact cleanup and old standalone compatibility; T09/T10 | Real index metadata, compatible existing data, controlled restart/recovery and no loss                       | NOT RUN | NOT RUN | NOT RUN |
| A01.08  | R07: complete deterministic regression/import/build/format/diff, evidence and reproduction; T01–T10                                             | Actual combined native/live ledger, exact fixture cleanup and unrelated preservation; final docs             | NOT RUN | NOT RUN | NOT RUN |

### PLAN Crosswalk

| PLAN Criterion                                                       | Stage 01 Contribution                       | Full Initial |
| -------------------------------------------------------------------- | ------------------------------------------- | ------------ |
| P01 — Private project CRUD, ownership, capacity, empty-only deletion | A01.01–A01.03, A01.05–A01.06 local portions | NOT RUN      |
| P02 — Direct member ingestion, lifecycle/setup and preservation      | A01.04, A01.07–A01.08 local portions        | NOT RUN      |

- P01/P02 full results remain NOT RUN at Stage 01 even if all local portions pass; record partial contributions. P03–P10 belong to future amendments and must not be promoted. Preserve PLAN 01 historical verified status, distinguish any current regression from historical results. PLAN 02 remains `NOT YET BUILT` overall because required implementation is incomplete.
- Do not turn T-group identifiers into new competing PLAN acceptance IDs. Reference exact test names, command outcomes, mock boundaries and relevant source/diff/line locations for each row. An incomplete documentation or safety gate blocks closure. Keep failed evidence even after correction.

## 10. Documentation Reconciliation

Inspect and reconcile every affected standing instruction and current planning artifact. Do not rewrite PLAN 01 historical records or recreate README. Active scope wording must distinguish approved PLAN 02 future-intent, A01 local implementation, combined runtime acceptance pending, A02/A03/A04/A05 not yet built and prior verified PLAN 01. No historical test number presented as a new run.

| Document                      | Required Review / Expected Treatment                                                                                                                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Root `AGENTS.md`              | Active PLAN 02, current project architecture/API/membership capacity/deletion, staged replacement wording superseded by approved PLAN 02 delete-first policy (future A03), A01 local status and checkpoint; preserve verified predecessor and approval rules |
| `server/AGENTS.md`            | Project domain model/routes/DTO, File explicit nullable immutable membership, individual parent authorization, guarded reservation, setup/reconciliation and errors/limits; standalone Ask remains A01 boundary                                              |
| `client/AGENTS.md`            | Inspect API DTO/route and roadmap/current status; document server-only extension and intentionally deferred client member validator/UI changes, no client source edits or premature verified project UI                                                      |
| `.agents/skills/rag/SKILL.md` | Membership-aware ingestion/recovery, no vector project field, existing standalone Ask still null-only, future A02 eligibility and future A03 destructive replacement supersession; preserve ranking/model/citation and historical evidence                   |
| `prompts/PLAN_02/PLAN_02.md`  | R01–R07, D13 finalized details and actual choices, A01 Stage 01 outcome, A01.01–A01.08/P01/P02 partial evidence; all actual runtime results still outstanding                                                                                                |
| This amendment                | Preserve contract and initial ledger; append/reconcile actual implementation/acceptance state and narrow owner-approved corrections without retroactively inventing execution                                                                                |
| `prompts/PLAN_02/CONTEXT.md`  | Create if absent; append dated actual authorization, source changes, decision rationale, commands/results, failure/correction history, stage-local ledger, preservation, pending live requirements and STOP                                                  |
| `prompts/PLAN_02/MANUAL.md`   | Create if absent; repeatable local verification, new API request/response shapes, limits, setup command prerequisites and safe proposed runtime checks explicitly marked NOT RUN; current evaluator startup still PLAN 01 until A05                          |

- Record one row per surface: inspected section, applicability, actual edit or precise no-op reason, evidence/reference and reviewer disposition pending. Do not force meaningless text changes; no-op requires concrete reason. Reconcile old standing future-intent that conflicts with new approved PLAN 02, but do not claim unbuilt features or retroactively alter predecessor acceptance. No PHASE hierarchy for Scope.
- Preserve owner-approved README removal. No generated README, demo, submission packaging or optional UI work. Preserve earlier CONTEXT/MANUAL history and do not copy unrelated Atlas docs. Use Title Case headings, existing Catppuccin Mocha diagram style where helpful, clear technical wording and relative links. No secret values in any report, code, logs or evidence. Record genuine AI mistakes only if actually observed.
- Record the parent-write transaction and timestamp semantics, error code selections and any narrow provisional choices as applied/awaiting review; do not silently upgrade unresolved D06/D07/D14–D16 or runtime decisions to LOCKED. If a material decision conflicts with PLAN, STOP and request explicit review rather than self-authorizing a redesign.

## 11. Approval, STOP/GO & Completion Rules

- Only Stage 01 is authorized. Implementation permission does not authorize Docker, native runtime, DB setup/writes, provider calls, migration, Git mutations or later amendments. No automatic Stage 02 or A02 work, including if every check passes.
- Checkpoint 01 requires independent owner review. Upon successful Stage 01, the next requested action is A02 Stage 01 authorization, **not** A01 Stage 02. After A02 checkpoint, a separate combined A01/A02 Stage 02 prompt and exact resource/budget approval are required. No live acceptance code/report can be treated as passed before that gate.
- If required local implementation incomplete, wrong branch, incompatible contract, unsafe ambiguous persistence handling, failing mandatory check or missing prerequisite, stop with actual blocker/failure and remaining scope. Preserve all user changes. No test skip, broad exception swallowing, insecure fallback or approval inference to get a green result.
- If all local checks pass, Stage 01 may be `IMPLEMENTED & VERIFIED` **only for its deterministic/local scope**; A01 overall is `IMPLEMENTED, UNVERIFIED` until actual combined runtime evidence passes. If incomplete, use `NOT YET BUILT` or `IMPLEMENTED, UNVERIFIED` according to implemented scope; no premature promotion. PLAN 02 remains `NOT YET BUILT`.

At the end, emit this declaration with the actual values; do not assert FINISHED or PASS if unsupported:

```text
Amendment 01 Stage 01: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage status: <actual status for the local-only scope>
Stage acceptance: <actual PASS / FAIL / BLOCKED / NOT RUN counts and evidence>
Amendment 01 status: <IMPLEMENTED, UNVERIFIED if implementation complete; otherwise actual status>
Combined A01/A02 Stage 02: NOT RUN — separately authorized after Checkpoint 02
PLAN 01 status: IMPLEMENTED & VERIFIED (historical acceptance boundary; report any new regressions)
PLAN 02 status: NOT YET BUILT
Optional UI refinement: DEFERRED
Docker operations: NONE
Live datastore/provider operations: NONE
Git mutations: NONE
Next authorized action: NONE — STOP at Checkpoint 01
Awaiting your review and explicit approval for Amendment 02 Stage 01 (and separate commit permission if requested).
```

If an actual unauthorized side effect occurred, report it truthfully and stop; do not hide it behind the template. No next-stage execution or self-approved commit.

## 12. Required Explain-Back

Provide a concise, reviewable technical report, not only a list of files or a claim that implementation is done.

| Field                  | Required Content                                                                                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout               | Actual branch, HEAD, ancestry, initial/final staged/unstaged/untracked state, preserved owner edits and no Git mutations                                                                                             |
| Implementation         | Affected files/responsibilities; new Project contracts, nullable File membership, root/member separation, explicit parent checks and reused ingestion; what remains intentionally unbuilt                            |
| Decisions              | Exact route/DTO/error/paging choices, project index, parent transaction/lock order and rationale; accepted limitations, any provisional or conflicting choices requiring review                                      |
| Concurrency & Recovery | Explain 19→20 and upload/delete interleavings, shared parent write and transaction retry/ambiguity treatment, release before provider work, failure capacity and mixed-scope startup recovery; mock vs real evidence |
| Security               | Negative owner/membership cases, strict input, shared limits, exact predicates, no vectors/provider work on denied inputs, no foreign or private metadata leak                                                       |
| Verification           | Actual commands, exit statuses, test counts/files, exact assertions, failed/corrected/unrun checks, Node/npm and mock boundaries; no invented live evidence                                                          |
| Acceptance             | Independent A01.01–A01.08 local/runtime/full ledger and P01/P02 contributions; actual scope status                                                                                                                   |
| Documentation          | Reconciliation matrix from Section 10 and references to new CONTEXT/MANUAL entries; historical evidence preserved and README still absent                                                                            |
| Remaining Stage 02     | Proposed combined native/real-store/provider/capacity/restart/cleanup evidence, exact resource/budget approvals still needed; A02 prerequisite and no execution yet                                                  |
| Review Gate            | Explicit Checkpoint 01 STOP declaration from Section 11 and await owner instruction                                                                                                                                  |

The implementation must be understandable, reproducible and narrowly defensible. Do not trade correctness of canonical ownership or lifecycle for speed, and do not expand the project beyond this amendment to obtain a successful local report.

## 13. Stage 01 Execution Record — 2026-12-13

- Owner explicitly authorized Stage 01 implementation, local verification, coding cosmetics and documentation. Original contract and initial NOT RUN ledger above are retained.
- Implementation follows R01–R07; D13 choices are applied for review. No standalone A01 runtime campaign, A02 implementation or Git mutation occurred.
- Actual commands, failures/corrections, per-surface reconciliation and final local/runtime/full acceptance are recorded in [CONTEXT](../CONTEXT.md). Reproduction and proposed combined runtime checks are in [MANUAL](../MANUAL.md).
- Final Stage 01 results and the Checkpoint 01 declaration are appended to CONTEXT after checks; A01 overall remains `IMPLEMENTED, UNVERIFIED` until combined runtime evidence passes.

### Checkpoint 01 Outcome

- Stage 01: FINISHED / IMPLEMENTED & VERIFIED for deterministic/local scope only. Local A01.01–A01.08: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN. Final server suite: 467 tests / 25 files; client suite: 180 tests / 9 files. Required builds/typechecks/import/format and hygiene passed; exact failure/correction history remains in CONTEXT.
- Amendment 01: IMPLEMENTED, UNVERIFIED. Every combined runtime/full criterion and P01/P02 full acceptance remains NOT RUN. PLAN 02 remains NOT YET BUILT; PLAN 01 historical acceptance remains IMPLEMENTED & VERIFIED.
- Docker, live datastore/provider operations and Git mutations: NONE. README remains absent, owner planning artifacts preserved, branch/HEAD unchanged.
- Next authorized action: NONE — STOP at Checkpoint 01. Await owner review and explicit approval for Amendment 02 Stage 01; commit permission remains separate.

## 14. Combined Stage 02 Outcome — 2026-12-13

- Owner separately approved the exact native runtime targets, additive setup, synthetic ledger, faults, Paid Standard Gemini ceilings and restoration. Stage 01 history above remains unchanged.
- A01.01–A01.08 independently PASS: real Project persistence/index/DTO/CRUD; auth/non-disclosure; root/member isolation and management; paid PDF/TXT project ingestion/indexing; actual replica-set 19/20/21 capacity and stable-ID transaction retries; both parent-write upload/delete race winners; additive compatibility/recovery/restart; final regressions, cleanup/preservation/restoration/documentation.
- Controlled evidence covers unsafe ambiguity, rare provider failures and disconnect barriers; actual-store concurrency evidence crosses the real parent transaction boundary, rather than relying on the process lock. No production architecture/schema/ranking/dependency change was needed.
- Final A01 acceptance: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN. Amendment 01: IMPLEMENTED & VERIFIED. P01/P02: PASS. This result is independent of A02's semantic success.
- Exact commands, failed harness attempts and corrected reruns, separate matrices, budget, fixture counts and remaining limitations are in [CONTEXT](../CONTEXT.md#combined-a01a02-stage-02--2026-12-13); procedures are in [MANUAL](../MANUAL.md#combined-stage-02-native-runtime-reproduction).
- Combined Stage 02 FINISHED at Checkpoint 03. PLAN 02 remains NOT YET BUILT; A03 remains NOT YET BUILT. Existing resources/configuration preserved, fixtures absent, all original containers restored stopped. Git mutations/application image rebuilds: NONE. Next authorized action: NONE — STOP; await separate commit and A03 authorization.

### A04 Successor Clarification — 2026-12-13

- Owner-approved [A04 — Frontend Integration & MVP Completion](04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md) supersedes this amendment's earlier future foundation-only/A05 frontend timing.
- A04 Stage01 delivers complete functional MVP plus deterministic checks; separately approved A04 Stage02 owns native functional acceptance/P07/Checkpoint05. A05 owns planned application-wide polish, comprehensive final packaged acceptance/startup/submission and README last.
- Original requirements, stage authorizations, closed campaigns, failures and verification results above remain historical evidence; this clarification grants no runtime/Git/A05 permission.

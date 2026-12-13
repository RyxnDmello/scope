# PLAN_02 — Amendment 03: Document Replacement & Revision Lifecycle

## 1. Amendment Control

| Field                | Contract                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| Project / PLAN       | Scope / PLAN 02 — Project-Based RAG & Final Submission                                                 |
| Amendment            | 03 — Document Replacement & Revision Lifecycle                                                         |
| Area                 | SERVER + shared ingestion, lifecycle and RAG regression                                                |
| Expected Branch      | `plan-02`, after the committed Checkpoint 03                                                           |
| Reference Checkpoint | `8c427d4adae5a92c3191584cff0cab0a9e9b372c`                                                             |
| Prerequisite         | A01 and A02 independently `IMPLEMENTED & VERIFIED`; P01–P04 PASS                                       |
| Initial Status       | `NOT YET BUILT`                                                                                        |
| Execution            | All A03 stages, sequentially gated; initially Stage 01 ONLY                                            |
| Runtime Gate         | Separate explicit approval of Stage 02 native-runtime targets, operations, faults, budget and cleanup  |
| Exit                 | Checkpoint 04: independent A03 full acceptance, then STOP for review and separate commit authorization |
| Successor            | A04 Stage 01 frontend foundation, only after owner approval                                            |

- Authority: [PLAN 02](../PLAN_02.md), [A01](01_PROJECT_MANAGEMENT_AND_FILE_MEMBERSHIP.md), [A02](02_PROJECT_SCOPED_RAG_AND_ASK.md), [CONTEXT](../CONTEXT.md), [MANUAL](../MANUAL.md), [Root AGENTS](../../../AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [Client AGENTS](../../../client/AGENTS.md), [RAG Skill](../../../.agents/skills/rag/SKILL.md), [PLAN 01](../../PLAN_01/PLAN_01.md), [PLAN 01 CONTEXT](../../PLAN_01/CONTEXT.md), [PLAN 01 MANUAL](../../PLAN_01/MANUAL.md).
- Owner-approved final contract: `PATCH /api/files/:fileId/replace`, strict single-file multipart, destructive delete-first replacement preserving canonical File identity. D05–D07 are resolved as specified here; the earlier `PUT /api/files/:fileId/content` proposal is superseded. Existing metadata PATCH remains unchanged.
- The intermediate proposal to build a new `scope-server:latest` image and recreate its container for A03 was explicitly withdrawn. **Stage 02 is native-server verification against existing Docker-hosted stores. No application image builds or container recreation in A03.** A05 retains final server/client image and container acceptance.
- This document grants no execution permission on its own. Owner authorization to implement A03 covers Stage 01 first; a successful Stage 01 does not authorize live work. Git mutations are separately authorized. D15 runtime approval remains OPEN until the specific campaign is approved; D14/D16/D17 remain future decisions.

## 2. Required Reading & Preflight

Read this entire amendment, current PLAN 02, the latest chronological CONTEXT/MANUAL, A01/A02 closure records, scoped instructions and the complete RAG skill. Consult relevant PLAN 01 ingestion/deletion/activation evidence and semantic corpus. Current source and actual runtime evidence establish implementation; owner-approved contracts establish intended behavior. Do not import the separate Atlas Python architecture or use older future-intent text to override this amendment.

### Checkout And Baseline

- Inspect `git branch --show-current`, `git rev-parse HEAD`, `git status --short --untracked-files=all`, recent log and applicable diffs. Confirm `plan-02` contains verified PLAN 01 `8c5e8da6f17cef01e3855d3ec554d93841d673be`, A01/A02 implementation commits and the reviewed Checkpoint 03 commit `8c427d4adae5a92c3191584cff0cab0a9e9b372c`. Discover actual local HEAD; do not reset to the reference SHA or mistake pre-commit historical HEAD values for current state. Preserve the owner's new amendment file and unrelated changes. STOP on a material discrepancy; no switching, fetching/pulling, staging or committing.
- Recorded Checkpoint 03: A01/A02 each eight full acceptance criteria PASS, P01–P04 PASS. Final local regression: 549 server tests / 28 files, 180 client tests / nine files, 331 emitted relative imports, types/build/format PASS. Twenty paid answers passed, including Project Ask and selected File Ask regressions; actual replica-set parent-write conflicts, real scoped Qdrant adversaries, native SSE, recovery and cleanup passed. These are committed historical results, not newly executed checks.
- The combined campaign changed nine documentation surfaces and six acceptance-only scripts, not production code. Its original fixture-journaling/cleanup defect and corrected reruns are preserved in CONTEXT. For this amendment record every managed revision, not only the initial revision; use write-ahead journaling before actual fixture mutations.
- Previous runtime was restored to all four existing containers stopped. This is historical evidence, not proof of current state. Reinspect actual resources only in approved Stage 02 preparation. Node 24 LTS remains the baseline; recorded Windows Node 26.9.0/npm 12.2.3 exception remains applicable if present. No implicit install/download; preserve checksum-pinned local tokenizer and private configuration.

| Surface                        | Targeted inspection                                                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical model and public DTO | `server/src/models/file.model.ts`, `types/file.ts`, `validators/file/fields.ts`; immutable owner/membership and currently immutable revision/MIME/size; exact ten-field DTO |
| File mutation services         | `services/file/{inspect,lock,patch,remove,upload}.ts`, `file.service.ts`; owner-qualified lock, exact explicit-null/member predicates and parent authorization              |
| Ingestion                      | `services/ingestion/{ingest,validateUpload,extractDocument,reconcile}.ts`, `ingestion.service.ts`, Project reservation and its transaction/readback behavior                |
| Derived writes                 | `services/vector/persistence.ts`, `vector.service.ts`; stable point UUIDs, completed strong upsert/delete acknowledgements, exact absence count                             |
| HTTP                           | File route/controller, upload admission/buffering/lease teardown, Origin/auth/validator middleware, central ApiError, `app.ts`; PATCH already supported by CORS             |
| RAG                            | `services/rag/{resolveScope,ask,buildContext,generate,resolveCitations}.ts`, `services/vector/retrieve.ts`, shared Ask admission/SSE; exact pair snapshots and invalidation |
| Verification                   | Existing ingestion/file/project/recovery/Ask tests and import smoke; six `server/scripts/acceptancePlan02*.mjs` utilities, `projectDataset.ts`, original PLAN 01 corpus     |
| Consumer                       | Existing client DTO and single-file/S1–S8 assumptions; inspect deferred integration contracts only, no client source edits                                                  |

- Audit all writers of `revisionId`, `mimeType`, `sizeBytes`, status and recovery marker, including model validation, lifecycle updates, activation/readback, cleanup and tests. Classify each as unchanged creation, controlled replacement, existing lifecycle mutation, synthetic fixture or unintended writer. Do not relax generic metadata PATCH or ownership/membership checks.
- Trace exact operation cancellation/deadline and lease release boundaries before refactoring. In particular preserve A01's standalone create failure/lost-ack compensation and project reservation ambiguity behavior; do not conflate an unconfirmed reservation with a confirmed processing row.
- Confirm deterministic tests use synthetic configuration and controlled store/provider responses; no real datastore/provider dispatch or native application startup during Stage 01. Verify actual scripts and installed versions. No speculative changes to dependency versions, schemas or architecture to accommodate tests.

## 3. Objective & Observable End State

Implement one synchronous, server-owned destructive content-replacement operation for an owned standalone or project member File: make its old revision unavailable, confirm old indexed content is gone, rotate its managed revision, and reuse the existing ingestion pipeline to activate new content.

```mermaid
flowchart TD
    A["Authenticate / validate replacement bytes"] --> B["Acquire existing owner/file mutation lock"]
    B --> C["Authorize file and parent; confirm processing R1"]
    C --> D["Delete exact owner/file/R1; confirm absence across file"]
    D --> E["Guard and confirm rotation to processing R2"]
    E --> F["Shared extraction, chunking, embedding, indexing"]
    F --> G["Confirm ready R2; return existing File DTO"]
    C -.-> H["Stop on unconfirmed canonical outcome"]
    D -.-> I["Unavailable; retain R1 cleanup identity"]
    E -.-> H
    F -.-> J["Failed or quarantined R2; no rollback"]
```

| Observable outcome | Required behavior                                                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity           | Same file ID, owner, membership, creation timestamp, name and description; no second canonical row or extra project slot                                    |
| Content            | New server-generated revision, MIME and byte size; complete new points only after confirmed old cleanup                                                     |
| Availability       | Old revision unavailable during replacement; failed replacement stays unavailable and may require re-upload                                                 |
| Retrieval          | File Ask selects only the current ready recovery-safe revision; Project Ask excludes unavailable member, includes new revision on subsequent eligible scope |
| Failure            | Invalid bytes rejected before destructive work; no successful activation on partial indexing or uncertain writes; no restored old content                   |
| Transport          | Existing File DTO, status/error vocabulary and upload admission; 200 only after confirmed new ready                                                         |

No new version history, original bytes storage, rollback, simultaneous active/staged revision or extra RAG pipeline. This is intentionally delete-and-re-ingest, not availability-preserving replacement.

## 4. Authorized Scope & Explicit Exclusions

| Authorized Stage 01                                                                    | Explicitly excluded                                                                               |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Replacement route/controller/service, strict multipart validation, shared upload lease | Client/UI changes, browser workflows, metadata-edit contract changes, new HTTP methods            |
| Controlled revision/MIME/size mutability and exact canonical updates                   | New fields, revision collection, indexes, migrations, counters, membership movement               |
| Existing mutation lock, exact revision cleanup and all-file absence check              | Broad replacement delete requests, concurrent staged revisions, rollback, new distributed locks   |
| Narrow extraction of shared processing-revision ingestion and compensation             | New parser/chunker/embedding/generation/retrieval pipeline, prompt/ranking tuning                 |
| Deterministic tests, frozen replacement dataset, proposed runtime plan                 | Docker commands, live stores/provider, actual setup, native server startup or acceptance dispatch |
| Applicable instruction/evidence reconciliation                                         | README, A04/A05, PLAN 01 history rewrites, Git mutations                                          |

Stage 02 after separate approval may use the current native compiled server, existing MongoDB/Qdrant containers, actual HTTP and bounded Gemini calls plus controlled fault tests. It may add focused acceptance-only utilities, make narrowly justified corrections, rerun checks and reconcile documentation. No new app images, app container creation/recreation, temporary deployment, new volumes/network or destructive infrastructure operation in either stage.

## 5. Inherited Contracts, Decisions & Invariants

| Boundary              | Approved / inherited policy                                                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public operation      | `PATCH /api/files/:fileId/replace`; one multipart `file`; HTTP 200 existing File DTO                                                                 |
| Canonical authority   | MongoDB authenticated owner, exact explicit-null/member relationship, existing owned parent, lifecycle state and managed revision                    |
| Project               | 20 canonical files across all states; empty-only deletion; fixed membership                                                                          |
| Replacement admission | Owned ready or failed with recovery=false; reject processing, deleting, unresolved recovery and competing mutation                                   |
| Content identity      | Stable File ID and descriptive metadata; new revision ID only after old cleanup; PDF ↔ TXT allowed                                                   |
| Recovery              | Existing `status`, `revisionId`, `recoveryRequired`; no added persistent version state                                                               |
| Lock                  | Existing owner-qualified nonblocking file lock held through awaited cleanup; no project lock nesting                                                 |
| Upload limits         | Existing single PDF/TXT, 20 MiB, 300 PDF pages, 1000 chunks, shared 1/user and 2/global slots, 10 attempts/user/15 min, 300000 ms ingestion deadline |
| Embedding             | `gemini-embedding-001`, 768 dimensions, existing retrieval tasks, exact model counts and bounded batches/retries                                     |
| Chunking              | Existing 512/64 targets, page-local PDF, TXT null pages; retained extraction limitations                                                             |
| Vector persistence    | Existing Qdrant payload and indexes, completed strong writes, exact owner/file/revision filters; no Project payload                                  |
| Retrieval             | Native dense + BM25, RRF weights [1,1], k=2, BM25 k=1.2/b=0.75; global K=8/12, prefetch 32/48                                                        |
| Generation            | `gemini-3.8-flash`, File MEDIUM / Project HIGH; 16384 input including margin, 8192 output/thinking; unchanged trusted citations/SSE                  |
| Runtime               | Native compiled Express + existing stores; final application rebuild deferred to A05                                                                 |

- Verify actual configured constants/units against source. Preserve exact Origin/auth/session, safe errors, strict metadata validators, operation limits, shared rate/admission across all upload/replacement routes, tokenizer, provider and vector settings. Do not add an endpoint-specific bypass.
- Never trust client or model ownership, revision, readiness or membership. No global retrieval followed by authorization filtering. New File/Project Ask requests resolve only canonical eligible pairs; an existing snapshot cannot be expanded or silently changed. Rechecks prevent successful completion upon observed invalidation; do not claim distributed atomicity or retraction of prior streamed text/provider disclosure.
- Replacement deliberately destroys old content before new extraction/embedding/indexing. Invalid multipart/media/size/signature/encoding fails before destructive work; a PDF with a valid signature can still fail full parsing later. The future UI must communicate irreversible loss and unavailable state; UI belongs to A04/A05.
- Keep exact revision-specific deletion for replacement. Permanent deletion's all-file deletion remains appropriate only for permanent removal, not for a file that will receive new points. A potentially delayed delete of R1 cannot target R2. An exact count alone does not resolve unknown upsert completion or ambiguous canonical writes.
- No user-visible version history or new durable state. If the existing lifecycle fields cannot safely represent an actual uncertainty boundary, STOP with a concrete counterexample and a minimal proposed resolution; do not silently add fields or weaken the invariant.

## 6. Implementation Requirements

### R01 — Replacement API, Model And Validation

Add the protected `PATCH /api/files/:fileId/replace` endpoint to the existing File router, a thin controller and functional service entry (`services/file/replace.ts` or actual convention). Preserve `PATCH /api/files/:fileId` for JSON metadata. Existing CORS PATCH support is sufficient; test preflight, do not add PUT or alter unrelated CORS policy.

| Input    | Contract                                                                                                                           |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Path     | Canonical validated file ObjectId                                                                                                  |
| Query    | Empty; reject unexpected fields                                                                                                    |
| Body     | Exactly one multipart `file` with nonempty supported PDF/TXT bytes                                                                 |
| Metadata | Reject every multipart text field, including name/description/owner/project/revision/status, duplicates and unexpected file fields |
| Success  | 200 with the existing ten-field File DTO for confirmed new ready revision                                                          |

- Reuse existing shared upload middleware and media/size/extension/signature/strict UTF-8 validation. Split byte validation from upload metadata normalization only where needed so replacement uses the same byte rules without accepting metadata fields or requiring a new display name. Replacement filename determines supported media admission, not the persisted display name. Do not accept a different type merely by changing MIME or extension.
- Remove `immutable: true` only from revisionId, mimeType and sizeBytes in File schema; keep existing required/type/enum/size validation and immutable owner/membership. Restrict content field writes to initial creation and server-controlled guarded revision rotation. No schema/index migration for existing records. No generic mutable content metadata API.
- Preserve exact DTO fields `id, projectId, name, description, status, revisionId, mimeType, sizeBytes, createdAt, updatedAt`, canonical string/null membership and no internal recovery or bytes. `createdAt` unchanged, `updatedAt` reflects actual mutation. On failed processing the DTO describes the currently managed revision/MIME/size, not necessarily usable bytes. Preserve name even if its extension differs from the new MIME; the MIME field is authoritative.

| Boundary                                    | Required response                                         |
| ------------------------------------------- | --------------------------------------------------------- |
| Missing/foreign file or inaccessible parent | 404 `FILE_NOT_FOUND` (equivalent non-disclosing response) |
| Processing/competing lock                   | 409 `FILE_BUSY`                                           |
| Deleting                                    | 409 `FILE_NOT_READY`                                      |
| Unresolved recovery or unconfirmed cleanup  | 503 `FILE_CLEANUP_FAILED`                                 |
| Auth/Origin/validation/media/size/admission | Existing 401/403/400/422/415/413/429 as applicable        |
| Provider or canonical unavailable/deadline  | Existing safe 503/504 and extraction errors as applicable |

No new replacement-specific error code. Verify actual central mappings; do not guess status codes or alter inherited validation responses. An ambiguous outcome may return an error even if durable state changed; the client must refetch later, never automatically replay replacement.

### R02 — Authorization, Admission And Mutation Ownership

- Authentication, exact Origin, strict path/empty query and inexpensive owner/parent authorization before costly upload work; preserve shared upload attempt budget and admission order. Do not allocate a separate replacement limiter or lease pool. Revalidate canonical ownership and state after complete valid bytes under `withFileLock` using the same normalized owner/file key as metadata PATCH and DELETE. A preliminary check is not the authoritative mutation guard.
- Require actual canonical identity/membership, revision ObjectId, valid lifecycle status, boolean recovery marker and supported MIME/size. Reject malformed canonical records without repairing them. Only ready or failed with recovery=false can enter replacement; no auto-resolution of uncertain upserts.
- Await the entire replacement and compensation within the file lock and server-owned upload lease. The controller must release lease/buffer references in finally using existing middleware semantics. Complete-body disconnect does not cancel server-owned processing; incomplete multipart does not authorize mutation. Deadline starts at the inherited admission boundary and spans validation, cleanup, extraction, indexing and activation. Preserve checks before/after awaited work, especially before new side effects. Do not use Promise.race to abandon an in-flight remote mutation or release capacity early.
- No project lock, parent timestamp touch, capacity reservation or File.create during replacement. The existing member continues occupying its slot even while failed/processing, so nonempty parent deletion stays rejected. Preserve immutable membership and verify parent before side effects, including shared ingestion activation/compensation.

### R03 — Confirm Unavailable State And Delete Old Content

Use the existing exact identity and membership predicates. For every mutation match observed owner, file ID, explicit-null/exact-member scope, managed revision, expected lifecycle status and recovery=false (or exact observed recovery value when preserving an established quarantine). Do not use a generic owner/file update for lifecycle transitions.

1. Under the file lock, resolve the original canonical File and validate eligibility; capture R1 and original content metadata. Before dispatch check the operation and confirm parent authorization.
2. Guard ready/failed → processing, retaining R1, MIME, size and descriptive metadata. Require acknowledged matching/modifying result and exact persisted processing identity with recovery=false before vector cleanup. If acknowledgement fails, distinguish settled exact committed state from definite rejection/unresolved outcome. An absent match or an unconfirmed transition authorizes no deletion.
3. Invoke existing `vectorService.deletePoints({ userId, fileId, revisionId: R1 })`. Reuse completed acknowledgement with `wait: true`, `ordering: "strong"`, exact revision count=0. Do not call permanent `fileService.remove` or send all-file delete for replacement.
4. Add a minimal read-only all-file absence check using the existing trusted owner/file vector filter and exact count. Require zero points across all revisions before rotation; if a residual revision exists, return a safe cleanup error and keep the file unavailable with its managed identity. No automatic broad deletion, invented revision or migration. Resolve the residual through a separately safe approved cleanup boundary or ordinary permanent deletion if recovery-safe. The absence helper grants no authority to clear a durable recovery marker.
5. Check deadline and parent after awaited boundaries before proceeding. If old cleanup fails, preserve R1 and old MIME/size, settle to failed when confirmed safe, otherwise preserve unavailable processing state for recovery. A retry repeats the same exact old-revision cleanup and all-file absence guard. Never dispatch new embedding/indexing after failed/unconfirmed cleanup.

### R04 — Rotate Revision And Reuse Shared Processing Ingestion

After R03 succeeds, generate one server-owned R2 ObjectId distinct from R1, then perform one exact guarded update from processing/R1/recovery=false to processing/R2/recovery=false, setting MIME and size to validated new bytes. Preserve File ID, owner, membership, name, description and creation timestamp. Confirm persisted R2 plus exact membership/metadata before passing it to the shared ingestion path.

- Resolve lost/ambiguous canonical acknowledgements with exact readback of old/new identity and required state; do not rotate twice or guess which revision to compensate. Keep state transitions compare-and-set guarded against stale observations. Ensure unresolved earlier canonical operations cannot be replayed against a later retry (including a failed→processing cycle retaining R1); use existing awaited/settled operations and an observed-state fence where needed, not a new lifecycle field. If existing canonical guarantees cannot establish a safe outcome, STOP before further destructive or indexing work and escalate that specific uncertainty. A timed-out client observation alone is not proof a write cannot later execute.
- Extract only the reusable portion of `ingestion/ingest.ts`: process an already confirmed canonical processing revision through extraction/chunking, embedding batches, durable write marker, indexing, compensation and activation. Keep creation/reservation in the existing new-file orchestration and replacement transitions in `file/replace.ts`. Both paths pass trusted server-owned identity and validated bytes to one shared processing helper. No callback-heavy generalized lifecycle framework or duplicated batch logic.
- Preserve A01's creation boundary: standalone creation failures/lost acknowledgements retain existing safe error and exact compensation semantics; project reservation is not compensated without confirmed ownership of the committed child. Do not change stable IDs across project transaction retries. Existing standalone/project upload still returns 201 and identical DTO semantics.
- For each batch confirm exact processing identity and owned parent, check operation before/after awaits, use existing embedding service and point construction. Persist recovery=true before dispatch, require acknowledged marker transition; positively completed remote upsert permits exact marker clear. Retain stable point UUIDs across any existing allowed retries. Check operation before subsequent dispatch/activation; never infer completion from a zero count or timeout.
- Activate only after all batches positively complete, marker is false, exact processing/R2 and owned parent are confirmed, and deadline permits activation dispatch. Require acknowledged/confirmed ready/R2. If activation acknowledgement is lost or deadline expires during activation/confirmation, exact confirmed ready returns success under the inherited rule; do not delete a confirmed ready revision. Return only the canonical updated public DTO.

### R05 — Failure Compensation, Retry And Startup Recovery

Use the existing managed revision pointer as the sole cleanup identity. Old deletion must positively complete before rotation, so startup can distinguish interrupted old-vs-new work using the pointer already stored. No automatic rollback or re-indexing original bytes.

| Boundary                                      | Canonical state / required treatment                                                                           |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Validation or authorization failure           | No destructive state change or vector/provider calls                                                           |
| Unconfirmed initial transition                | No deletion; resolve exact state, stop on uncertainty                                                          |
| Confirmed processing R1; cleanup fails        | R1 unavailable; failed if safe transition confirmed; no R2 dispatch                                            |
| Residual revision detected                    | R1 unavailable; no rotation until safe cleanup resolved                                                        |
| Old cleanup complete, rotation not dispatched | R1 remains managed, unavailable; startup exact R1 cleanup is safe/idempotent                                   |
| Rotation acknowledgement ambiguous            | Resolve actual canonical identity; no extraction/indexing or wrong-revision compensation until settled         |
| Confirmed processing R2, parse/embed failure  | Failed R2; clean only safely settled R2 points; no R1 restoration                                              |
| R2 upsert completion unknown                  | Durable recovery=true; quarantine; no retry, deletion or marker clear based on count                           |
| Marker clear fails after completed upsert     | Resolve exact canonical/remote state conservatively; preserve uncertainty if not established                   |
| Activation acknowledgement lost               | Exact ready/R2 is success; no compensation of committed ready; otherwise retain safe state and report error    |
| Crash during processing                       | Startup uses current managed revision, parent and exact predicates; never promotes interrupted record to ready |

- Maintain distinction between proven no dispatch, settled completed/failed operation, and unknown remote completion. Clear an upsert marker only under existing proven completion/no-dispatch ownership semantics; never because delete/count observes absence. If a guarded failure update or cleanup cannot be confirmed, retain canonical ownership and unavailable/quarantined state; return safe failure. Do not delete canonical metadata to hide an error. Do not let an error handler for R1 act on R2 or vice versa.
- Keep old-revision cleanup errors distinct from unresolved upsert uncertainty; do not overload recoveryRequired as a generic error flag. A recovery-safe failed file may retry with new valid bytes after exact managed-revision deletion and all-file absence check. Deleting, processing and recovery-blocked records cannot retry. Preserve current ordinary permanent deletion for ready/failed/deleting when recovery-safe, all revisions then canonical deletion.
- Reuse existing startup reconciliation over both memberships: global 100 interrupted records, validate canonical identities and parent before side effects, mark processing failed with exact guarded update, delete exact current revision only when recovery=false, preserve uncertainty and block startup when existing policy requires. A crash before rotation retains R1; a crash after confirmed rotation retains R2 because R1 was already removed. An unexpected residual old revision is not silently cleaned globally or treated as a ready state.
- A failed startup cleanup must be visible; do not claim subsequent startup or failed status alone proves physical vector cleanup. Explicit retry/permanent deletion must re-establish exact absence. Preserve unrelated records and no automatic repair of malformed/orphan state. No hard distributed cancellation or multi-store transaction claim.

### R06 — File/Project Ask Compatibility And Concurrent Lifecycles

- No retrieval/model/prompt/schema/stream change expected. Existing resolver selects only ready/recovery=false with exact owner and valid parent. During processing or failed replacement File Ask returns existing not-ready error; new Project Ask scopes exclude that file, retain other eligible siblings and use PROJECT_NOT_READY only if none eligible. After confirmed ready R2 both Ask modes use R2 only.
- Preserve request-start exact pairs and rechecks after query embedding, before evidence counts/generation and successful terminal completion (including zero-hit). A request capturing R1 must fail on observed status/revision invalidation; a project request that excluded the replacing member does not expand when it becomes ready. Do not poll per delta or hold a file lock across Ask. Previously delivered provisional bytes are not retractable.
- Assert old/stale or mismatched R1 points cannot influence dense, lexical or fused ranking after R2 activation, even when deliberately inserted as controlled test fixtures. Verify actual pair filters and returned-hit validation, not merely citations. Preserve trusted page provenance for PDF↔TXT, existing citation source maps, K=8/12 and MEDIUM/HIGH.
- Verify replacement vs replacement/PATCH/DELETE uses the same nonblocking lock and that no concurrent operation changes the managed identity under an active replacement. Project deletion stays nonempty; replacement consumes no additional slot even at 20. Shared root/member upload and replacement limits cannot be bypassed by alternating routes. No automatic client replay or frontend changes.

### R07 — Evidence, Focused Dataset And Runtime Preparation

Define a compact versioned synthetic dataset (proposed `plan02-replacement-v1`, under existing server test fixture conventions); freeze exact generated bytes, questions, expected supports and allowed outcomes before paid execution. Reuse existing PDF/TXT fixture generators. Do not modify PLAN 01's twenty cases or `plan02-project-ask-v1` Q01–Q12.

| Fixture                  | Initial content                    | Replacement / unchanged content |
| ------------------------ | ---------------------------------- | ------------------------------- |
| S — standalone           | TXT: support window 09:00–17:00    | PDF: support window 08:00–16:00 |
| M — project member       | PDF: annual leave 25 days          | TXT: annual leave 30 days       |
| B — same-project sibling | TXT: unused leave expires March 31 | Unchanged                       |

Use exact deterministic text with explicit units/context and a unique synthetic old-only fact where needed for absence/abstention. Qualify PDF physical pages and TXT null pages with the real local parser. Do not invent expected runtime results. Stage 01 may prepare local fixtures and deterministic controls, not live IDs, store mutations or provider costs.

| Case                       | Required support / outcome                                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Q13 — changed fact         | S and M before/after, File Ask and Project Ask; new value and R2 source, unchanged sibling B in synthesis                                        |
| Q14 — stale physical point | Real Qdrant positive control for old R1 point followed by production paired-filter exclusion before ranking; no R1 in selected context/citations |
| Q15 — destructive failure  | Failure after confirmed old cleanup leaves file unavailable; no stale answer/false readiness; siblings still eligible; retry/delete when safe    |
| Q16 — in-flight Ask        | Controlled barrier across processing/rotation/activation detects captured R1 invalidation and prevents successful stale terminal completion      |

Plan the affected File Ask / Project Ask regressions and actual runtime checks before requesting approval. Use deterministic controls for rare ambiguous writes, high source IDs, saturation and malformed provider streams; do not buy generations to force structural faults. Preserve raw failed attempts and evaluate actual facts, necessary evidence Hit@K, scope and provenance, not source syntax alone.

## 7. Stage 01 — Implementation & Local Acceptance

Execute R01–R07 only. Establish deterministic evidence for each acceptance row. Use actual local parser/tokenizer, Mongoose schema validation, Zod, Multer, JWT, native controlled HTTP/SSE and existing synthetic store/provider adapters. No real datastore, Gemini, native application service or Docker operations. Do not qualify or execute the historical live coordinators during this stage.

### Ordered Work

1. Inspect exact current source and tests; identify shared processing helper boundary and existing canonical write/lease guarantees.
2. Implement strict replacement request and controlled model mutability; preserve generic metadata PATCH and all existing API/DTO behavior.
3. Refactor creation/processing ingestion without changing ordinary upload semantics; verify inherited standalone/member creation, lost acknowledgement, deadline, cleanup and parent reservation regression cases.
4. Implement replacement orchestration, exact old-revision cleanup and all-file absence check, guarded rotation, shared ingestion and compensation. Verify every failure boundary before progressing.
5. Implement focused lifecycle, race, authorization, transport and RAG regression tests. Freeze and locally qualify the replacement dataset. Prepare the proposed Stage 02 campaign and reconciliation ledger.

### Deterministic Test Groups

| Group                       | Required tests and negative assertions                                                                                                                                                                                                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T01 — Model / request       | Only revision/MIME/size newly mutable; exact public DTO; immutable owner/membership; single multipart file; reject every unexpected field, extra file, invalid ID/query, invalid PDF signature/TXT encoding/media/size; PATCH preflight supported; old ready unchanged                                     |
| T02 — Authorization         | Missing/foreign indistinguishable; invalid parent or malformed canonical membership denied; exact Origin/auth; no side effects on rejection; ready/recovery-safe failed admitted; processing/deleting/recovery=true rejected                                                                               |
| T03 — Success / identity    | Standalone TXT→PDF and member PDF→TXT, same file ID/name/description/owner/project/createdAt, new revision, MIME/size, ready and updatedAt; shared pipeline; no File.create or project reservation; actual parser provenance                                                                               |
| T04 — Destructive order     | Confirm processing before old delete; exact R1 filter, completed delete and exact all-file zero before R2 rotation; residual/nonzero/failed cleanup blocks new parse/embed/index; no broad replacement delete                                                                                              |
| T05 — Failure boundaries    | Initial transition and rotation failed/lost acknowledgements, stale CAS, deadline after reads/deletes, parse/embed failure, partial settled batches, unknown upsert, marker clear failure, activation/readback ambiguity, confirmed ready survives late deadline; no wrong-revision cleanup or blind retry |
| T06 — Recovery / retry      | Interrupted processing before/after rotation, both memberships, global 100/101 bound retained; exact managed revision cleanup; recovery marker retained and unsafe startup blocked; failed retry repeats cleanup with new revision only on confirmed absence; ordinary deletion after failure/success      |
| T07 — Concurrency           | Shared file lock vs replacement/PATCH/DELETE, parent nonempty guard, at-capacity member replacement unchanged; late canonical operation cannot target newer retry; no lock/lease release until awaited settle                                                                                              |
| T08 — Transport / admission | Shared root/member/replacement slots and attempts, incomplete-body rejection, complete-body disconnect server-owned success/failure, bounded deadlines and safe responses, no automatic replay                                                                                                             |
| T09 — Retrieval / citations | File/Project new scope excludes unavailable member, sibling remains eligible, empty scope no dispatch, R1→R2 exact pair and page/MIME change, stale point controls, frozen in-flight R1 invalidation, new R2 cannot expand already captured scope                                                          |
| T10 — Regression / dataset  | Existing upload/reserve/CRUD/reconcile/RAG/auth/transport, schema/index compatibility, exact extraction and expected supports for frozen Q13–Q16, full server/client deterministic and import checks                                                                                                       |

Use explicit ordered dispatch assertions and controlled barriers; test both successful and failing readbacks. A correct HTTP status alone is insufficient when the required behavior is zero mutation/zero later dispatch. Do not delete, weaken or silently skip inherited tests; reconcile only expectations intentionally superseded by A03 and retain equivalent coverage.

### Commands And Final Local Gate

Inspect actual package scripts; execute focused suites and required full checks from repository root:

```powershell
npm run check
npm --prefix server run test:import:source
git diff --check
```

- Aggregate includes server/client typechecks, tests, builds, compiled imports and formatting. Use existing direct installed Vitest command for focused checks where necessary. Guard source/compiled import against connections/listeners. If restricted Windows `tsx` fails at `uv_os_get_passwd`/ENOMEM, preserve that failure and obtain tool approval for the same guarded command; no production workaround.
- Validate every authored file (including untracked amendment, fixtures and tests) for existing formatting, no BOM, LF, trailing whitespace/EOF, relative links/anchors, and no unintended private/generated artifacts. No staging to perform checks. Report actual final commands, exit codes/counts, failed attempts and corrected reruns; do not reuse earlier passing aggregate after a semantic correction without appropriate final checks.
- Reconcile documentation under Section 10. Record the frozen dataset, planned runtime cases, exact local evidence and outstanding Stage 02. Provide the Stage 01 explain-back under Section 12, independent matrix and mandatory STOP. A03 overall remains `IMPLEMENTED, UNVERIFIED` if complete locally. No further live work until separate approval.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

This section specifies the required runtime campaign, not live execution permission. After Stage 01 review, prepare one consolidated approval plan. Prefer the current native compiled Node server against the existing Scope MongoDB and Qdrant services. The owner withdrew the intermediate server-image rebuild proposal; **do not build/pull images, recreate app containers, start old packaged applications for acceptance or deploy temporary app containers.**

### 8.1 Runtime Preparation And Exact Approval

- Confirm actual branch/HEAD and accepted Stage 01 source (including any uncommitted authorized changes), native build identity, current runtime context, existing service/container identities, versions, network/four volumes, ports and listener ownership, database/collection, compatible indexes, private configuration fingerprints and local tokenizer. Use narrowly scoped read-only preflight under applicable approval; no secrets, raw connection strings, bearer tokens, private text or API keys in output.
- Last campaign used `desktop-linux`, `scope-mongodb-1` and `scope-qdrant-1`, with all four containers originally stopped and restored stopped. Confirm actual state; do not assume it. Start existing datastore containers only when approved; stop any competing Scope application service only if necessary and explicitly approved. Never run two active writers/startup reconcilers against the same writable stores. Do not stop unrelated listeners.
- Verify actual `db:setup`, `vector:setup`, `deps:ready`, native configuration/startup commands and recovery checks. A03 requires no schema/index change; prior A01 additive Project setup already passed. Prefer readiness/compatibility checks; no unnecessary setup. Any missing/incompatible state, unrelated processing/recovery-blocked records or need for additional writes must be reported for explicit approval before startup. No opportunistic reconciliation of unrelated data.
- Reuse appropriate acceptance-only utilities from the six committed `acceptancePlan02*.mjs` scripts, especially target validation, native compiled worker, dispatch observers/barriers, persistent ledger and before/after preservation checks. The old coordinator has historical checkpoint, target, budgets and continuation constraints: preserve its historic campaign and evidence. Use a new A03 ledger and explicit run opt-in; share or extract only narrowly needed utilities without silently authorizing a historical replay. No new dependencies or production fault endpoints. Default imports/tests/builds must never dispatch live work.
- Prepare a write-ahead fixture ledger with synthetic users/sessions/projects/files, all R1/R2/retry revision IDs, all point UUIDs (including adversarial controls), fixture paths, controlled mutation ownership, process identities, budgets and recovery state. Journal canonical insert paths and revision rotations before actual dispatch, and vector IDs before upsert. Do not rely solely on returned successful DTOs to discover test ownership. Never clean a partially executed run by broad unqualified delete.
- Inspect current authoritative provider availability, SDK compatibility, pricing and privacy/account tier; use only public synthetic input. Previous Paid Standard owner attestation and $8 combined-campaign ceiling are historical, not A03 authority. Derive a fresh conservative upper bound covering counts, document and query embeddings, generations, retries, input and output/thinking tokens, actual HTTP dispatches and ambiguous requests. Reserve before dispatch; persist usage, distinguish observed token data from estimates and never refund ambiguous dispatch automatically. Do not print provider secrets. Stop before exceeding approved limits; no silent extra requests.

Submit for explicit owner approval one consolidated plan with exact existing targets and service transitions, build/native startup and shutdown commands, any necessary additive setup, fixture and ledger path, frozen Q13–Q16 coverage, selected inherited regressions and rationale, exact controlled fault boundaries, provider privacy/account and numeric per-operation/token/USD ceilings, cleanup procedure, preservation comparison and intended original-state restoration. The owner must approve before any Docker start/stop, real datastore mutation/setup, native application startup or provider dispatch. After approval, execute routine covered operations without repeated prompts; material deviations or new budgets require another approval.

### 8.2 Start Native Runtime And Establish Preservation

1. Record approved initial service/resource state and baseline canonical/index/vector/configuration fingerprints. If stores were stopped, inspect actual datastore content once approved startup makes them available; stop before application startup if baseline reveals an unapproved recovery hazard. Preserve all unrelated collections, rows and points, including historical auxiliary collections; record hashes/identities/counts without leaking private content.
2. Start only approved existing infrastructure and confirm replica-set/Qdrant readiness, compatible indexes and no unapproved interrupted work. Build current server using existing native commands; start the compiled server or existing approved native worker on the agreed port. Confirm health and actual process/build identity; do not test a stale PLAN 01 image. Existing application image/container identities remain unchanged.
3. Use actual auth/session/Origin and two synthetic owners, actual HTTP/multipart and SSE, actual MongoDB and Qdrant, qualified live provider only for approved semantic/ingestion cases. Controlled SDK faults and dispatch observers may run in acceptance-only process boundaries; distinguish them from actual live provider behavior. Preserve process and ledger ownership through restart.

### 8.3 Actual Replacement And Lifecycle Verification

| Case group               | Required runtime evidence                                                                                                                                                                                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API and security         | Actual authenticated PATCH multipart, strict no metadata/query injection, foreign/missing and inaccessible parent non-disclosure, invalid type/size/signature/encoding, correct safe errors; old ready state unchanged and zero destructive/expensive work on rejection |
| Standalone success       | Ingest S TXT, verify R1 canonical/vector state, ask old fact; replace with PDF, assert confirmed processing before delete, old exact delete/zero across file before rotation/index, new R2 ready and PDF physical page citations                                        |
| Member success           | Ingest M PDF and sibling B TXT directly into one project, ask member and cross-document question; replace M with TXT, confirm stable membership/identity/metadata, no extra slot and new TXT null-page citation; sibling untouched                                      |
| Actual ordering          | Observe production canonical updates, Qdrant delete/count and new provider/index dispatches; prove exact old scope and no new indexing before positive absence and R2 confirmation; no all-file delete request for replacement                                          |
| Failure and retry        | Controlled settled deletion failure, residual revision, parse/embed failure after destruction, safe failed retry and ordinary deletion; actual canonical/point observations show no old answer or false ready; preserve failed metadata semantics                       |
| Concurrency and capacity | Actual native lock races via controlled barriers against replacement, PATCH and DELETE, all-state at-capacity member fixture unchanged, no reserve/create/extra slot, parent empty-only policy unaffected; shared ingestion limits and lease settlement                 |
| Recovery and persistence | Ledgered interrupted processing before/after rotation with actual startup/restart and exact managed-revision cleanup; confirmed R2 ready survives restart; existing global bound and uncertainty protections preserved; no uncontrolled delayed writes                  |
| Ask lifecycle            | File Ask unavailable while replacing, Project Ask excludes member or rejects no eligible scope; captured R1 invalidated at controlled barriers, new R2 not substituted; old physical point positive control and pre-ranking exclusion in both modes                     |

Use small structural synthetic records/controlled vectors for capacity, ambiguous writes and rare faults rather than purchasing repeated embeddings. Never produce an uncontrolled actual delayed upsert or ambiguous write against real unrelated data. For synthetic recoveryRequired fixtures with no remote dispatch, preserve marker and remove only under exact approved fixture teardown; never clear a marker to manufacture PASS. If a mandatory actual boundary cannot safely be reproduced, distinguish local/controlled evidence and retain unfulfilled acceptance or seek explicit scope revision.

### 8.4 Semantic Evaluation And Regressions

Use the exact frozen dataset from R07. Qualify actual before/after facts, File/Project Ask, cross-document support and trusted current revision identity. For each paid case capture scope, actual retrieved ranks and required Hit@K, selected source map, answer, citation identities/excerpts/pages, semantic correctness, isolation, terminal SSE, latency and provider usage. Record supported partial/abstention behavior for old-only facts; no unsupported claims. A valid marker is not proof of accuracy.

- Q13: actual standalone before/after, member before/after and project before/after synthesis with unchanged B; validate both changed facts and format-specific provenance. Confirm old-only fact unavailable in new scope, including appropriate abstention.
- Q14: ledger a deliberately reinserted R1 point with old content under exact old file/revision identity after R2 ready; real Qdrant explicit positive control can find it, ordinary production exact owner/pair filters exclude it from both candidate branches and fusion, selected context and citations. Use controlled dispatch and actual live answer as applicable; remove adversarial point before normal final cleanup. Do not intentionally leave stale vectors as ordinary successful replacement outcome.
- Q15: controlled failure after confirmed old deletion with actual MongoDB/Qdrant checks, File Ask not ready, Project Ask excludes unavailable M or rejects no eligible scope; retry with new bytes once recovery-safe and assert no lost cleanup identity. No paid generation merely to prove structural not-ready rejection.
- Q16: real native HTTP/SSE with controlled barriers and actual canonical replacement; invalidate captured R1 at applicable recheck, no successful stale terminal completion, no provider retry/replay or substitution. New project scope that omitted M remains fixed. Already delivered output cannot be retracted.
- Select focused unchanged PLAN 01 and PLAN 02 regression cases for the shared ingestion/scope/transport paths; propose exact subset and budget in 8.1. Include meaningful direct PDF/TXT, cross-document and isolation/abstention regressions, plus deterministic inherited long/multi-passage/conflict/hybrid/injection coverage as applicable. Do not repurchase the whole previous 20-answer campaign without justification, and do not silently omit mandatory affected evidence.

Preserve actual dataset and all failed results. Diagnose extraction, state, scope, retrieval, context, generation or harness separately. Only narrow corrections within approved contracts; add deterministic regression and rerun affected actual tests on final source. No prompt/model/ranking change or expectation editing to achieve PASS. Escalate material changes or new budget before dispatch. Never repeat paid questions merely until a favorable answer appears.

### 8.5 Final Checks, Cleanup And Restoration

- Run final required deterministic aggregate/import/diff/hygiene checks on the final accepted code, including acceptance-only helper import safety. If no production behavior changed after a passing final run, explain why additional duplicate checks are unnecessary. Retain actual failures/corrections, exact command exits and source/runtime identity. A native Windows Node 26 result does not establish final Linux Node 24 packaged compatibility; A05 remains outstanding.
- Await all campaign-owned pending operations/teardown before cleanup. Delete only ledgered test point UUIDs/exact owner/file/revision scopes, including every old/new/retry revision and adversarial point, then confirm exact absence across ledgered files. Prefer normal file deletion where safe; direct cleanup must use approved exact ledger identities and not clear unresolved write uncertainty. Retain unresolved canonical ownership and report blocker rather than compensating unknown writes. Remove files then empty projects then sessions/users; remove only run-owned temporary artifacts where appropriate, retain sanitized ledger/logs needed for evidence.
- Compare unrelated canonical rows, actual Qdrant content, collection/index definitions, all four private configuration fingerprints where applicable, existing image/container/network/volume identities. Verify no unintended differences and no fixture identities remain. Do not mistake changes to index cardinality during fixtures for index-definition changes. No reset, prune, down -v, collection recreation or unrelated deletion.
- Stop only the native acceptance process(es) owned by this campaign; restore approved original service states using only approved existing container start/stop. If original state is all stopped, restore all stopped. Confirm compatibility before restarting any prior app image; stop/report if restoration unsafe. No app image build/recreation or packaged acceptance. Preserve historical ledger/evidence and final branch status, no Git mutations.
- Record actual provider dispatches, counts/tokens, reservations, observed usage, estimated cost and approved ceilings; invoices not claimed audited. Reconcile Section 10, complete independent A03 acceptance and PLAN crosswalk, STOP at Checkpoint 04.

## 9. Acceptance Criteria & Evidence Matrix

These are the exact PLAN A03 identifiers. Initially all evidence is NOT RUN. A local PASS establishes only deterministic scope; runtime/full PASS requires its applicable actual and controlled evidence. Each row must link to actual commands, test names, ledger/observations and remaining limitations. Use PASS / FAIL / BLOCKED / NOT RUN; preserve failed attempts and passing corrections.

| PLAN ID | Stage 01 — Required Local Evidence                                                                                                                     | Stage 02 — Required Remaining Evidence                                                                                                                   | Local   | Runtime | Full    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------- | ------- |
| A03.01  | R01/R02/R04; T01–T03: strict route/auth/model, same canonical ID/owner/project/name/description/createdAt, new revision/MIME/size                      | Actual native standalone/member HTTP, real canonical identity and metadata, strict negatives and vector identity                                         | NOT RUN | NOT RUN | NOT RUN |
| A03.02  | R03/R04; T04/T05: processing confirmed before exact R1 cleanup, positive all-file absence before rotation/new indexing, zero later dispatch on failure | Actual MongoDB/Qdrant ordered observations including residual/cleanup-failure controls                                                                   | NOT RUN | NOT RUN | NOT RUN |
| A03.03  | R04; T03/T05: shared parsing/embedding/index path, durable marker, complete batch acknowledgements, guarded confirmed activation                       | Actual PDF↔TXT replacement, approved embeddings, complete new points, ready R2 and trusted page evidence                                                 | NOT RUN | NOT RUN | NOT RUN |
| A03.04  | R06/R07; T09/T10: old/new pair scopes, unavailable exclusion, new MIME/page provenance, old-only fact contract                                         | Actual Q13/Q14 File/Project answers, old physical point positive control and exclusion before ranking/context/citations                                  | NOT RUN | NOT RUN | NOT RUN |
| A03.05  | R02–R05; T02/T04/T05/T08: invalid input unchanged, settled failure, deadline, ambiguous canonical/remote writes, ready activation rule                 | Native malformed/failed replacement and controlled ambiguity/faults at actual store/HTTP boundary; Q15; no unsafe dispatch or fake readiness             | NOT RUN | NOT RUN | NOT RUN |
| A03.06  | R05; T05/T06: exact R1/R2 interruption recovery, safe failed retry/deletion and marker protection                                                      | Actual restart/reconciliation/persistence and exact point cleanup; controlled unsafe-fault evidence, retry and deletion of ledgered fixtures             | NOT RUN | NOT RUN | NOT RUN |
| A03.07  | R02/R06; T07–T09: shared lock/admission, concurrent mutation and captured-scope invalidation, capacity invariance                                      | Native competing requests/barriers and actual canonical at-capacity fixture, Q16 terminal invalidation, sibling scope remains valid                      | NOT RUN | NOT RUN | NOT RUN |
| A03.08  | R07; T10: focused tests, full aggregate/import/format/diff and documentation, frozen dataset and runtime proposal                                      | Focused actual regressions, final checks, provider ledger, exact fixture cleanup, unrelated preservation, original-state restoration and reproducibility | NOT RUN | NOT RUN | NOT RUN |

| PLAN criterion                     | Required A03 evidence | Full initial |
| ---------------------------------- | --------------------- | ------------ |
| P05 — Destructive replacement      | A03.01–A03.03         | NOT RUN      |
| P06 — Stale exclusion and recovery | A03.04–A03.08         | NOT RUN      |

P01–P04 retain their committed verified evidence, subject to no unresolved affected regression. P07–P10 remain outstanding. PLAN 02 remains `NOT YET BUILT` because mandatory frontend/delivery implementation remains incomplete. Do not promote an amendment because its local stage passed or because only a subset of actual cases passed.

## 10. Documentation Reconciliation

| Document                                                                           | Required review / expected treatment                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS                                                                        | Current A03 authorization, delete-first policy and replacement maturity; preserve A01/A02 and PLAN 01 evidence, native-only gate and future A05 packaging                                                                   |
| Server AGENTS                                                                      | Actual PATCH replacement route, strict multipart/DTO/errors, shared admission/lock, controlled content-field writes, exact rotation/cleanup/recovery and unchanged CRUD/RAG                                                 |
| Client AGENTS                                                                      | Document new backend API and destructive failure/refetch/no-replay contract; client support remains deferred; no source/UI edits                                                                                            |
| RAG SKILL                                                                          | Exact delete-first lifecycle, managed revision pointer, shared processing helper, uncertainty/cleanup and existing paired-scope guarantees; replace obsolete staged/PUT future-intent wording                               |
| PLAN_02.md                                                                         | Reconcile superseded endpoint and intermediate container proposal if present, D06/D07 approved defaults and exact implementation; append Stage 01/02 results, P05/P06 and limitations; preserve initial tables/history      |
| A03 amendment                                                                      | Retain initial specification/acceptance baseline, append actual stage evidence, approved deviations and STOP declarations                                                                                                   |
| CONTEXT                                                                            | Dated branch/HEAD, implementation choices, write audit and state transitions, command/failure/correction chronology, local/runtime/full matrix, approval/targets/provider budget/semantic results, cleanup and preservation |
| MANUAL                                                                             | Repeatable actual API and local verification, frozen dataset and expected support, approved native startup/fixtures/fault/cleanup commands, real results and limitations; unrun checks clearly identified                   |
| A01/A02, PLAN 01, client source, Compose/Dockerfiles, manifests/locks, env, README | Review affected references; preserve as no-op with reason unless narrowly required and approved. README stays absent until A05 Stage 06.                                                                                    |

Record an edit-or-proved-no-op matrix for every relevant surface, including sections inspected, exact treatment and review status. No broad cosmetic rewrite or historical result deletion. Distinguish approved decisions from actual implementation and verification. Preserve prior known extraction limits, sandbox exception and snapshot consistency limits. Do not promote unrelated D13/D14/D16/D17 decisions. D15 is approval for a specific bounded campaign only, not continuing runtime permission.

## 11. Approval, STOP/GO & Completion Rules

- Stage 01 authorization ends after implementation, local checks, documentation and owner review report. No Docker (including read-only CLI), live stores, setup, Gemini or native app startup in Stage 01. Stage 02 preparation and actual runtime require separate applicable approval; present exact consolidated plan from 8.1 before side effects. Do not execute a historical coordinator under a previous budget.
- If Stage 01 implementation is complete and local mandatory criteria pass, report local `IMPLEMENTED & VERIFIED` and overall A03 `IMPLEMENTED, UNVERIFIED`. If incomplete/failed/blocked, report actual status and missing evidence. A03 full status becomes `IMPLEMENTED & VERIFIED` only after all eight required criteria pass, cleanup/preservation/restoration and documentation verified. No implicit partial-scope promotion.
- After Stage 02, STOP at Checkpoint 04 even if every criterion passes. Separate permission required for staging/commit/push/merge or A04 Stage 01. No client source changes, README, optional UI polish, A05 implementation or image builds in A03. PLAN 01 retains historical verification; PLAN 02 remains `NOT YET BUILT`. Report regression failures explicitly if found.

### Mandatory Stage 01 Declaration

```text
Amendment 03 Stage 01: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage status: IMPLEMENTED & VERIFIED — deterministic/local scope only (if passed)
Stage acceptance: <actual PASS / FAIL / BLOCKED / NOT RUN and evidence>
Amendments 01 and 02: <actual inherited status and any affected regression>
Amendment 03: IMPLEMENTED, UNVERIFIED (if implementation complete)
Stage 02: NOT RUN — native-runtime plan and separate approval required
P05/P06: full acceptance NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED (historical boundary)
PLAN 02: NOT YET BUILT
Optional UI refinement: DEFERRED
Docker operations: NONE
Live datastore/provider operations: NONE
Git mutations: NONE
Next authorized action: NONE — STOP for Stage 01 review
Awaiting explicit approval for the combined native-runtime target/budget/fault/cleanup plan.
```

### Mandatory Stage 02 Declaration

```text
Amendment 03 Stage 02: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage acceptance: <actual PASS / FAIL / BLOCKED / NOT RUN and evidence>
Amendment 03 full acceptance: <actual count out of eight>
Amendment 03: <actual status; IMPLEMENTED & VERIFIED only if all mandatory PASS>
Amendments 01 and 02: <actual inherited status and affected regressions>
P01–P06: <actual independent results>
P07–P10: NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED (historical boundary)
PLAN 02: NOT YET BUILT
Optional UI refinement: DEFERRED
Fixture cleanup: <actual result>
Unrelated preservation: <actual result>
Approved runtime restoration: <actual result>
Application image builds/recreation: NONE
Git mutations: NONE
Checkpoint 04: <reached or blocked, with reason>
Next authorized action: NONE — STOP
Awaiting owner review, separate commit authorization and explicit A04 Stage 01 approval.
```

Replace success language with actual results if blocked. Checkpoint declaration never grants permission for a successor or commit.

## 12. Required Explain-Back

At Stage 01 report actual implementation and verification, not a repetition of intended design. Organize around R01–R07 and A03.01–A03.08:

- Branch/HEAD/verified prerequisite, initial/final changed files and preserved unrelated work. Identify the actual route/controller/service, request/DTO/error contracts and model write audit; explain why PATCH metadata remains restricted and CORS unchanged.
- Show exact lifecycle predicates and sequencing: owner/parent, file lock, processing R1 confirmation, exact R1 deletion, all-file absence check, guarded R2 rotation, shared ingestion and activation. Explain why old revision deletion cannot target R2 and why a count is not evidence of settled uncertain upsert.
- Explain the shared helper boundary and preservation of standalone create/project reservation acknowledgement semantics. Describe marker ownership, failure compensation, old/new crash identity, failed retry, permanent deletion, ambiguity/fencing limits and the no-rollback trade-off. State any unresolved counterexample requiring owner decision.
- Explain File/Project Ask scope and page provenance, in-flight invalidation, sibling eligibility, unchanged project capacity, existing upload lease and disconnect/deadline behavior. State the bounded snapshot limitations; no claims of atomic distributed read/write or retrospective erasure.
- Actual local commands/results/counts, tests and negative dispatch assertions, failures/corrections, dataset version and extraction proof, local/runtime/full matrix and crosswalk, documentation edit/no-op ledger. State remaining runtime requirements, proposed targets/budget/fault/cleanup approval and final STOP.

At Stage 02 additionally report actual approved target/service/process identities and native startup; exact canonical and Qdrant transitions and observed dispatch order; Q13–Q16 per-case outcomes and selected unchanged regressions; real vs controlled evidence; provider reservations/observed usage and approved ceilings; restart/recovery/concurrency/capacity evidence; every fixture revision and cleanup count; unrelated preservation, restored original service state and unchanged app images/containers; actual final checks and all eight full acceptance rows. Report any missing evidence or unresolved risk plainly. Conclude with the mandatory Checkpoint 04 declaration and STOP.

## Stage 01 Actual Evidence — 2026-12-13

- Implementation completed on `plan-02`, HEAD `8c427d4adae5a92c3191584cff0cab0a9e9b372c`, with no Git mutation. Initial untracked amendment preserved; initial specification/matrix above remains the historical baseline.
- Shared processing helper, strict PATCH route, controlled model mutability, exact cleanup/all-file absence and guarded timestamp-fenced rotation are implemented. No RAG policy, DTO, auth, project reservation/capacity, client source, dependency or packaging changes.
- Final aggregate PASS: server 648 tests/31 files; client 180 tests/nine files; types/builds/format, compiled import 347 PASS. Source smoke encountered the known Windows sandbox ENOMEM, then identical guarded retry PASS. Native runtime/provider acceptance remains NOT RUN.
- Independent local A03.01–A03.08: 8/8 PASS, detailed commands/test groups/write audit/limitations in [CONTEXT](../CONTEXT.md#a03-stage-01--2026-12-13). All eight runtime/full rows remain NOT RUN; initial matrix is not overwritten.
- Frozen `plan02-replacement-v1` Q13–Q16 and exact byte hashes/parser qualification are recorded in [MANUAL](../MANUAL.md#a03-stage-01-local-reproduction). The fresh [native campaign proposal](../MANUAL.md#a03-proposed-stage-02-native-campaign--not-run) requires separate exact target/provider/budget/fault/cleanup approval.
- No approved-contract deviation or unresolved local safety counterexample identified. Real-store fencing/acknowledgements/restart/physical stale-point exclusion/paid semantics and cleanup/restoration remain required Stage 02 evidence. Local mocks are not proof of those boundaries.

```text
Amendment 03 Stage 01: FINISHED
Stage status: IMPLEMENTED & VERIFIED — deterministic/local scope only
Stage acceptance: 8/8 local PASS; runtime/full NOT RUN
Amendments 01 and 02: independently IMPLEMENTED & VERIFIED; deterministic regressions PASS
Amendment 03: IMPLEMENTED, UNVERIFIED
Stage 02: NOT RUN — separate native-runtime approval required
P05/P06: full acceptance NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED (historical boundary)
PLAN 02: NOT YET BUILT
Optional UI refinement: DEFERRED
Docker operations: NONE
Live datastore/provider operations: NONE
Git mutations: NONE
Next authorized action: NONE — STOP for Stage 01 review
```

## Stage 02 Actual Evidence — 2026-12-13

- Owner separately approved the consolidated native-runtime plan after Stage 01 review, including fresh Paid Standard attestation, exact existing stores, bounded faults/budget/cleanup and all-stopped restoration. Stage 02 FINISHED; all eight full A03 criteria PASS independently. Initial NOT RUN matrix/Stage 01 stop declarations remain historical.
- Actual current compiled native Express, MongoDB 8.0.34/Qdrant 1.20.2, auth/Origin/multipart/SSE, TXT↔PDF replacement, same canonical identity/metadata/member, exact delete/all-file zero/rotation/provider/index/activation order PASS. Controlled driver faults, six delayed-write timestamp fences, partial batch/deadline/disconnect/late-ready, three interruptions, native101/100/quarantine bootstrap, capacity20/shared locks/admission and five Q16 rechecks PASS.
- Q13 seven questions, Q14 physical R1 positive control/current answer, Q15 failed-member exclusion/sibling answer/safe retry and seven unchanged File/Project regressions PASS: sixteen paid questions, fourteen grounded answers/two correct abstentions. Necessary supports, source-entailment, trusted pages/revisions, selected context, native SSE, latency and usage independently reviewed. No paid answer repeated; the retained S2 ordering-observer correction resumed only thirteen previously unrun questions under original caps.
- Provider actual93 HTTP requests / fifteen document chunks; reserved317592 input and131072 output/thinking tokens, USD 1.459428 conservative reservation against USD 5. All generation usage records standard tier. Token estimates are not an audited invoice; observed embedding billing usage was absent and exact preceding counts are identified separately.
- Ledgered300 files/357 revisions/119 point UUIDs/11 projects/19 sessions/17 users all absent; exact file/revision vector counts0. Unrelated canonical/vector/index/private configuration and full approved infrastructure preservation PASS; all94 native starts have exits; all four existing containers restored stopped. No app image build/pull/recreation, client source, README, successor or Git mutation.
- Stage 02 made no production code/architecture/provider/prompt/ranking/corpus change. Initial harness failures, the build-overlap mistake and summary bookkeeping correction remain in [CONTEXT](../CONTEXT.md#a03-stage-02--2026-12-13). Full independent eight-row matrix, exact execution/usage/cleanup evidence and [MANUAL](../MANUAL.md#a03-stage-02-native-reproduction-and-checkpoint-04) govern reproduction. Final local aggregate648 server/180 client tests PASS;347 compiled/source imports and final helper/doc hygiene gates recorded there.

```text
Amendment 03 Stage 02: FINISHED
Stage acceptance: PASS — native current server / real stores / approved provider / controlled faults
Amendment 03 full acceptance: 8/8 PASS
Amendment 03: IMPLEMENTED & VERIFIED
Amendments 01 and 02: independently IMPLEMENTED & VERIFIED; affected regressions PASS
P01–P06: PASS independently
P07–P10: NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED (historical boundary)
PLAN 02: NOT YET BUILT
Optional UI refinement: DEFERRED
Fixture cleanup: COMPLETE
Unrelated preservation: PASS
Approved runtime restoration: PASS — all four existing containers stopped
Application image builds/recreation: NONE
Git mutations: NONE
Checkpoint 04: REACHED
Next authorized action: NONE — STOP
Awaiting owner review, separate commit authorization and explicit A04 Stage 01 approval.
```

### A04 Successor Clarification — 2026-12-13

- Owner-approved [A04 — Frontend Integration & MVP Completion](04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md) supersedes this amendment's earlier future foundation-only/A05 frontend timing.
- A04 Stage01 delivers complete functional MVP plus deterministic checks; separately approved A04 Stage02 owns native functional acceptance/P07/Checkpoint05. A05 owns planned application-wide polish, comprehensive final packaged acceptance/startup/submission and README last.
- Original requirements, stage authorizations, closed campaigns, failures and verification results above remain historical evidence; this clarification grants no runtime/Git/A05 permission.

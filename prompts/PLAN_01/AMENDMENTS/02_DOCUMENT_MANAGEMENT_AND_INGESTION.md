# PLAN 01 — AMENDMENT 02: Document Management & Ingestion

## 1. Amendment Control

| Field            | Contract                                                                      |
| ---------------- | ----------------------------------------------------------------------------- |
| Project          | Scope                                                                         |
| PLAN / AMENDMENT | PLAN_01 / 02                                                                  |
| Work Type        | SERVER-ONLY (RAG and persistence; documentation across affected scopes)       |
| Expected Branch  | `plan-01`                                                                     |
| Entry Status     | `NOT YET BUILT`                                                               |
| Current Status   | `IMPLEMENTED & VERIFIED`; approved native server Stage 02 acceptance passed   |
| Execution Mode   | Original Stage 01 task; separately approved Stage 02 disposition below        |
| Prerequisite     | A01 `IMPLEMENTED & VERIFIED` within approved server-only scope                |
| Stage 01 Exit    | `IMPLEMENTED, UNVERIFIED`; STOP for review                                    |
| Stage 02         | Approved combined run completed; independent A02 ledger PASS in CONTEXT       |
| Successor        | A03 — Shared RAG Pipeline & File Ask; independent acceptance remains required |

- **Approved Changes:** `pdf-parse` / native TXT / standalone library splitting (Kreuzberg superseded), pinned `Xenova/gpt-4o` tokenizer, index-only persistence, five file APIs, no original-file storage/view/download, combined A02/A03 Stage 02.
- **Authority:** [PLAN](../PLAN_01.md), [CONTEXT](../CONTEXT.md), [MANUAL](../MANUAL.md), [Root AGENTS](../../../AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [Client AGENTS](../../../client/AGENTS.md), [RAG Skill](../../../.agents/skills/rag/SKILL.md).
- **Historical Technical References:** Atlas extraction/chunking informed earlier library boundaries. Current server Section 5 owns cosmetic conventions; do not consult external repositories for style.
- This document defines a task, not execution evidence or authority for live operations.

## 2. Required Reading & Preflight

1. Read this Amendment completely.
2. Read PLAN, latest CONTEXT/MANUAL closure, and A01 acceptance/approved exceptions. Preserve actual recorded results.
3. Read root/server AGENTS and the RAG skill; review client AGENTS for superseded download/preview contracts only. Follow current server Section 5 conventions.
4. Inspect targeted code, scripts, tests, configuration and callers. Confirm actual signatures before adapting.
5. Inspect branch, HEAD, staged/unstaged/untracked files and affected diff. STOP on material branch mismatch or unsafe overlap. Do not switch branches or discard work.

| Existing Surface                                                                         | Inspection / Reuse                                                                           |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `server/src/app.ts`, `server.ts`                                                         | Direct app export, route mount, CORS, startup/shutdown separation                            |
| `config/init.config.ts`, `mongo.config.ts`, `qdrant.config.ts`                           | Existing store clients, bounded readiness, model-declared index checks                       |
| `scripts/setupDatabase.ts`                                                               | Explicit collection/index setup, no destructive synchronization                              |
| `middlewares/authorize.middleware.ts`, `origin.middleware.ts`, `rateLimit.middleware.ts` | Existing persisted-session authorization, approved origin policy and independent rate limits |
| `middlewares/validator.middleware.ts`, `types/auth.ts`                                   | `validator`, `validatedInput`, `authenticatedIdentity`; `res.locals.auth.uid` and `sid`      |
| `constants/environment.ts`, `validators/constants/env.validator.ts`                      | Existing grouped Zod configuration, dotenv and static safe errors                            |
| `errors/ApiError.ts`, `onError.middleware.ts`                                            | Central status/code mapping and sanitization                                                 |
| `package.json`, TypeScript/Vitest configuration, import smoke, test setup                | Existing npm, NodeNext, aliases/tsc-alias, nodemon, deterministic test strategy              |

- Recorded A01 closure: 132 server tests, real replica-set transactions/indexes, native auth/session/refresh/logout and cleanup; client runtime excluded by user. These are historical results, not a fresh pass.
- Recorded environment: Node 26.9.0 under user-approved exception; Node 24 LTS baseline; Qdrant v1.20.2 and SDK 1.20.x, Atlas Local 8.0. Inspect actual installed/runtime versions; do not change infrastructure to match history.
- Inspect `.env.example` and test synthetic configuration, not private secret values. Preserve existing `.env` files; do not rerun secret generation or overwrite them.
- Confirm source and tests match the actual checkout; remote source is reference evidence only.
- Reconcile the explicit supersessions in Section 5 before implementing affected contracts. Do not treat stale AGENTS/PLAN/skill text as authority to restore original storage or pdf-parse.

## 3. Objective & Observable End State

- Implement authenticated, bounded PDF/TXT ingestion and owner-scoped document management using MongoDB metadata and Qdrant chunks only.
- Accept one multipart upload; extract and chunk in memory; obtain document embeddings; acknowledge all indexed points before conditionally marking the file ready.
- Persist no original PDF/TXT bytes or document cache. Expose metadata only; no download or original viewer.
- Provide five authenticated file endpoints and safe lifecycle/error behaviour. Preserve A01 authentication and health boundaries.
- Supply real local parser/tokenizer and deterministic application tests; mock external stores and Gemini during Stage 01.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    U["Authenticated Multipart Upload"] --> M["Bounded Memory Buffer"]
    M --> F["File Service"]
    F --> DB[("MongoDB — Canonical Metadata")]
    F --> P["pdf-parse / Native TXT / Library Splitting"]
    P --> T["Validated Text / Tables / Page Provenance"]
    T --> E["Gemini Document Embeddings"]
    E --> V["Qdrant Acknowledged Upserts"]
    T --> V
    V --> Q[("Qdrant — Derived Text + Vectors")]
    V --> R["Guarded Ready Activation"]
    R --> DB
    R --> L["Release Request Memory"]
    class U client;
    class M,F,P,T,E,V,R,L service;
    class DB,Q storage;
    classDef client fill:#2b3046,stroke:#89b4fa,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,color:#cdd6f4;
```

## 4. Authorized Scope & Explicit Exclusions

| In Scope                                                                        | Out Of Scope                                                                                  |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Qualify approved libraries and tokenizer; install needed server dependencies    | Substitute parser/tokenizer/model without approval; add generic RAG frameworks                |
| File model, indexes, DTOs, config, explicit setup and readiness                 | Project model/membership operations, revision replacement                                     |
| Authenticated multipart, validation, limits, concurrency                        | Persist original bytes, parser output files, OCR, additional document formats                 |
| Extraction, chunking, document embeddings, vector upsert/delete                 | Query embeddings, vector similarity retrieval, Ask, generation, SSE, citations implementation |
| Synchronous ingestion, guarded activation, compensation, restart reconciliation | Workers/queues, Redis, distributed locking or new services                                    |
| Five file APIs, error handling, tests                                           | Client source, file UI, app Dockerfiles, Compose production extension                         |
| Targeted documentation reconciliation, safe example configuration               | Git mutations, Docker startup, live DB/vector writes, live provider requests                  |

- Dependency install and public tokenizer-artifact acquisition for local qualification are permitted once Stage 01 is authorized. Do not transmit fixture contents to any service; no paid calls. No global package installs or blanket install-script approval.
- Do not implement a download endpoint, storage service, private document directory, storage volume, original-view or document reconstruction endpoint. Do not add a separate persistent text store in MongoDB.
- Do not implement A03 during A02. A03 may later reuse the document embedding adapter configuration and vector contracts.

## 5. Inherited Contracts, Decisions & Invariants

### Decision Ledger

| Decision           | State             | Selection                                                                                            |
| ------------------ | ----------------- | ---------------------------------------------------------------------------------------------------- |
| Backend / Runtime  | LOCKED            | Express 5, TypeScript, npm, Node 24 baseline; approved local Node 26 exception                       |
| Canonical State    | LOCKED            | MongoDB Atlas Local / Mongoose, ObjectId identifiers and server ownership                            |
| Vector State       | LOCKED            | Qdrant dense cosine, 768 dimensions, UUID point identities                                           |
| Formats            | LOCKED            | PDF and strict UTF-8 TXT; no OCR                                                                     |
| Extraction         | LOCKED            | `pdf-parse@2.4.5`; strict native UTF-8 TXT                                                           |
| Chunker            | LOCKED            | `@langchain/textsplitters@1.0.2`, `RecursiveCharacterTextSplitter`, pinned-tokenizer length function |
| Tokenizer          | LOCKED            | `Xenova/gpt-4o` (`o200k_base`); pin resolved artifact revision/checksum                              |
| Chunk Targets      | LOCKED            | 512 local tokens, 64 overlap target; preserve provenance and tables                                  |
| Embedding          | LOCKED            | `gemini-embedding-001`, `RETRIEVAL_DOCUMENT`, 768 output dimensions                                  |
| Original Upload    | LOCKED            | Memory-only request bytes; no persisted originals                                                    |
| Collection Setup   | Approved Baseline | Explicit setup, non-destructive compatibility check at startup                                       |
| Model Identity     | Approved Baseline | Qdrant collection metadata; verify installed API support                                             |
| Operational Limits | PROVISIONAL       | Section 6 baseline, approved for initial qualification, not measured capacity                        |
| Fallback Parser    | PROVISIONAL       | LiteParse + Chonkie, only after failure evidence and explicit approval                               |
| Generation Model   | OPEN              | Resolve in A03; do not add generation config or code now                                             |
| Stage Strategy     | LOCKED            | A02 S1 → review → A03 S1 → review → separately approved combined S2                                  |

### Explicit Supersessions

| Earlier Contract                                                | Replacement                                                                                               |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Kreuzberg extraction/chunking and native-binding adapter        | `pdf-parse@2.4.5`, native UTF-8 TXT and standalone `@langchain/textsplitters@1.0.2`; no custom algorithms |
| Private filesystem original bytes, `storageKey`, `STORAGE_PATH` | No original persistence; remove from prospective schema/config/architecture                               |
| Download/preview API/UI, byte-comparison acceptance             | Metadata only; no original retrieval; verify no persisted original artifacts                              |
| Deletion of vectors and filesystem bytes                        | Remove all owned file revisions in Qdrant before deleting canonical record                                |
| Storage readiness and A04 document volume                       | MongoDB/Qdrant readiness only; no persistent document volume                                              |
| A03 requires A02 fully verified before coding                   | Explicit exception: reviewed successful A02 S1 allows A03 S1 only; both still need S2                     |

- Preserve all A02.01–A02.09 identifiers; reconcile changed semantics rather than silently waiving tests. Update dependent A03/A04 and future replacement wording where relevant. Preserve historical A01 evidence.
- MongoDB is the sole authority for owner, project membership, status and active revision. Qdrant is never a permission or canonical-state store.
- Canonical IDs are lowercase 24-character hex ObjectId strings at API/vector boundaries; Mongoose uses `Types.ObjectId` internally. Qdrant point IDs alone are UUIDs.
- Never use client/model-supplied identity, scope, raw query/update objects, paths, vector IDs or provider settings.
- Extracted text remains sensitive and untrusted. Index-only does not mean zero retention: Qdrant contains document text, and Gemini processes embeddings. Document privacy/billing and deletion limitations; no private documents to provider before approval.
- Never hold a MongoDB transaction across extraction, provider calls or Qdrant operations. Do not claim distributed or cross-store atomicity.

## 6. Implementation Requirements

### R01 — Dependency & Parser Qualification

| Dependency / Artifact                | Role                                                                     |
| ------------------------------------ | ------------------------------------------------------------------------ |
| `pdf-parse@2.4.5`                    | In-memory PDF text, physical page metadata and encryption/page preflight |
| `@langchain/textsplitters@1.0.2`     | Recursive library splitting with a pinned-tokenizer length function      |
| `Xenova/gpt-4o`                      | Pinned local tokenizer artifact through `@huggingface/tokenizers@0.2.0`  |
| `multer`, `@types/multer`            | Route-scoped multipart processing and types                              |
| `@google/genai`                      | Official document embedding SDK                                          |
| Existing Mongoose / Zod / Qdrant SDK | Reuse; avoid unrelated upgrades                                          |

- Consult current [pdf-parse source](https://github.com/mehmet-kozan/pdf-parse/tree/v2.4.5), [standalone splitter reference](https://reference.langchain.com/javascript/langchain-textsplitters/RecursiveCharacterTextSplitter), [tokenizer artifact](https://huggingface.co/Xenova/gpt-4o), [Gemini embeddings](https://ai.google.dev/gemini-api/docs/embeddings), [Qdrant API](https://api.qdrant.tech/) and installed type declarations.
- Verify supported versions, security advisories, licenses, native binaries, Windows/Node 26 load and declared Linux/Node 24 support. Record exact lockfile versions and any unresolved deployment compatibility. Do not claim Linux execution without actual evidence.
- Pin/reproduce tokenizer artifact and its revision or verified checksum. Separate public tokenizer cache from document caches; document offline reuse and explicit setup. Do not add OpenAI API/model dependencies or send text to Hugging Face.
- Verify actual API options, units and cancellation. Test real extraction and built-in splitting on synthetic simple, multi-column, table, long, Unicode TXT, malformed/encrypted and scanned/textless inputs. Include table splitting and mixed text/table source order. Check missing content, physical pages, source associations and final local token size including context prefixes.
- Verify no persisted original bytes or extracted-document artifacts, including parser caches, temp outputs, diagnostics and fixture directory contents. Disable extraction caches and optional image/OCR outputs. Keep only intentional synthetic test fixtures and public tokenizer artifacts.
- If qualification passes, proceed without an additional approval gate. If a material native compatibility, page/table fidelity, tokenization or privacy requirement fails, report exact evidence and stop affected work; continue safe independent work. Do not silently install another parser, use a hosted extraction service, switch tokenizer or write a bespoke layout engine.

### R02 — Canonical File Model, Configuration & Setup

| Internal Field           | Type            | Required Contract                                   |
| ------------------------ | --------------- | --------------------------------------------------- |
| `_id`                    | ObjectId        | Default Mongoose identity, immutable                |
| `user`                   | ObjectId        | Required owner, ref existing user model             |
| `project`                | ObjectId / null | Explicit null in PLAN 01; cannot be client-assigned |
| `name`                   | String          | Trimmed, 1–255 characters                           |
| `description`            | String          | Default empty, maximum 1000 characters              |
| `status`                 | Enum            | `processing`, `ready`, `failed`, `deleting`         |
| `revisionId`             | ObjectId        | Server-generated immutable content revision in A02  |
| `mimeType`               | Enum            | `application/pdf` or `text/plain`                   |
| `sizeBytes`              | Integer         | Positive; original upload byte count                |
| `createdAt`, `updatedAt` | Date            | Mongoose timestamps                                 |

- Implement `models/file.model.ts` with established interface → schema → indexes/hooks → model → default export style. No `storageKey`, original bytes, embedded full document, owner arrays or project collection.
- Enforce explicit null project at creation and update boundaries; do not rely on `required: true` for a nullable field. Reject invalid status/MIME/size, and use allowlisted updates with `runValidators: true` where applicable.
- Required listing index: `{ user: 1, project: 1, createdAt: -1, _id: -1 }`. Preserve existing `_id` and user/session indexes; no redundant index registry.
- Extend `scripts/setupDatabase.ts` and `config/init.config.ts` using existing model-owned declarations and read-only index verification. Write setup code only; do not execute against a store in Stage 01.

```ts
// Illustrative schema index; keep the current model/export conventions.
fileSchema.index({
  user: 1,
  project: 1,
  createdAt: -1,
  _id: -1,
});
```

| Setting                                   | Initial Value / Policy                                   |
| ----------------------------------------- | -------------------------------------------------------- |
| `MAX_FILE_SIZE_MB`                        | 20 MiB, 20 × 1024 × 1024 bytes                           |
| `MAX_PDF_PAGES`                           | 300                                                      |
| `MAX_DOCUMENT_CHUNKS`                     | 1000                                                     |
| `CHUNK_SIZE`, `CHUNK_OVERLAP`             | 512, 64 local tokens                                     |
| `QDRANT_COLLECTION`                       | `document_chunks`                                        |
| `EMBEDDING_MODEL`, `EMBEDDING_DIMENSIONS` | `gemini-embedding-001`, 768                              |
| `GEMINI_API_KEY`                          | Private, server-only; synthetic configuration in tests   |
| `MAX_CONCURRENT_INGESTIONS`               | 1 per authenticated user                                 |
| Global Ingestion Slots                    | 2 (initial proposed process-wide bound)                  |
| Document Embedding Batch                  | 16 chunks                                                |
| Qdrant Upsert Batch                       | 64 points                                                |
| `AI_TIMEOUT_MS`                           | 30000 per embedding attempt                              |
| `INGESTION_TIMEOUT_MS`                    | 300000 overall admission/processing budget               |
| Transient Embedding Retries               | At most 2 additional attempts, within remaining deadline |

- Extend existing grouped environment schemas/mapping and static allowlisted validation messages; no redesign of A01 env groups, secrets, origin policy or key encodings. Use established PLAN variable names; document additional used limits/constants and units. Do not add unused knobs. Validate bounds, positive integer settings and overlap smaller than chunk size. Preserve model/dimension/tokenizer choices; invalid configuration fails safely.
- Update examples, environment setup logic and synthetic test fixtures only as required. Existing private files must not be rewritten; document how the owner supplies the new provider key/settings before live startup. No generation setting, storage path or private-data logging.
- Operational values above are selected starting defaults; verify actual library/provider bounds, and report material adjustments rather than silently changing them. Add an independent upload admission/rate guard; reuse existing limiter conventions without consuming auth budgets. Select/document a modest rate limit during local implementation as a reversible operational default; do not relax existing security limits.

### R03 — Upload, Authorization & Resource Protection

- Mount a dedicated default-exported `file.routes.ts` at `/api/files` before not-found/error middleware. Reuse `authorize`, `authenticatedIdentity`, `validator`, `validatedInput` and safe error classes. Add `PATCH`/`DELETE` to existing CORS method list. Keep global 16 KiB JSON limit for existing auth and JSON metadata operations.
- For mutations reuse current origin middleware/policy, including approved development/test wildcard/native-client handling; production exact-origin policy unchanged. Authorization and cheap validation/limits precede multipart buffering/provider calls.
- Use route-scoped `multer.memoryStorage()` with exactly one `file`, at most two optional text fields (`name`, `description`), strict part/field/count/size limits and finite request/admission deadline. No global Multer, disk storage or unbounded queue.
- Acquire one per-user and one global slot **before buffering**; reject excess immediately with safe 429. Count uploads still buffering, parsing or waiting for external completion. Release once on every success/failure/abort only when outstanding relevant work is settled or safely quarantined; no premature slot release on a timeout wrapper. Test competing uploads, malformed multipart, premature close and limiter recovery.
- Validate metadata using strict Zod; reject duplicate/unknown fields, arrays, files under wrong field name, userId/projectId/revision/status injection. Reject unexpected queries on mutation/detail endpoints. Validate ObjectIds before Mongoose casting and normalize valid hex to lowercase.
- Use sanitized original basename as default display name; treat names as metadata, never as paths. Reject missing/empty/invalid names, oversized metadata and invalid file sizes. Validate extension, MIME and actual bytes/structure (PDF magic + parser success; TXT strict UTF-8, no invalid bytes or binary masquerading as text). Do not trust MIME alone or silently accept another format.
- Preserve exact UTF-8 content apart from documented normalization; reject wholly empty/non-meaningful, encrypted, malformed or wholly textless PDFs. Bound PDF pages, extracted content and chunk count; inspect available preflight metadata before expensive work where supported. No silent content truncation to satisfy limits.
- Use supported parser cancellation/deadline/resource controls; do not claim a Promise.race timeout kills a native task. Bound outstanding work and retained memory, discard late parser/provider results and stop new ingestion work after observed expiry; settle dispatched writes and apply the confirmed-activation completion rule in R06. If the parser cannot satisfy material resource/privacy guarantees, expose blocker and obtain approval for a different execution boundary. No detached job or speculative worker infrastructure.

### R04 — Library-Owned Extraction, Chunking & Provenance

- Preserve the existing extraction signature and chunk DTO. Use strict native UTF-8 TXT decoding and public pdf-parse APIs with in-memory byte input; no original/output persistence or document caches.
- Reject encrypted PDFs, including permission encryption, and more than 300 physical pages before extracting page text. Process pages independently using library page numbers; TXT pages are both null. Await parser cleanup on success/failure/cancellation.
- Use RecursiveCharacterTextSplitter with configured 512-token size/64-token overlap targets and the existing checksum-verified tokenizer length function. Validate final sizes; reject overflow rather than truncating. Assign contiguous deterministic chunkIndex values.
- Retain library text as contentType text; preserve the existing text/table type union and all downstream interfaces. No structured table detection, getTable integration, reconstructed headers, custom splitting or numerical repair.
- Approved quality exception: imperfect numerical table extraction, non-repeated headers and variable overlap. The standalone experiment retained 19/20 sampled facts; a visible negative sign became U+0003. Preserve/report that defect without inventing a replacement value. This small sample is not general accuracy evidence.
- Preserve 20 MiB upload and extracted-text bounds, 300 pages and 1000 chunks. Reject empty, malformed, encrypted, unsupported and oversized inputs safely. Preserve cooperative operation checks, awaited work and server ownership after complete multipart receipt.
- Local o200k_base counts are independent of Gemini counts. Keep the existing provider counting/truncation safeguards and all unrelated acceptance criteria unchanged.

### R05 — Embedding & Vector Persistence

- Implement functional `embedding.service.ts` and `vector.service.ts` aggregators/operations, using current conventions. Use native `@google/genai` for ordered document embeddings, not query/generation yet. Keep provider setup side-effect-free on app import, and use only synthetic keys/no network in local tests.
- `embedDocuments(texts)` accepts non-empty bounded ordered chunks, passes `RETRIEVAL_DOCUMENT`, requests 768 dimensions and validates exactly one finite, nonzero 768-dimensional vector per input in matching order. Use documented batch API shape and supported timeouts/cancellation; inspect SDK instead of guessing signatures. No padding, truncation or mismatched spaces. Retry only classified transient errors with bounded backoff and deadline. Do not log raw provider responses, keys, text or vectors.

```ts
// Illustrative SDK call; verify installed types and model support.
const response = await ai.models.embedContent({
  model: "gemini-embedding-001",
  contents: texts,
  config: {
    taskType: "RETRIEVAL_DOCUMENT",
    outputDimensionality: 768,
  },
});
```

| Vector Configuration | Required Value                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------- |
| Collection           | `document_chunks` (isolated override allowed for future approved acceptance)                |
| Dense Vector         | 768 dimensions, Cosine                                                                      |
| Point ID             | Independent UUID (`randomUUID()`), stable across retries of same batch                      |
| Keyword Indexes      | `user_id`, `file_id`, `revision_id`                                                         |
| Collection Metadata  | Expected embedding model identity and dimension; document exact metadata keys/compatibility |

| Payload Field            | Type / Meaning                              |
| ------------------------ | ------------------------------------------- |
| `user_id`                | Canonical owner ObjectId hex                |
| `file_id`                | Canonical file ObjectId hex                 |
| `revision_id`            | Canonical revision ObjectId hex             |
| `chunk_index`            | Zero-based integer                          |
| `page_start`, `page_end` | Inclusive physical pages, both null for TXT |
| `content_type`           | `text` or `table`                           |
| `text`                   | Faithful non-empty extracted chunk evidence |

- Reuse `config/qdrant.config.ts` client (recorded bounded 5-second request config); do not replace SDK or silently alter health bounds. Verify API support for metadata, keyword payload indexes, upsert/delete completion status and bounded writes. Use explicit separate vector setup script/command (suggest `vector:setup`) consistent with existing `db:setup`; code only in S1.
- Create only missing collection/indexes in explicitly approved setup. Set model identity when creating a new collection; reject incompatible or unverifiable existing vector configuration/model identity (including missing metadata on existing ambiguous data). Never backfill identity on an unknown populated collection, change dimensions or recreate/drop an existing collection. Startup verifies configuration/indexes/model identity without implicit schema/index creation; no embedding call for health/startup. Health retains MongoDB/Qdrant-only response shape and safe 503; extend bounded readiness to detect incompatible/unavailable required collection. No storage readiness.
- Build payload from trusted owner/file/revision + validated chunk; never include `projectId`, authoritative filename, credentials or raw original bytes. Qdrant IDs are not Mongo IDs. Generate point IDs once per revision/chunk in an ingestion attempt; retry with same points. Upsert bounded batches with `wait: true` and require completed acknowledgements; never activate on mere acceptance/queued/unknown results. Do not add similarity query/search now.
- Deletion operations use exact owner AND file AND revision for failed-ingestion cleanup, owner AND file (all revisions) for file deletion. Require acknowledged completion and appropriate absence confirmation; missing artifacts are idempotent. Test exact filter shape including unknown/foreign records. No unfiltered deletes.

```ts
// Illustrative filter; all values are server-derived canonical strings.
const filter = {
  must: [
    { key: "user_id", match: { value: userId } },
    { key: "file_id", match: { value: fileId } },
  ],
};
// Failed-ingestion cleanup additionally matches revision_id.
// Use the installed SDK's validated filter/delete request types and wait: true.
```

### R06 — Ingestion, Compensation & Reconciliation

- Implement `file.service.ts`, `ingestion.service.ts` and individual operations using existing Lightning-derived functional patterns; keep HTTP concerns in controllers and middleware. No unnecessary classes/repository frameworks or abstraction for future formats.
- Validate upload before durable work where feasible. Allocate file/revision ObjectIds, persist owned `processing` metadata with project null, extract/chunk, embed in bounded batches, upsert validated points. Complete synchronous request only after all writes acknowledged and guarded canonical activation succeeds. Return 201 ready DTO only after successful activation.
- Guard transitions using owner, file, expected revision and expected status; verify acknowledgement and exact match. Do not overwrite arbitrary state. Illustrative predicate:

```ts
const result = await File.updateOne(
  {
    _id: fileId,
    user: userId,
    project: null,
    revisionId,
    status: "processing",
  },
  {
    $set: { status: "ready" },
  },
  { runValidators: true },
);

// Only acknowledged, matched and modified exactly once is successful.
```

| State        | List / Inspect | Patch         | Delete        | Future Ask     |
| ------------ | -------------- | ------------- | ------------- | -------------- |
| `processing` | Yes            | 409 FILE_BUSY | 409 FILE_BUSY | Unavailable    |
| `ready`      | Yes            | Allowed       | Mark deleting | Eligible (A03) |
| `failed`     | Yes            | Reject        | Mark deleting | Unavailable    |
| `deleting`   | Yes            | Reject        | Retry cleanup | Unavailable    |

- Serialize conflicting per-file operations in this single process and keep atomic canonical guards. On a parser/embedding/indexing/activation error, keep the revision unavailable, mark failed where canonical state permits and compensate exact attempted owner/file/revision points. Preserve failed metadata; if cleanup fails, retain unavailable metadata and allow deletion retry. If activation response is ambiguous, resolve actual canonical status before deleting points; never compensate a committed ready revision as though activation certainly failed. If unresolved, fail closed/report recoverable uncertainty; do not claim success.
- Timeouts/abort: stop scheduling new work; discard late provider/parser output; do not release write ownership until pending writes settle or can be safely fenced. Check deadline immediately before activation dispatch; await dispatched activation and canonical confirmation, accepting an exact confirmed ready revision without recovery uncertainty even if the deadline expires meanwhile. This approved completion rule supersedes strict no-completion-after-deadline semantics. A timed-out Qdrant request may have applied remotely. Use ordered acknowledged cleanup after in-flight writes, recheck actual state/absence, retain an unavailable recovery record when completion is uncertain. Never return 204 while uncertain writes can reappear. No pretend rollback or distributed guarantees.
- Delete: resolve owner/file, reject processing, conditionally enter `deleting` (or retry existing deleting). Delete all owned file revision points, confirm completion/absence, then conditionally remove same canonical deleting record. A failed/ambiguous vector or canonical removal returns safe retryable error, preserves recovery authority where record exists. Never delete other owner's points or use a raw client filter. Foreign and missing ID responses identical.
- Startup: after stores/index/collection compatibility and before listen, reconcile interrupted `processing` records to `failed`, clean exact revision points, and handle retained recovery state safely. Cannot resume parsing without original bytes. Retain failed/deleting records on incomplete cleanup for explicit retry; no global cleanup or destructive synchronization. Ready records stay untouched. Ensure bounded reconciliation and fail startup safely if required readiness/recovery checks cannot be established. Explain single-process limitation and crash/uncertain write handling.
- Release upload/result buffers/references on every path; do not claim cryptographic memory erasure. No original bytes on disk, MongoDB or Qdrant. Record only safe counts/IDs/timings and sanitized reason codes.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    A["Create Processing"] --> B["Extract / Chunk / Embed / Upsert"]
    B --> C{"Complete Acknowledgement?"}
    C -->|Yes| D["Guarded Ready Activation"]
    C -->|No| E["Failed / Exact Compensation"]
    D --> F["Ready"]
    F --> G["Deleting"]
    E --> G
    G --> H{"All Owned Revisions Removed?"}
    H -->|No| G
    H -->|Yes| I["Remove Canonical Record"]
    class A,B,D service;
    class C,H caution;
    class F storage;
    class E,G denied;
    class I terminal;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,color:#cdd6f4;
    classDef terminal fill:#2e363c,stroke:#a6e3a1,color:#cdd6f4;
```

### R07 — File Management API & Errors

| Method | Endpoint             | Input / Success                                                                                    |
| ------ | -------------------- | -------------------------------------------------------------------------------------------------- |
| GET    | `/api/files`         | Strict limit 1–100 default 50, offset nonnegative default 0; 200 `{ files, total, limit, offset }` |
| POST   | `/api/files`         | Multipart `file`, optional `name`, `description`; 201 ready File DTO                               |
| GET    | `/api/files/:fileId` | Valid ObjectId; 200 File DTO including non-ready state                                             |
| PATCH  | `/api/files/:fileId` | Strict JSON name and/or description, at least one field; 200 updated DTO                           |
| DELETE | `/api/files/:fileId` | Valid ObjectId, no extra input; 204 only after confirmed complete cleanup                          |

- All routes use persisted-session Bearer authorization. Server derives owner from `authenticatedIdentity(res).uid`; do not accept owner/project parameters. All list/count/detail/update/delete operations explicitly match owner and PLAN 01 null project. No global read followed by filtering. Sort newest first `{ createdAt: -1, _id: -1 }`; deterministic pagination. Reject repeated/unknown query fields, invalid/unsafe integer strings and operator-shaped inputs. Count only matching scope.
- Metadata updates allow only name/description, do not change revision, MIME, size, owner, project, lifecycle or Qdrant content. Use guarded update with validation and safe DTO mapping. No provider/vector call for list/get/patch or rejected scope.
- Thin underscore-prefixed controller functions, default Router export, Zod schemas and inferred types, default service aggregators. Follow actual AGENTS import groups, spacing, JSDoc, extensionless cross-layer aliases and `.ts` local imports; no cosmetic sweep of A01.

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

| HTTP      | Code / Boundary                                                                                          |
| --------- | -------------------------------------------------------------------------------------------------------- |
| 400       | `BAD_REQUEST` (malformed multipart/JSON/request)                                                         |
| 401 / 403 | Existing `UNAUTHORIZED`, token/session errors, `FORBIDDEN` origin                                        |
| 404       | `FILE_NOT_FOUND` for foreign or missing file; `NOT_FOUND` for unknown route                              |
| 409       | `FILE_BUSY` for processing conflict; `FILE_NOT_READY` for incompatible state                             |
| 413       | `FILE_TOO_LARGE` for upload byte overflow                                                                |
| 415       | `UNSUPPORTED_FILE_TYPE`                                                                                  |
| 422       | `VALIDATION_ERROR`, `DOCUMENT_EXTRACTION_FAILED` (malformed/unreadable/over-page-or-chunk-limit content) |
| 429       | `RATE_LIMIT_EXCEEDED` for admission/rate budget                                                          |
| 503       | `SERVICE_UNAVAILABLE`, `AI_PROVIDER_UNAVAILABLE`, `FILE_CLEANUP_FAILED`                                  |
| 504       | `OPERATION_TIMEOUT`                                                                                      |
| 500       | `INTERNAL_SERVER_ERROR` for unexpected faults                                                            |

- Extend centralized `ApiError` and safe error middleware. Map Multer/library/provider errors to static messages; no raw Zod issue, exception, text, path, keys, payload, filename from foreign file or secret. Preserve A01 error codes/statuses, including JSON handling. No removed download endpoint; assert it is not mounted and no original-content response exists.

### R08 — Local Verification & Documentation

- Add focused actual-library and deterministic integration tests alongside implementation; reuse Vitest/Supertest and current app import guards. Mock only external boundaries; use real parser/tokenizer, Multer, Zod, Mongoose validation and relevant crypto. Extend synthetic env fixtures and compiled/source import checks; no external calls on import, test or build.
- Cover matrix in Section 9. Use small synthetic fixtures plus representative long/table documents and limit tests; include actual extraction, not mocked parser-only evidence. Temporary synthetic fixture files may be created by tests, never private uploaded documents in runtime storage.
- Reconcile Section 10, record executed checks and unresolved qualification issues. Do not create A03 code or prompt. No client source changes or unrelated formatting.

## 7. Stage 01 — Implementation & Local Acceptance

- Execute R01–R08 after user instructs implementation. Continue safe independent work if one requirement is blocked; correct routine issues and rerun affected checks. No live DB, vector setup, Docker action, provider requests, application listening for integrated acceptance or private-data processing.
- Actual PDF/TXT and tokenizer fixtures, schema validation, Supertest request handling and bounded mocked datastore/provider orchestration are permitted. Supertest may use its owned ephemeral HTTP listener; it is not native real-store acceptance. Inspect test scripts for side effects before execution.
- Run applicable server-only checks using actual scripts. Record counts, command/exit code, failures/corrections and final outcomes. Preserve A01 regression suite; no required client check unless shared changes genuinely affect client build/runtime.

```bash
npm --prefix server run typecheck
npm --prefix server test
npm --prefix server run build
npm --prefix server run test:import
npm --prefix server run format:check
git diff --check
```

- Run `npm --prefix server run test:import:source` when applicable; document known Windows tsx sandbox limitation without introducing production workarounds. Use reviewed execution only if authorized. Inspect emitted import targets, setup scripts, dependency graph/audit and lockfile. Check untracked whitespace/EOF/LF, secret/ignored-artifact hygiene and Markdown links. Do not print secrets or execute setup commands as a smoke test.
- STOP after S1, provide Section 12 explain-back and local evidence. Mark `IMPLEMENTED, UNVERIFIED` only if complete code and applicable S1 checks pass; otherwise remain `NOT YET BUILT` with outstanding scope identified. No automatic commit or A03 execution.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

- **NOT AUTHORIZED.** A02 standalone runtime acceptance is deferred; A02 and A03 will share one separately approved S2 after both Stage 01 implementations and reviews.
- Retain separate A02 and A03 acceptance ledgers. Do not generate or execute the combined runtime prompt in this task. Proposed A02 evidence below is the handoff, not permission.

| Deferred Boundary | Required Future Evidence                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Infrastructure    | Identify exact Scope MongoDB/Qdrant resources, loopback ports, installed versions, readiness and preservation; reuse approved existing containers without recreation         |
| Isolated Setup    | Explicit approved MongoDB test database and Qdrant test collection; required indexes, dense configuration, keyword indexes and model metadata                                |
| Native HTTP       | Actual authenticated PDF/TXT upload → ready metadata; list/get/patch/delete, two-owner isolation, limits and failures                                                        |
| Provider          | Confirm model availability, privacy/billing, input limits/truncation and approved synthetic-call budget; actual 768-dimensional finite embeddings and index acknowledgements |
| Lifecycle         | Faults/uncertain acknowledgements, exact revision compensation, guarded activation, restart reconciliation, ready persistence and retryable deletion                         |
| Reuse For A03     | Keep approved owned indexed synthetic fixtures for subsequent retrieval/citation/Ask tests; do not delete before their dependent checks                                      |
| Closure           | Exact ledgered fixture cleanup; no remaining owned points/documents; unchanged unrelated data/resources/private env; restore captured service state                          |

- Combined S2 requires user approval of exact runtime targets, fixture scope, setup/cleanup, model/provider budgets and any failure injection. Use synthetic/public approved documents only. Reuse A01 acceptance harness patterns proportionately, not obsolete A01-only collection assumptions. No app Dockerfiles/images or browser checks before A04.
- Observe actual native runtime and real stores, compare bounded pre/post inventories without printing private data. No global scan, drop/recreate, syncIndexes, volume deletion, prune, unauthorized provider calls or fixture cleanup outside the run ledger. Record accepted exceptions separately; failed/unrun requirements remain outstanding.

## 9. Acceptance Criteria & Evidence Matrix

- All criteria start `NOT RUN`. S1 = current local stage; S2 = deferred combined stage. Amendment-local IDs are distinct from PLAN A02.01–A02.09.

| ID  | Stage   | Observable Acceptance                                                                                                                                                                                                                                      | PLAN Mapping                   | Initial Result |
| --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | -------------- |
| A01 | S1      | Correct checkout, preservation, pinned dependencies/artifact, native library load and declared deployment support; no unauthorized substitutions.                                                                                                          | A02.02, A02.03                 | NOT RUN        |
| A02 | S1      | Real PDF/TXT extraction and table/long/Unicode fixtures pass; physical page provenance and deterministic local token chunking verified, including variable overlap and approved numerical-table/header limitations.                                        | A02.02, A02.03                 | NOT RUN        |
| A03 | S1      | Real malformed/encrypted/empty/textless PDF, invalid UTF-8, wrong type, size/page/chunk overflow safely rejected; no silent truncation or fabricated page/table data.                                                                                      | A02.02, A02.03                 | NOT RUN        |
| A04 | S1      | Actual model validation, ObjectId/null project/DTO, strict input schemas and model-owned index definitions; explicit setup/startup compatibility mocks pass.                                                                                               | A02.01, A02.06                 | NOT RUN        |
| A05 | S1      | Multer/Supertest admission, auth-before-buffering, duplicate/unknown/oversize inputs, bounded per-user/global slots, abort/failure release, safe rate/origin/errors.                                                                                       | A02.01, A02.02, A02.05, A02.06 | NOT RUN        |
| A06 | S1      | Mock SDK verifies ordered document batches, exact model/task/dimension, vector count/finite/nonzero validation, bounded transient retries and timeout handling.                                                                                            | A02.04, A02.05                 | NOT RUN        |
| A07 | S1      | Mock Qdrant validates collection/model/index compatibility, stable UUIDs, exact payload and completed upsert/delete acknowledgements; no unfiltered deletes or automatic destructive setup.                                                                | A02.04, A02.05, A02.08         | NOT RUN        |
| A08 | S1      | Guarded lifecycle tests cover partial batches, abort/timeout, no activation dispatch after observed expiry, confirmed ready completion despite deadline expiry, ambiguous acknowledgement, compensation, conflicts, reconciliation and retryable deletion. | A02.05, A02.08, A02.09         | NOT RUN        |
| A09 | S1      | Five protected APIs pass two-owner mocked persistence/HTTP checks; identical foreign/missing errors, exact scope, strict pagination and metadata allowlist, no vector calls for metadata/rejected scope.                                                   | A02.01, A02.06, A02.07         | NOT RUN        |
| A10 | S1      | No original storage, parser document cache, download endpoint or raw private artifacts; metadata edit preserves revision/vector identity; no original bytes in persistence requests.                                                                       | A02.07, A02.08                 | NOT RUN        |
| A11 | S1      | Strict typecheck, real local tests including A01 regressions, build, safe import, format/diff/lockfile/document hygiene; no real store/provider/Docker side effects.                                                                                       | A02.01–A02.09                  | NOT RUN        |
| A12 | S2      | Real isolated setup and native HTTP PDF/TXT ingestion ready; project null; actual provider vectors/index payload/config/count/ack verified.                                                                                                                | A02.01, A02.04                 | NOT RUN        |
| A13 | S2      | Actual representative long/table/provenance cases, unsupported inputs and bounds; provider limitations measured and recorded.                                                                                                                              | A02.02, A02.03                 | NOT RUN        |
| A14 | S2      | Real-store failure/restart/conditional activation and deletion retry; no ready state from partial/uncertain indexing; interrupted ingestion remains unavailable.                                                                                           | A02.05, A02.08, A02.09         | NOT RUN        |
| A15 | S2      | Two-owner native HTTP scope and injection cases; metadata edit leaves vector/revision identity unchanged; no original persisted or retrievable.                                                                                                            | A02.06, A02.07                 | NOT RUN        |
| A16 | S2      | Ready metadata/points survive restart; deletion removes all owned revisions then canonical record; ledger cleanup and unrelated state preserved.                                                                                                           | A02.08, A02.09                 | NOT RUN        |
| A17 | S1 + S2 | Reconciled docs, separate stage evidence, actual failures/unrun checks, approved exception and final independent A02 status.                                                                                                                               | A02.01–A02.09                  | NOT RUN        |

### PLAN Crosswalk & Approved Revised Semantics

| PLAN ID | Stage 01 Contribution                                                                 | Deferred Full Acceptance                                                                  |
| ------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| A02.01  | Five API contracts, mocked ingestion                                                  | Real PDF/TXT HTTP upload ready; null project                                              |
| A02.02  | Actual malformed/unsupported/overflow fixtures                                        | Native rejection regression                                                               |
| A02.03  | Actual replacement libraries/tokenizer, pages/coverage and accepted table limitations | Integrated representative long-document evaluation                                        |
| A02.04  | SDK/vector payload/compatibility tests                                                | Approved live embeddings and actual Qdrant acknowledgements                               |
| A02.05  | Fault/race/recovery orchestration                                                     | Real-store failure and restart evidence                                                   |
| A02.06  | Mocked two-owner API/predicate tests                                                  | Two-owner list/get/patch/delete/upload native HTTP; no download                           |
| A02.07  | Metadata-only edits, no persistence of originals                                      | Actual revision/vector invariance and original non-retention; no byte-download comparison |
| A02.08  | All-revision cleanup ordering and failure tests                                       | Real Qdrant deletion before canonical removal; no filesystem deletion                     |
| A02.09  | Local restart/reconciliation logic                                                    | Actual ready persistence, exact cleanup, unrelated-state preservation                     |

- Preserve P03/P04 crosswalk and evaluate each full PLAN item independently. Use `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, or justified `NOT APPLICABLE`. Never mark full S2-dependent criteria PASS from local tests. A17 spans both stages; S1 doc reconciliation can pass independently. Explicitly record original storage/download criteria as superseded by user-approved revised requirements, not tests silently skipped.

## 10. Documentation Reconciliation

| Document                      | Required Review / Update                                                                                                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                   | Index-only architecture, parser/tokenizer decisions, endpoint/roadmap and approved combined-stage exception; preserve A01 history                                            |
| `server/AGENTS.md`            | File model/API, setup/readiness, limits, library adapters, index-only lifecycle; preserve current alias/format/runtime conventions                                           |
| `client/AGENTS.md`            | Remove prospective download/preview/storage assumptions; metadata/citation excerpts only; no client implementation claims                                                    |
| `.agents/skills/rag/SKILL.md` | Replace parser/chunker/tokenizer contract, provenance/coverage, provider bounds, cache policy, vector metadata, cleanup/recovery and re-upload implications                  |
| `prompts/PLAN_01/PLAN_01.md`  | Update model, diagrams, stack, 12 total APIs (6 A01 + 5 A02 + 1 A03), A02.01–09 semantics, A03 prerequisite exception, A04 UI/volume/acceptance, P03/P04 and decision ledger |
| Current Amendment             | Reconcile actual qualified package/API/config, local evidence/status; preserve original initial matrix, append results or link evidence                                      |
| `prompts/PLAN_01/CONTEXT.md`  | Append decisions/approvals, implementation inventory, versions/artifact, qualification, commands/results, failures/corrections, local vs deferred acceptance, stage STOP     |
| `prompts/PLAN_01/MANUAL.md`   | Actual exercised local install/qualification/tests and setup command documentation; clearly label runtime setup/combined S2 unexecuted                                       |

- Inspect any existing README/PLAN 02 guidance only for directly affected prospective promises; reconcile if needed within approved change, otherwise record no-op. Do not author PLAN 02 now. No forced rewrite or duplicate rules. Include actual assessment limitation: no original view/download/re-extraction without re-upload; Qdrant stores sensitive chunk text, external embedding processing, backup/retention boundaries. No claim that removing originals eliminates privacy risk or that assessor has independently accepted the changed scope.
- Preserve historical A01 acceptance, earlier failures, approved exception and actual checks. PLAN remains `NOT YET BUILT` overall. Keep Title Case headings, bullets/sub-bullets, tables and Catppuccin Mocha diagrams; update only relevant sections. Verify local links and record document-by-document edit or justified no-op, including this amendment.
- Document re-embedding from retained complete chunk text only where suitable; re-parsing/rechunking generally requires original re-upload, as does recovery from Qdrant loss absent backup. PLAN 02 replacement accepts new bytes, stages a new revision and removes superseded points; no filesystem cleanup.

## 11. Approval, STOP/GO & Completion Rules

| Boundary             | Rule                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entry                | User instructs Codex to execute this Amendment Stage 01; artifact authoring alone does not authorize work                                                    |
| Routine Work         | Resolve discoverable SDK/implementation issues; use approved libraries and starting defaults, correct relevant defects, continue independent checks          |
| Material Change      | Report affected blocker for parser/tokenizer/model substitution, scope/schema/security change, unsafe overlap, unapproved side effect or unmet qualification |
| A02 Stage 01 STOP    | Complete local code/checks and documentation; review report; A02 `IMPLEMENTED, UNVERIFIED` only when justified                                               |
| A03 Entry            | Only after separate user review/authorization; explicit exception to verified predecessor for A03 Stage 01 only                                              |
| Combined Stage 02    | Separate later approval, after both coding stages pass and are reviewed; independently assess both amendments                                                |
| Completion           | A02 `IMPLEMENTED & VERIFIED` only after applicable full acceptance passes and docs reconciled, or explicitly approved recorded exception                     |
| Git / Infrastructure | No stage/commit/push/branch changes, Docker action, real setup or provider calls under this prompt                                                           |

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart LR
    A["A01 Verified"] --> B["A02 Stage 01"]
    B --> C["STOP / Review"]
    C -->|Separate GO| D["A03 Stage 01"]
    D --> E["STOP / Review"]
    E -->|Separate GO| F["Combined Stage 02"]
    F --> G["A02 + A03 Verified Independently"]
    G --> H["A04 Later"]
    class A storage;
    class B,D,F service;
    class C,E caution;
    class G,H planned;
    classDef storage fill:#332e46,stroke:#cba6f7,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,color:#cdd6f4;
```

## 12. Required Explain-Back

| Field               | Stage 01 STOP Report                                                                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout            | Branch, HEAD, initial/final status and preserved user changes                                                                                                                      |
| Implementation      | Exact changed/new paths; five APIs, model/config/setup, parser/chunk adapter, embedding/vector operations, lifecycle                                                               |
| Qualification       | Exact library versions, tokenizer artifact/revision/checksum, actual native load/fixture results, page/table coverage, sizing/overlap, cancellation/cache and platform limitations |
| Contracts           | Approved supersessions, actual operational defaults, any unresolved choices, no original persistence/download, no A03 implementation                                               |
| Security / Recovery | Ownership predicates, pre-buffer admission, guarded activation, uncertain write/cleanup handling, no raw data/secret leakage                                                       |
| Verification        | Actual commands, exit results, counts, failures/corrections, regression evidence; distinguish real local library tests from mocked stores/provider                                 |
| Acceptance          | A01–A17 result/evidence ledger; A02.01–A02.09 crosswalk, outstanding S2/P03/P04 evidence                                                                                           |
| Documentation       | All eight reviewed documents, changed sections or justified no-op; relative links and actual reconciliation                                                                        |
| Deferred Stage 02   | Proposed isolated targets/fixture/provider budget and remaining evidence; no execution, no estimated success claim                                                                 |
| Status / STOP       | Independent amendment/PLAN statuses; explicit STOP for review and separate A03 authorization                                                                                       |

- Explain why library-owned extraction/chunking is preferable to hand-built PDF layout logic, why local tokenizer counts differ from Gemini counts, why Qdrant cannot authorize access, why original-free persistence changes reindex/recovery semantics, and why acknowledgement plus canonical activation is required.
- Explain limitations of the single-process concurrency/deadline model and what happens after a lost acknowledgement or interrupted ingestion. Report actual residual risks, not speculative guarantees.
- Later combined S2 will add real provider/store/native HTTP observations, fixture lifecycle and preservation, actual outcomes and separate final A02/A03 ledgers under a separate prompt.
- **STOP. Do not start A03, Stage 02, Git operations or client work.**

## 13. Historical Stage 01 Execution Record — 2026-12-11

- Current status: `NOT YET BUILT`; mandatory PDF qualification failed, so the Stage 01 exit threshold is unmet.
- Independent TXT ingestion, five file APIs, model/config/setup code, embedding/vector adapters and lifecycle/recovery are implemented with deterministic local evidence.
- User-approved details: pinned bundled native Kreuzberg binding and internal durable File recoveryRequired boolean.
- Exact dependencies: Kreuzberg 4.10.2, Hugging Face tokenizers 0.2.0, Google GenAI 3.9.0, Multer 2.5.0/types 2.3.0. Tokenizer/artifact checksums and layout qualification assets are recorded in CONTEXT.
- Actual qualification: tokenizer/Unicode/long TXT and native physical pages pass; native PDF tables cannot be mapped faithfully to page source spans. Offline qualification exits 1 on both public table fixtures.
- R01 STOP applies to PDF ingestion; it returns safe 503 before native/provider scheduling. No parser/tokenizer/model substitution or custom PDF layout algorithm.
- Initial Section 9 matrix is preserved. Actual A01–A17 results, A02.01–A02.09/P03/P04 crosswalk, failures/corrections, checkout and exact path inventory: [CONTEXT](../CONTEXT.md#2026-12-11--amendment-02-stage-01-implementation-and-qualification-stop).
- Reproducible local checks and the qualification failure, plus clearly unexecuted real setup/combined S2: [MANUAL](../MANUAL.md#amendment-02-stage-01--local-reproduction-and-qualification-stop).
- The full local regression run passed 215 tests; final build/import/format/hygiene evidence is recorded in CONTEXT. Passing regressions do not waive PDF fidelity acceptance.
- All eight affected documents reconciled to index-only semantics; original view/download/storage criteria explicitly superseded. A01 historical verified server-only acceptance preserved.
- STOP: no A03, Stage 02, Docker, datastore/provider live requests, client implementation or Git mutations. A02 and PLAN 01 remain independently incomplete.

## 14. Historical Stage 01 Continuation And Final Review — 2026-12-11

- User clarified that the server owns ingestion after complete upload receipt. Implemented disconnect-independent settlement before the separate cosmetic pass; incomplete transfers still reject and server processing deadlines remain.
- Reviewed all 50 affected code/script/test files against Section 5 of server/AGENTS.md; aligned only sections requiring cosmetic changes. Preserved user edits, technical contracts, dependencies/configuration and unaffected A01 code; no AGENTS edits in this continuation.
- Final deterministic suite: 15 files/219 tests passed. Typecheck, build, guarded compiled/source imports and formatting passed; source import required the documented reviewed Windows execution. Diff, fixture and document hygiene evidence and exact file inventory are in the CONTEXT closure addendum.
- Repeated offline PDF qualification exits 1 on both public table fixtures. Required PDF fidelity and the strict remote activation/deadline race acceptance remain incomplete; A02 stays NOT YET BUILT.
- Parser verdict for user confirmation: decline the current Kreuzberg PDF integration and separately qualify LiteParse plus Chonkie before any substitution. No alternative installed or qualified; no scope waiver inferred.
- STOP at Stage 01 review. No Stage 02, Amendment 03, Docker, real datastore/provider operations or Git mutations.

## 15. Historical Focused Extraction And Chunking Replacement — 2026-12-11

- The user explicitly superseded the Kreuzberg selection after disposable qualification. Sections 13–14 preserve the earlier failures and verdicts; their parser gate/recommendations are historical.
- Current implementation uses `pdf-parse@2.4.5`, native `TextDecoder` and `@langchain/textsplitters@1.0.2`; tokenizer revision/checksum and 512/64 targets are unchanged. The required transitive peer `@langchain/core` is present; no broader LangChain integration was added.
- Integrated actual-interface qualification passes the approved sample floor: 19/20 retained facts, 11/12 for PDFs. The PDF gate is removed. Encryption/page/byte/text/chunk rejection, physical pages, Unicode and long-document coverage are exercised locally.
- Numerical fidelity remains imperfect; headers need not repeat and overlap varies. No table reconstruction or numerical repair was introduced. Historical `getTable()` results were unhelpful on the two public PDFs.
- A02 remains `NOT YET BUILT`: this correction resolves parser qualification but does not resolve the previously recorded A08 deadline/activation acceptance gap or establish combined Stage 02 acceptance.
- Exact changed-file inventory, commands, results and remaining criteria are recorded in CONTEXT; current reproduction is in MANUAL. No Stage 02, A03, Docker, real datastores, live Gemini or Git mutations.

## 16. Activation Completion Rule And Stage 01 Exit — 2026-12-11

- User approved the simple completion rule: check the processing deadline immediately before activation dispatch; await dispatched activation and its canonical confirmation. An exact confirmed ready revision without recovery uncertainty succeeds even if the deadline expires meanwhile. This supersedes strict no-completion-after-deadline acceptance, without weakening indexing acknowledgements or unknown-write quarantine.
- Removed only two post-commit deadline checks in ingest. All pre-activation checks, owner/revision/state predicates, failure cleanup, recoveryRequired, request-independent ownership and the five-minute budget remain unchanged. No APIs, types, schemas, dependencies or configuration changes.
- Local verification passes: 15 files / 238 tests, strict typecheck/build, compiled/source import checks and formatting. The final preservation/diff evidence and full current acceptance ledger are in CONTEXT. Earlier results in Sections 13–15 are historical.
- Current result: A01–A11 PASS for applicable Stage 01 scope, with approved Node 26 execution and recorded extraction/deadline semantics; A17 PASS for S1 documentation. A12–A16 and A17's runtime portion remain NOT RUN.
- Amendment 02 is IMPLEMENTED, UNVERIFIED. PLAN 01 remains NOT YET BUILT overall; A01 remains independently IMPLEMENTED & VERIFIED for its approved scope. STOP for review; A03 Stage 01 and combined Stage 02 require separate user authorization.

- Final workspace caveat: later concurrent edits introduced a global formatting warning in src/services/file/inspect.ts. All 238 tests, typecheck/build/imports and activation-file formatting pass; the unrelated file remains untouched. A11 current formatting caveat is recorded in CONTEXT; resolve it before Stage 01 review approval. No live acceptance or A03 authorization is implied by IMPLEMENTED, UNVERIFIED.

## Stage 02 Execution Disposition — 2026-12-11

- User separately approved the combined isolated targets, provider ceilings, controlled faults and ledger-only cleanup. Native server A02 A01–A17 and PLAN A02.01–A02.09: PASS; P03/P04: PASS. Current A02 status: `IMPLEMENTED & VERIFIED` for that scope.
- Actual MongoDB PRIMARY/model indexes, Qdrant 768/cosine/keyword metadata, live document counts/embeddings, nine ready PDF/TXT native uploads, long/Unicode/page bounds, two-owner metadata isolation, lifecycle/uncertainty/activation faults, restart and all-revision deletion were exercised.
- The original nine index-check FAIL records were a harness sizeBytes false positive; corrected non-retention checks passed against all nine live records. Existing extraction sign/header limitations remain accepted, not repaired. Replay-based real-store fault tests are distinguished from live embedding evidence.
- Fixture users/sessions/files/points were absent after cleanup; normal data/private hashes matched; containers restored stopped. No recovery marker was cleared; only the exact known-settled injected acknowledgement-loss fixture received acknowledged vector-first operator cleanup.
- Full independent criteria, commands, original failures/correction, usage, physical provenance, cleanup and limits: [CONTEXT](../CONTEXT.md). Repeatable safe setup/runners: [MANUAL](../MANUAL.md). Original Stage 01 disposition/matrix above remains historical.
- A03 remains independently `IMPLEMENTED, UNVERIFIED` because semantic M03 failed expected multi-passage retrieval. PLAN 01 remains `NOT YET BUILT`; do not begin A04 or mutate Git.

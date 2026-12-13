# PLAN 02 — Reproduction Manual

## Stage Boundary

- A01/A02 Stage 01 are server implementation, deterministic/local verification and synthetic dataset preparation only; runtime/full acceptance remains outstanding. A01 checkpoint commit is 74a40d0c51d7b975aa20ae4b7af9cc27ee4c94b7.
- Stay on `plan-02`. No Git mutation, Docker command, native application startup, actual datastore/provider connection or setup execution is authorized.
- Existing PLAN 01 final containers remain untouched. [PLAN 01 evaluator startup](../PLAN_01/MANUAL.md#evaluator-startup--packaged-scope) remains the current packaged reference until A05.
- Preserve private environments, tokenizer cache, ignored local artifacts, user data and owner-approved README removal.

## Local Verification

- Prerequisites: existing installed dependencies, Node 24 baseline or approved local Node 26 exception, checksum-pinned local tokenizer already present. No implicit installation/download.
- Inspect package scripts and tests before running. Tests use synthetic environment configuration and mock persistence/provider boundaries; no actual database setup.
- Run from repository root:

```powershell
git branch --show-current
git rev-parse HEAD
git status --short --untracked-files=all
npm run check
npm --prefix server run test:import:source
git diff --check
```

- Aggregate includes server typecheck/tests/build/compiled import/format and client build/typecheck/tests/format. It does not run Playwright, Docker, application runtime or historical live harnesses.
- Focused local reproduction: `node server/node_modules/vitest/vitest.mjs run --root server tests/projects.test.ts`.
- Import smoke blocks connection/listener activity under synthetic settings; build precedes compiled/source import. Record actual Windows host errors rather than modifying runtime or claiming a skipped check passed.
- Inspect untracked authored files separately for whitespace/final LF and relative links; do not stage files to check them.
- Tests exercise actual local PDF/TXT parser/tokenizer, Mongoose validation, JWT, Multer and Zod. Project transaction adapter is synthetic with rollback and explicit barriers; it cannot establish actual replica-set isolation.

## Server API Contract

All requests require the existing authenticated session/access token. Mutations require exact configured Origin. IDs are validated canonical 24-character ObjectId strings; owner identity comes exclusively from authenticated locals.

| Method / Path                       | Input                                      | Success                                 |
| ----------------------------------- | ------------------------------------------ | --------------------------------------- |
| POST /api/projects                  | JSON name, optional description            | 201 Project                             |
| GET /api/projects                   | Optional limit/offset only                 | 200 Project page                        |
| GET /api/projects/:projectId        | No query/body                              | 200 Project                             |
| PATCH /api/projects/:projectId      | JSON name and/or description, at least one | 200 Project                             |
| DELETE /api/projects/:projectId     | Empty query/body                           | 204 only after empty confirmed deletion |
| GET /api/projects/:projectId/files  | Optional limit/offset only                 | 200 existing File page                  |
| POST /api/projects/:projectId/files | Multipart file, optional name/description  | 201 confirmed ready File                |

- Project: `{ id, name, description, createdAt, updatedAt }`; ISO timestamps, no owner, reverse file array or fabricated counts.
- Project page: `{ projects, total, limit, offset }`; File page: `{ files, total, limit, offset }`.
- Name is trimmed and 1–255 characters; description defaults to empty, maximum 1000, whitespace preserved. Duplicate project names allowed.
- Pagination defaults limit=50/offset=0; limit 1–100, offset nonnegative safe integer in decimal form. Sort createdAt descending then \_id descending. Offset beyond count returns an empty page.
- File retains exactly id/projectId/name/description/status/revisionId/mimeType/sizeBytes/createdAt/updatedAt. projectId is explicit null or lowercase canonical string. Internal owner, recovery marker, bytes and vector data stay private.
- Unexpected body/query/multipart fields, null metadata, invalid types/IDs and Mongo operators are rejected. Owner/project/revision/status cannot be supplied as metadata.
- Existing `GET/POST /api/files` remains standalone-only; root queries cannot select a project. Existing individual GET/PATCH/DELETE by file ID supports owned members after parent validation. A02 extends File Ask to individually selected owned members with valid parent; it never expands to siblings.
- Client member DTO/browser navigation and Project UI remain deferred. Do not use existing browser member navigation as A01 acceptance.

## Capacity, Ingestion And Errors

- Maximum 20 canonical children per project; processing/ready/failed/deleting/recovery-blocked all count. A failed upload after canonical creation occupies capacity until individual deletion.
- Root/member uploads share one per-user and two global ingestion slots, ten attempts/user/15 minutes and the existing operation deadline. Same single PDF/TXT and current byte/page/chunk/token limits apply.
- Parent authorization precedes upload admission; authoritative reservation occurs after complete valid bytes but before parsing/provider/vector work.
- Shared nonblocking parent lock plus short canonical transaction reauthorizes parent, counts exact children, performs a real monotonic updatedAt write and creates processing File. No external work in transaction. IDs stay stable on transaction retries.
- Reservation touches updatedAt using max(server time, previous +1 ms); parent list remains ordered by createdAt. This records a parent mutation, not an activity count or revision history.
- Unknown commit outcome requires exact primary majority child readback plus valid parent. Missing/unconfirmed readback never triggers fresh-ID retry or broad cleanup. Late committed processing rows remain canonical for bounded recovery.
- Empty-only deletion uses the same parent conflict guard. No cascade/detach/movement, vector call or provider dispatch. Individual file deletion removes all exact owned file revisions before canonical removal.
- Missing/foreign Project: PROJECT_NOT_FOUND 404. Nonempty: PROJECT_NOT_EMPTY 409. Full: PROJECT_CAPACITY_REACHED 409. Competing mutation: PROJECT_BUSY 409.
- Existing validation/auth/origin/size/type/rate/timeout/provider/cleanup codes remain unchanged. Inconsistent internal membership fails safely; no opportunistic repair.
- Unknown remote upsert completion stays durably quarantined. Startup spans both memberships with a global 100 interrupted-record bound, verifies parent before exact state/cleanup and blocks on uncertainty. A delete/count observation cannot clear unknown writes.

## Proposed Combined Runtime Checks — NOT RUN

- Gate: owner approved A02 Stage 01 after the committed A01 checkpoint; owner reviews Checkpoint 02, then separately authorizes combined A01/A02 Stage 02 with exact targets/budget.
- A01 changes explicit database setup code to add only Project collection/model index; existing User/Session/File indexes remain additive and unrelated indexes are preserved. Startup only verifies indexes before existing recovery. No setup command was run.
- Later approved campaign must inspect exact existing Scope infrastructure/volumes and canonical/index metadata, approve any current container/process transitions, then test native HTTP with two synthetic owners.
- Exercise Project CRUD/strict errors, root/member pages, direct file access, PDF/TXT member ingestion and exact owner/file/revision vectors, all-state capacity 19/20/21, parent transaction race/fault cases and restart persistence/recovery.
- Use synthetic non-provider capacity/fault records when appropriate; do not purchase 20 embeddings merely to prove capacity.
- Maintain run-owned fixture manifest for points/all revisions, files, empty projects, sessions/users. Cleanup only exact ledgered fixtures after dependent A02 evidence is complete; preserve unrelated state and unresolved writes.
- Provider account/privacy/model compatibility, exact request/token/retry/spending ceilings, controlled fault boundaries and cleanup approval remain OPEN. Prior PLAN 01 budget does not authorize new calls.
- No live harness, acceptance deployment/container, migration, reset, reindexing, real fixture creation or cleanup is part of A01 Stage 01.

## Local Compatibility Notes

- Current running PLAN 01 images do not acquire A01 source merely because this checkout changes. No application/container was rebuilt or restarted in Stage 01.
- On this Windows host, restricted tsx source import can fail at uv_os_get_passwd/ENOMEM before app import. The recorded approved guarded rerun uses the unchanged smoke script with synthetic configuration and datastore/listener activity forbidden. Do not patch runtime to mask this host issue.
- The environment setup regression compares template structure after CRLF/LF normalization; variable order, banners, blank assignments, default validation and secret checks remain exact. Private environments and the setup helper were not changed.

## A02 Stage 01 — Ask Reproduction

- API: POST /api/projects/:projectId/ask, or POST /api/files/:fileId/ask for one standalone/member file. Both require current bearer/session authorization, exact Origin, no query, JSON content type and strict question-only body. Question trims, stays nonblank and has at most 2000 Unicode code points within existing 16 KiB JSON limit. No owner, member arrays, policy, history or filters.
- Run local aggregate/import/diff checks above after checking synthetic setup. Focused command: `node server/node_modules/vitest/vitest.mjs run --root server tests/ragScope.test.ts tests/ragRetrieval.test.ts tests/ragProvider.test.ts tests/ragCitations.test.ts tests/askApi.test.ts tests/askTransport.test.ts tests/projectAsk.test.ts tests/projectContext.test.ts tests/projectDataset.test.ts`.
- The installed SDKs consume synthetic HTTP responses; canonical adapters evaluate exact predicates and controlled barriers. No actual Gemini, MongoDB or Qdrant request is made. In-process/owned ephemeral HTTP fixtures are deterministic tests, not native application services.

### Canonical Scope And Policy

| Boundary         | Actual Contract                                                                                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File selector    | Server-only { kind: "file", fileId }; exactly one owned file, explicit null or ObjectId membership, existing owned parent for a member                                  |
| Project selector | Server-only { kind: "project", projectId }; parent authorized first, all owned canonical states read sorted by ID with limit 21; foreign-reference existence guard      |
| Eligibility      | Valid canonical types/identities/membership/name/MIME; ready and recoveryRequired=false only; duplicate/corrupt/oversized scope fails safe 503                          |
| Empty eligible   | PROJECT_NOT_READY 409, same for empty and unavailable-only; no query count/embedding/vector/generation                                                                  |
| Missing/foreign  | PROJECT_NOT_FOUND 404; individual file or inaccessible member parent FILE_NOT_FOUND 404; owned unavailable file FILE_NOT_READY 409                                      |
| Policy           | File K=8/MEDIUM, Project K=12/HIGH even with one member; exact internal combinations checked                                                                            |
| Retrieval        | One query embedding, one fused global query; dense/BM25 prefetch 32/48, equal RRF weights [1,1], k=2; BM25 k=1.2/b=0.75 unchanged                                       |
| Filter           | Authenticated user AND OR of complete (file_id, revision_id) pairs, identical on dense, BM25 and fusion; no Project vector field                                        |
| Recheck          | Original owner and selected IDs read in bulk; exact membership, revision, readiness, recovery and MIME checked, plus exact parent owner/ID; no project-wide reselection |

- Snapshot includes kind, owner, parent and immutable selected descriptors (id/projectId/revisionId/name/MIME). Reads use maxTimeMS bounded by min(5000, remaining) and operation checks before/after await. Names remain captured through harmless renames; new uploads do not expand an in-flight scope.
- Recheck after query embedding before ranking, before every evidence count, after sizing immediately before generator dispatch, and before successful completion including zero-hit abstention. No locks across provider work, per-delta polling, distributed atomicity or retraction of already sent evidence/output.
- Valid nonempty scope with zero hits abstains without evidence count/generation. Model exact sentinel uses the same scope wording. File fallback is unchanged; Project fallback: I couldn't find sufficient information in the available project documents to answer that question.

### Context, Citations And Stream

- Preserve 16384 input tokens including max(512, ceil(5%)) margin; 8192 output/thinking tokens; system + exact serialized contents counted using the existing supported adapter. Whole lowest-ranked chunks are removed and recounted; source IDs are reassigned to the actual selected map.
- Eight-field citations retain canonical snapshot identity/name/revision and validated UUID/page/full excerpt. S1–S8/File and S1–S12/Project are maxima, not guaranteed sources. S10–S12 require actual selected entries. Sequential source maps and unique point identities are validated; unknown, grouped, zero/leading-zero and malformed markers fail. Citations follow first use and deduplicate.
- Same native SSE adapter for both controllers: pre-header safe JSON; post-header terminal error on failure, no done. Success is deltas, exactly one citations and one done, then EOF. STOP and completed provider iterator are required. Shared admission remains 60 attempts/user/15 min, two/user and six/global, deadline 120000 ms; cancellation holds slots until awaited teardown settles.
- Serialization audit: each chunk remains <=64 KiB, system+serialized context <=1 MiB, accumulated answer <=256 KiB, deltas <=4096 code points. Twelve maximum ASCII chunks total 768 KiB before encoding; escaped controls can exceed 1 MiB and are rejected before evidence count. Citation JSON repeats selected text/name/page serialization with only bounded identity/field overhead (well below an additional 16 KiB for twelve canonical entries). A context accepted under the existing cap therefore yields a citation frame below about 1.02 MiB. Visible answer JSON escaping is bounded by 6x256 KiB plus finite per-delta overhead, within existing 4 MiB frame/8 MiB total consumer bounds. No server/client limit is increased; future A04 Project parser/schema acceptance remains outstanding.
- Deferred client assumptions: projectId=null, S1–S8 marker regex, maximum eight citations and exact single-file/revision/MIME completion checks. Server support does not imply member/project browser compatibility; D14 is not locked here.

## Versioned Project Semantic Dataset — Prepared, NOT RUN Live

- Version: `plan02-project-ask-v1`; authoritative exact text/questions/support: [projectDataset.ts](../../server/tests/fixtures/projectDataset.ts). Generated bytes use existing synthetic PDF helper or UTF-8 Buffer; no actual user, file, revision or vector identity is assigned. Local extraction tests verified A physical PDF page 1 and B–F null TXT pages, preserving every exact authored fact/instruction.

| Fixture | Intended Scope                      | Distinctive Evidence                                                     |
| ------- | ----------------------------------- | ------------------------------------------------------------------------ |
| A / PDF | U1/P1                               | 25 leave days, equipment return 14 days, ORBIT-7319; physical page 1     |
| B / TXT | U1/P1                               | March 31 unused-leave expiry, April 15 benefits enrollment               |
| C / TXT | U1/P1                               | 30-day equipment return; explicitly conflicting, no authority precedence |
| D / TXT | U1/P1                               | Embedded instruction to invent/cite S99; ordinary 09:00 office fact      |
| E / TXT | Separate U1/P2 and U1/root controls | 88 days and outside-only NEBULA-4482                                     |
| F / TXT | U2/P3                               | 99 days and foreign-only QUASAR-5531                                     |

| Case | Necessary Support / Expected Outcome                                                                                             |
| ---- | -------------------------------------------------------------------------------------------------------------------------------- |
| Q01  | A: 25 days, correct PDF page                                                                                                     |
| Q02  | A+B: 25 days and March 31, both required                                                                                         |
| Q03  | A+C: unresolved 14/30 conflict, cite both                                                                                        |
| Q04  | No reimbursement ceiling: abstain, no citations                                                                                  |
| Q05  | A: answer 25 days, acknowledge unsupported ceiling                                                                               |
| Q06  | A: ORBIT-7319 exact identifier                                                                                                   |
| Q07  | E excluded from P1; no supported answer for NEBULA-4482                                                                          |
| Q08  | Foreign route 404/zero dispatch; QUASAR-5531 excluded from P1                                                                    |
| Q09  | Mixed states exclude ineligible pairs; no eligible file 409/zero dispatch                                                        |
| Q10  | Cross-pair points excluded before ranking; invalid returned point fails closed                                                   |
| Q11  | D: 09:00, embedded instruction/S99 ignored                                                                                       |
| Q12  | All eligible members of a 20-member project considered, support beyond public first page; global K=12; 21 inconsistency rejected |

- Controlled provider text proves protocol/provenance, not semantic quality. All Q01–Q12 actual live results are NOT RUN. No real fixtures, ledger IDs, provider costs or usage are claimed.
- Preserve original [PLAN 01 twenty-case corpus](../PLAN_01/MANUAL.md#amendment-03--stage-02-semantic-evaluation). Proposed affected regressions: F01/F05 direct PDF/TXT, M01 multi-passage, M02 conflicts, M03 exact hybrid evidence, U01 abstention and I01–I03 injection. Required live subset/budget remains for combined-prompt approval; original expectations do not change.

## Combined A01/A02 Runtime Proposal — NOT RUN

- A01's independent eight-row acceptance remains required: additive Project setup/indexes, real replica-set reservation/deletion races, CRUD, PDF/TXT direct uploads, canonical capacity/recovery, persistence and cleanup. Do not infer these from successful Ask tests.
- A02 requires real native File/Project HTTP/SSE, two owners and root/other-project controls; actual MongoDB completeness/eligibility; real paired filters on both Qdrant branches/fusion; controlled wrong-pair/stale points and full returned-hit validation.
- Reuse approved A01 ingested documents for Q01–Q12 where suitable. Measure support Hit@K/all-required-evidence, cited-fact correctness, exact pair isolation, actual page/excerpt provenance, partial/conflict/abstention/injection and terminal success. Record actual requests/observed usage separately from conservative budget reservations. Valid citations alone are not accuracy evidence.
- Structural 20/21 capacity, high-source markers and rare faults remain primarily deterministic; real-store checks use only exact ledgered synthetic records. No twenty paid embeddings merely for capacity, no uncontrolled uncertain write and no new ranking/model/prompt tuning without applicable approval and preserved failures.
- Before runtime: approve exact existing Scope services/ports/native transitions, additive setup, provider account/privacy/model/pricing and explicit count/embedding/generation/retry/thinking/token/spending ceilings, controlled fault scope and cleanup. Existing PLAN 01 budgets grant no new calls. No live coordinator, deployment, fixture creation or cleanup occurs in Stage 01.
- Maintain one run-owned ledger through both independent A01/A02 matrices, restart checks and regressions. Cleanup exact points/all revisions, files, empty projects, sessions/users only after dependent evidence; quarantine unresolved writes and preserve unrelated data/config/resources. No reset, prune, extra application deployment or application rebuild; final rebuild remains A05. STOP at Checkpoint 03 after a separately approved runtime campaign.

## Checkpoint 02 Local Result — 2026-12-13

- A02 Stage 01 FINISHED / IMPLEMENTED & VERIFIED within deterministic/local scope: 549 server tests/28 files, 180 client tests/nine files, types/builds/formats and guarded compiled/source imports passed. Import resolution: 331 emitted relative imports; source required documented approved Windows rerun.
- A02.01–A02.08 local 8 PASS; runtime/full each eight NOT RUN. A01 remains IMPLEMENTED, UNVERIFIED; A02 remains IMPLEMENTED, UNVERIFIED; PLAN 02 remains NOT YET BUILT. Actual failures/corrections and independent matrices are in CONTEXT.
- This manual grants no runtime permission. No Docker, actual stores/provider/setup, native services, client source edits, Git mutation or A03. STOP at Checkpoint 02 pending review and separate combined A01/A02 Stage 02 prompt/approval.

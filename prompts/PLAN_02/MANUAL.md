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
node .stage01/plan02-a03-stage01-hygiene.mjs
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

## Combined Stage 02 Native Runtime Reproduction

- The separately owner-approved 2026-12-13 campaign is complete at Checkpoint 03. Its evidence is in [CONTEXT](CONTEXT.md#combined-a01a02-stage-02--2026-12-13). Earlier proposal/NOT RUN sections above are historical. This procedure grants no new execution permission; another live campaign needs its own exact-target, resource-transition, fixture/fault and provider-budget approval.
- Native Windows Node 26 evidence is scoped to the approved exception. Final Linux Node 24 packaged PLAN 02 acceptance remains A05. Use the final A05 application containers directly when separately approved; do not create temporary acceptance deployments.

### Prerequisites And Target Checks

1. Remain on `plan-02`, checkpoint `55d2a36200914a80ea1660cb794201fdc00afb54`. Inspect `git status --short`, `git log -5 --oneline`, `git rev-parse HEAD` and both ancestry checks below. Do not reset/switch/stage/commit.
2. Read applicable instructions/current source and inspect Docker context, all four container IDs/images/states, network, volumes and selected port listeners. Current restored state is all four stopped. Never stop unrelated listeners or run a second writable application server.
3. Privately validate existing native environment against 127.0.0.1:27017 database `scope`, http://127.0.0.1:6333 collection `scope`, approved model IDs, replica readiness and tokenizer checksum. Do not print private environment values. Preserve original private fingerprints and resource identities.
4. Inspect existing processing/recovery-required canonical rows before any server initialization. Stop if unrelated recovery would run without explicit authorization. Snapshot exact unrelated typed BSON records, full Qdrant content and stable index/config definitions. Exclude only exact ledger IDs; include all existing vector collections. Legitimate point cardinalities are not index-definition drift.

```powershell
git merge-base --is-ancestor 8c5e8da6f17cef01e3855d3ec554d93841d673be HEAD
git merge-base --is-ancestor 74a40d0c51d7b975aa20ae4b7af9cc27ee4c94b7 HEAD
docker context show
docker --context desktop-linux inspect scope-mongodb-1 scope-qdrant-1 scope-server-1 scope-client-1 --format '{{.Name}} {{.Id}} {{.Image}} {{.State.Status}}'
docker --context desktop-linux network inspect scope --format '{{.Name}} {{.Id}}'
docker --context desktop-linux volume inspect scope_mongodb_data scope_mongodb_config scope_mongodb_search scope_qdrant_data
```

- The volume inspect command does not require inspecting secret-bearing container environment arrays. Inspect selected metadata only; do not dump private configuration or connection strings.

### Approved Preparation And Native Startup

- Historical campaign commands below started only existing datastores; existing app services stayed stopped. Do not substitute Compose up/build/recreate or launch a second app. No vector setup was needed because collection/index definitions were already compatible.

```powershell
docker --context desktop-linux start scope-mongodb-1 scope-qdrant-1
node server/scripts/acceptancePlan02Stage02.mjs --live --phase=preflight --ledger=.stage01/plan02-stage02-20261213.json
npm --prefix server run db:setup
npm --prefix server run build
node server/scripts/acceptancePlan02Stage02.mjs --live --phase=run --ledger=.stage01/plan02-stage02-20261213.json
```

- The existing ledger is closed evidence: do not rerun `run` against it or erase its `runAttempted` guard. A newly approved independent campaign must use a fresh ledger path and review current checkpoint/target guards instead of bypassing them. `preflight` is read-only against stores but records a local snapshot; it does not start the application.
- `db:setup` explicitly adds only missing model-owned indexes/collections. Expected addition here was Project collection/index; preserve User/Session/File definitions. Startup validates without creating indexes. Never add Project fields/indexes to Qdrant.
- The run coordinator forks `acceptancePlan02Worker.mjs`, imports the current `dist/app.js` and normal initialization/shutdown, and binds native 127.0.0.1:8080 with exact http://localhost:3000 Origin. No application container serves these requests. PID/start/exit, health/readiness, model dispatches and Qdrant calls are journaled.
- Ordinary native production-like startup remains `npm --prefix server start` after build with validated environment. The campaign uses the forked compiled-app listener so acceptance-only barriers/observers can run without production endpoints. Never run both commands concurrently. Normal coordinator shutdown awaits worker stop/exit; an interrupted run requires inspecting exact ledgered process identity before stopping it.

### Fixture And Budget Contracts

- Reuse exact `server/tests/fixtures/projectDataset.ts` (`plan02-project-ask-v1`), its synthetic PDF builder/extraction, and original PLAN 01 fixtures/corpus. A–D U1/P1, E separately U1/P2 and root, F U2/P3. Five regression documents cover F01/F05/M01/M02/M03/U01/I01–I03. No private user documents or unrelated retrieved text may reach provider instrumentation.
- Explicit paid ceilings: USD 8; total 360 HTTP dispatches; document count/embedding 64/48, query count/embedding 32/96, context count/generation 96/24; 64 chunks, 32 logical questions, existing embedding retries at most two, no count/generation retries; reserved input 4M and output including thinking 196608. Reserve before dispatch, retain failed/ambiguous reservations and stop before exceeding any ceiling. Do not repurchase a failed semantic answer until it happens to pass.
- Existing `gemini-embedding-001`/768 and `gemini-3.8-flash` only. Recheck official availability/pricing/paid-tier terms before a new approval; this campaign's prices are dated in CONTEXT. Hard reservation rates 1.50/M input and 7.50/M output give at most USD 7.47456 for aggregate token ceilings. Never send credentials to evidence logs.
- Ledger write-ahead hooks cover collection insertOne/insertMany, revision/point intents, provider dispatch and process/resource transitions. Use one persistent ledger across partial execution, all faults and cleanup. Counts include attempted identities; do not confuse them with successful creations.

### Execution Matrix And Controlled Continuations

| Execution                        | Required Cases / Evidence                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Live provider                    | Q01–Q08/Q11; F01/F05/M01/M02/M03/U01/I01–I03; member File and one-member Project policy                                                                |
| Real stores, controlled provider | Q09 lifecycle/empty scope; Q10 adversarial paired filters and invalid returned hit; Q12 full 20-member scope/global K12; S10–S12 and context reduction |
| Real transactions                | 19/20/21 all-state capacity; actual parent-write conflicts; successful stable-ID retry; rollback; both upload/delete winners                           |
| Native controlled boundaries     | Scope barriers, real 120-second deadline, zero-hit terminal recheck, stream faults, disconnect/teardown/backpressure and unchanged admission limits    |
| Actual restart/recovery          | Global 100/101 bound, exact-revision cleanup, parent guard, retained uncertainty, valid persistence                                                    |

- Named assertions live in `acceptancePlan02Cases.mjs`, `acceptancePlan02Structural.mjs`, `acceptancePlan02Focused.mjs`; `acceptancePlan02Transaction.mjs` runs only service-level transaction contention without another listener/startup reconciler. Worker controls are acceptance-only and require IPC; ordinary app/tests/build/import do not execute the campaign.
- Historical zero-paid corrected continuations used the following commands. They create newly ledgered synthetic fixtures with fixed basis vectors, never claim paid embedding quality and prohibit paid dispatch at the coordinator. Do not run them now without new permission or duplicate completed evidence.

```powershell
node server/scripts/acceptancePlan02Stage02.mjs --live --phase=controls --ledger=.stage01/plan02-stage02-20261213.json
node server/scripts/acceptancePlan02Stage02.mjs --live --phase=focused --ledger=.stage01/plan02-stage02-20261213.json
node server/scripts/acceptancePlan02Stage02.mjs --live --phase=dataset --ledger=.stage01/plan02-stage02-20261213.json
```

- The fixed-basis controls establish real filtering/scope/transport behavior, not natural semantic retrieval. Required Q12 support was separately observed at rank 7 in the original real-embedding query; no paid Q12 generation is needed for its structural contract. Actual answers require independent semantic review beyond regex/valid markers.
- Inspect exact question/scope, canonical pairs, ranked chunks, selected context, necessary-support Hit@K/all-source result, answer/citations, correctness/grounding/isolation, SSE terminal state and latency/usage for each case. Never average an authorization or grounding failure away. Preserve all failed attempts before corrections.
- Unsafe unknown delayed writes, ambiguous outcomes and rare provider faults use deterministic/controlled evidence. Do not create a genuinely unowned delayed remote write or add production fault endpoints. Snapshot checks do not promise distributed atomicity or retract provisional disclosures.

### Partial Execution, Cleanup And Restoration

- On failure, retain the ledger and stop paid dispatch; inspect unsettled worker/provider operations before cleanup. A fatal run may leave fixtures: do not infer cleanup from process exit or overwrite the ledger. Resume only the necessary reviewed phase. All run/continuation paths normally perform cleanup after their dependent checks.

```powershell
node server/scripts/acceptancePlan02Stage02.mjs --live --phase=cleanup --ledger=.stage01/plan02-stage02-20261213.json
```

- Cleanup uses normal file lifecycle where safe, plus exact ledgered direct identities for settled structural fixtures. Delete/confirm all managed point IDs and every fixture revision before canonical removal, then empty projects, sessions and users. Do not clear recovery flags based on a current zero count; stop/report unresolved write ownership. A lost identity hook requires exact owner-ledger reconstruction and evidence, never a blanket delete.
- Require ledger cleanup COMPLETE and preservation PASS, zero fixture identity counts, exact unrelated record/vector hashes, unchanged private fingerprints and stable definitions except approved additive Project setup. Historical failure entries remain intact even after corrections.
- Shutdown awaits worker/provider teardown; verify no campaign native listener. Restore only approved original transitions. For this campaign all four were originally stopped, so the exact final command was:

```powershell
docker --context desktop-linux stop scope-mongodb-1 scope-qdrant-1
docker --context desktop-linux inspect scope-mongodb-1 scope-qdrant-1 scope-server-1 scope-client-1 --format '{{.Name}} {{.Id}} {{.Image}} {{.State.Status}}'
```

- Expected all four `exited`, same IDs/images/network/volumes, no application image rebuild/recreation. Do not automatically start retained older application images. Do not run down/prune/reset/remove volumes.

### Final Deterministic Verification And STOP

```powershell
npm run check
npm --prefix server run test:import:source
git diff --check
git status --short
git rev-parse HEAD
```

- Aggregate covers server/client typechecks, tests, builds, compiled imports and formatting. Windows source-import sandbox can fail `uv_os_get_passwd`/ENOMEM; preserve that failure and use the same explicitly guarded import smoke outside the sandbox when tool approval permits. The existing smoke blocks socket connections, HTTP listeners and Mongoose initialization and uses only synthetic configuration. Do not patch production runtime to bypass it.
- Current final results/checkpoint are in CONTEXT. No Git staging/commit/push/branch change or README generation. STOP at Checkpoint 03; await review, separate commit authorization and explicit A03 approval. A05 final images will be tested directly only under its later authorization.

## A03 Stage 01 Local Reproduction

- Authorization: owner-approved A03 architecture and Stage 01 implementation at reviewed `8c427d4adae5a92c3191584cff0cab0a9e9b372c`, branch `plan-02`. Stage 02 remains NOT RUN and requires separate approval. Historical combined-campaign commands/budgets above are closed evidence.
- Host observed: Windows, Node 26.9.0/npm 12.2.3 under the existing exception. Node 24 LTS remains the baseline; Linux packaged compatibility belongs to A05. No dependency installation or tokenizer download is needed/performed.
- Tests use synthetic configuration, controlled store/provider boundaries, actual local Mongoose/Zod/Multer/JWT/parser/tokenizer and ephemeral test HTTP/SSE. They start no native application service and access no live datastore/provider.

```powershell
node server/node_modules/vitest/vitest.mjs run --root server tests/replacement.test.ts tests/replacementAsk.test.ts tests/replacementDataset.test.ts tests/vector.test.ts
npm run check
npm --prefix server run test:import:source
git diff --check
```

- Focused command can also run from `server/` as `node node_modules/vitest/vitest.mjs run tests/replacement.test.ts tests/replacementAsk.test.ts tests/replacementDataset.test.ts tests/vector.test.ts`; this is the executed form. The aggregate includes server/client types/tests/builds, compiled imports and formatting.
- Source smoke deliberately forbids socket connections, HTTP listeners and Mongoose initialization. Preserve any Windows sandbox `uv_os_get_passwd`/ENOMEM failure and retry the identical guarded command through tool approval; never patch production to bypass it.
- Final commands/counts and failures are in [CONTEXT](CONTEXT.md#a03-stage-01--2026-12-13). Do not infer real-store/provider PASS from deterministic controls.

### Replacement Request And Failure Semantics

| Boundary    | Contract                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------- |
| Route       | `PATCH /api/files/:fileId/replace`; existing Bearer/session and exact Origin                 |
| Input       | Canonical file path; empty query; exactly one multipart `file`; no text fields               |
| Bytes       | Existing PDF/TXT, 20 MiB, signature/UTF-8 validation before destructive work                 |
| Success     | 200 existing ten-field File DTO, same canonical/descriptive identity, new revision/MIME/size |
| Eligibility | Owned ready or failed with recovery=false; valid immutable membership and owned parent       |
| Errors      | Existing 400/401/403/404/409/413/415/422/429/503/504 mappings; no new code                   |
| Failure     | Old content is not restored; refetch canonical metadata; never automatically replay          |

- Metadata PATCH remains JSON name/description only. Replacement filename never overwrites the canonical name; MIME is authoritative even if the preserved name has another extension.
- Shared upload limits cover root/member/replacement: one/user, two/global, ten attempts/user/15 minutes and 300000 ms default deadline. Entire awaited cleanup/processing stays inside the file lock and upload lease.
- All replacement/shared-processing/reconciliation transitions fence observed updatedAt and advance it monotonically; late old writes cannot target a later same-revision retry cycle. Exact processing R1 readback precedes exact R1 deletion; all-file zero precedes rotation. Residual revisions stop rotation without broad deletion. Cleanup failure retains R1; rotated failures retain R2. Failed metadata describes the managed revision, not usable content.
- Unknown upsert completion preserves recovery=true and blocks retry/deletion/startup under existing policy. Zero count does not resolve it. Startup never promotes interrupted work to ready.

### Frozen Replacement Dataset

- Version: `plan02-replacement-v1`, [fixture](../../server/tests/fixtures/replacementDataset.ts); exact bytes and SHA-256 assertions in [qualification](../../server/tests/replacementDataset.test.ts). Five document variants pass actual local extraction; PDF physical page 1, TXT pages null.

| Key / Bytes | SHA-256                                                          | Facts                                      |
| ----------- | ---------------------------------------------------------------- | ------------------------------------------ |
| S1 / 84     | df6f3baee4179464972b90a6f76a1d2cb266d22c7e402e310c552bfad0dc93dd | TXT support 09:00-17:00; retired COPPER    |
| S2 / 618    | 6295a59f52f2baadf0430b2337b7b3b327cac0628399863f0792b53ff6405784 | PDF support 08:00-16:00                    |
| M1 / 689    | 00265417ddfeae2e542f53882066f0f018e66e00c2dad0383fbb5647bbdd083a | PDF annual leave 25 days; retired AMBER    |
| M2 / 43     | df2e4412f880d69c603b0ae20e0a9f434452a1443791c6d49155fef06d88857a | TXT annual leave 30 days                   |
| B / 40      | 3cc4452096de11ed46258f21c599a12b301d66cc61ce75c18c33be0d214122f4 | Unchanged TXT unused leave expiry March 31 |

- Q13: standalone/member File Ask before/after plus Project synthesis before/after; both required project sources; old-only COPPER question abstains after replacement. M old-only AMBER absence is also structural evidence. PDF↔TXT changes must preserve trusted page provenance.
- Q14: deliberately ledger/reinsert exact R1 point after R2 readiness; real positive control finds it, production branches/fusion exclude it. Deterministic returned-hit rejection is already local evidence; physical Qdrant evidence remains NOT RUN.
- Q15: fail after confirmed old cleanup; File Ask rejects unavailable file, Project Ask keeps B only or rejects empty scope; recovery-safe retry and deletion. No paid call merely to establish structural rejection.
- Q16: captured R1 invalidation at query/generation/completion barriers, no successful stale terminal event or replay; sibling-only captured scope does not expand after activation. Previously delivered provisional text cannot be retracted.

## A03 Proposed Stage 02 Native Campaign — NOT RUN

### Targets And Approval Gate

- Proposed targets from committed evidence/public Compose: context `desktop-linux`, existing `scope-mongodb-1` and `scope-qdrant-1`; database/collection `scope`; loopback 27017/6333. Native compiled server on 127.0.0.1:8080, exact Origin http://localhost:3000. Actual current state/identities remain uninspected in Stage 01.
- Existing `scope-server-1` / `scope-client-1` stay stopped. Preserve image/container/network `scope` and four existing volumes. Historical original state is all four stopped; approve and record actual original state before side effects. Stop for any conflicting listener/writer or incompatible target, never stop unrelated work.
- Proposed fresh ledger: `.stage01/plan02-a03-stage02-20261213.json`; use a new date/run suffix if it exists. Journal before canonical inserts/rotations and point dispatches, including R1/R2/every retry/adversarial UUID, sessions/users/projects, controlled mutations and owned PIDs.
- After owner approval, prepare a dedicated explicit-opt-in A03 acceptance coordinator using narrowly reused committed worker/ledger/observer utilities; preserve the six historical scripts and closed ledger. Local import safety must pass before execution. No production fault endpoints, dependencies or replay of the old campaign.
- Recheck current official provider availability/pricing/paid-tier privacy terms, SDK compatibility and owner Paid Standard attestation before dispatch. Historical USD 8 approval grants no permission. Public synthetic content only.
- This is the Stage 01 proposal, not a claim of completed Stage 02 preflight. Any changed targets, missing indexes/setup, unrelated interrupted/quarantined records or additional budget require explicit resolution before startup.

### Proposed Operations And Coverage

1. Read-only inspect exact existing container/image/network/volume/listener identities and private configuration digests without printing values. Start only the two approved existing stores. Snapshot all unrelated typed canonical rows, vector content/collections and index definitions before any application initializer; stop on unrelated recovery hazards.
2. Run existing dependency/index/tokenizer readiness checks without setup unless a missing prerequisite receives specific approval. A03 requires no schema/index migration. Native build uses `npm --prefix server run build`; ordinary standalone startup is `npm --prefix server start`. The controlled campaign instead forks one compiled-app worker with IPC observers/barriers and normal initialize/shutdown; never run both.
3. Actual HTTP/auth/Origin and MongoDB/Qdrant: standalone/member PDF↔TXT identity, processing R1 visibility, completed exact deletion/all-file absence, guarded R2 metadata, complete real embeddings/points and ready activation. Check negative requests unchanged and all-state capacity 20/no extra parent write.
4. Real canonical restart/persistence before and after rotation, safe retry/permanent deletion and native competing replacement/PATCH/DELETE/parent deletion. Use controlled faults for lost acknowledgements, residual old point, failed cleanup, settled partial work, marker/activation ambiguity and deadlines. Never create a genuinely unowned delayed upsert; synthetic uncertainty retains its marker until exact approved fixture teardown.
5. Q13–Q16 as frozen above. Proposed 16 maximum generation dispatches: seven Q13 answers, one Q14 new-fact answer, one Q15 sibling answer; unchanged F01/F05 and Project Q02/Q03/Q06/Q07/Q11 (seven). These exercise PDF/TXT, cross-document support/conflict, hybrid exact code, isolation/abstention and injection. Use existing deterministic long/multi-passage/context/admission/malformed-stream coverage; no repurchase of the full prior twenty-answer campaign.
6. For every paid question capture exact scope, retrieved ranks/support Hit@K, selected source map, semantic correctness/grounding, trusted citation identities/excerpts/pages, isolation, terminal SSE, latency and observed usage. Retain failed answers without buying repeats until favorable. No prompt/model/ranking/expected-answer tuning to obtain PASS.

### Proposed Fresh Provider Ceilings

| Reservation                              | Maximum                      |
| ---------------------------------------- | ---------------------------- |
| Generation / logical paid questions      | 16 / 16; no generation retry |
| Document count / embedding HTTP attempts | 64 / 64                      |
| Query count / embedding HTTP attempts    | 24 / 72                      |
| Context count HTTP attempts              | 56                           |
| Total provider HTTP attempts             | 296                          |
| Total document chunks                    | 40                           |
| Reserved aggregate input tokens          | 2000000                      |
| Reserved output including thinking       | 131072                       |
| USD campaign ceiling                     | 5.00                         |

- Reserve before every actual HTTP dispatch, including retries/counts/failed or ambiguous requests. Keep existing at-most-two transient embedding retries; no count/generation retries or extra semantic purchases. Stop when any ceiling is reached. No refund of ambiguous reservations.
- Planning arithmetic only: conservative provisional rates of USD 1.50/M input and 7.50/M output yield USD 3.98304 at those token ceilings. These are reservation assumptions, not verified current prices or an invoice claim. Requalify current official prices and increase reservation rates if required, within the USD 5 ceiling or request a new budget before dispatch.
- Stage 01 actual provider dispatches/cost: zero. Stage 02 actual dispatches/cost: NOT RUN.

### Proposed Cleanup And Restoration

- Await every owned pending mutation/provider/worker teardown. Remove adversarial points and every ledgered file/revision/UUID exactly; prove all-file absence. Prefer normal file deletion when recovery-safe; direct fixture teardown requires exact owned identities and proven settlement. Never clear uncertainty from a zero count or delete canonical ownership to hide unknown writes.
- Remove files, empty projects, sessions/users, then only run-owned transient artifacts; retain sanitized ledgers/logs. No broad delete, reset, collection recreation, prune or volume/network/container removal.
- Compare unrelated canonical and full vector digests, collection/index definitions, four private configuration fingerprints and existing image/container/network/volume identities. Preserve prior acceptance evidence and unrelated data.
- Stop only ledgered native process(es). Restore approved original existing-store states; if all four started stopped, leave all four stopped. No app image build/recreation or packaged acceptance.
- Run final deterministic/import/diff/hygiene checks on accepted code, record all eight independent full rows and P05/P06 outcomes, then STOP at Checkpoint 04. A04/commit remain separately gated.

## A03 Stage 02 Native Reproduction And Checkpoint 04

### Executed Boundary And Prerequisites

- Actual result: A03 Stage 02 FINISHED / IMPLEMENTED & VERIFIED, eight full acceptance PASS; P01–P06 PASS, P07–P10 NOT RUN, PLAN 02 NOT YET BUILT. STOP at Checkpoint 04. The proposed NOT RUN section above is the retained Stage 01 proposal, superseded by this actual campaign and [CONTEXT](CONTEXT.md#a03-stage-02--2026-12-13).
- Completed owner approval covered existing stores, native current compiled server, public synthetic fixtures, named controlled faults, sixteen paid questions/strict USD 5 ceilings, exact teardown and restoration to actual all-stopped state. Paid Standard/active billing/paid-tier terms were freshly attested and official model/pricing/terms rechecked.
- This reproduction record grants no new execution permission. Do not replay the closed ledger or historical six-script A01/A02 campaign. Further runtime requires fresh owner approval, actual current preflight, compatible target/source and a new ledger; commit/A04/client/README/images remain separately gated.
- Existing configuration, installed packages and pinned tokenizer only; no install/download/setup/migration. Host observed Node26.9.0/npm12.2.3 under existing exception. Node24 Linux packaged PLAN 02 evidence belongs to A05.
- Complete builds before starting/forking any native worker. Do not overlap `npm run check` or server build/alias rewriting with native imports/restarts. The original overlap produced a retained initialization failure; affected checks passed sequential rerun after the build completed.

| Target                 | Observed Selection / Original State                                         |
| ---------------------- | --------------------------------------------------------------------------- |
| Docker context         | desktop-linux                                                               |
| Datastores             | Existing scope-mongodb-1 / scope-qdrant-1; initially stopped                |
| Native API / Origin    | 127.0.0.1:8080 / http://localhost:3000                                      |
| MongoDB / Qdrant       | 127.0.0.1:27017 scope / 127.0.0.1:6333 scope; versions8.0.34 /1.20.2        |
| Application containers | Existing scope-server-1 / scope-client-1; stayed stopped                    |
| Resources              | Existing scope network and mongodb_data/search/config + qdrant_data volumes |
| Ledger                 | .stage01/plan02-a03-stage02-20261213.json; completed, never replay          |

### Safe Preparation And Native Commands

1. Read applicable AGENTS/RAG/A03 and current evidence. Confirm plan-02 / reviewed HEAD and authorized dirty source. Read-only inspect actual container/image/network/volume/listener identities without printing private configuration or container environments. Record a fresh sanitized infrastructure baseline before side effects. Current latest app tags historically differ from retained container references; preserve both and never repair/rebuild/start them for A03.
2. Run local aggregate/import checks and finish the native build. Confirm installed parser/tokenizer and approved environment privately; fingerprint all four private files. After fresh approval, start only the two existing datastore containers. No compose up/recreation or implicit setup.
3. Explicit preflight connects read-only, stops on unrelated processing/quarantine, records typed canonical/vector/index/configuration baseline and compiled build identity. Missing indexes/incompatibility need resolution before app startup; do not opportunistically run setup.
4. Verify coordinator/cases imports with net/HTTP/Mongoose/fetch forbidden, explicit-live refusal, and IPC worker refusal without coordinator. Worker dynamically imports compiled app/models, wraps actual driver/provider boundaries, initializes normally and listens only after prerequisites pass. It is the sole app process; do not additionally run npm start.

```powershell
npm run check
npm --prefix server run test:import:source
npm --prefix server run build
docker --context desktop-linux start scope-mongodb-1 scope-qdrant-1
node server/scripts/acceptancePlan02A03Stage02.mjs --live --phase=preflight --ledger=.stage01/plan02-a03-stage02-NEW-RUN.json
node server/scripts/acceptancePlan02A03Stage02.mjs --live --phase=controls --case=all --ledger=.stage01/plan02-a03-stage02-NEW-RUN.json
node server/scripts/acceptancePlan02A03Stage02.mjs --live --phase=run --ledger=.stage01/plan02-a03-stage02-NEW-RUN.json
```

- Replace NEW-RUN with an approved fresh lowercase date/run suffix matching the coordinator pattern. Commands illustrate ordered boundaries; do not execute them without fresh applicable approval. Source-import escalation may be required for the recorded Windows sandbox tsx user-directory issue; retain its guards.
- Named zero-paid groups may be selected by comma-separated --case names: negatives, faults, fences, recovery, concurrency, ask, transport, additional, global, startup. Final latest outcome for all ten must PASS before paid work; corrected reruns retain previous failures. Every fixture mutation/rotation and point dispatch journals before actual write; no broad cleanup or returned-DTO-only ownership.
- Current historical campaign used all, then corrected named groups. The original paid run completed three before answers and S2 replacement before a request/event ordering assertion failed. Corrected retained-state verification did not repeat a paid call. The exceptional `--phase=continue --case=after-confirmed-s2` path requires exactly those three PASS cases/three generations, exact ready S2 and unchanged fixture hashes; it continues thirteen unrun questions once under original aggregate caps. It is not a general replay/resume facility and must never be used on another state to buy duplicate answers.
- After a genuine semantic failure, stop paid work; retain raw SSE/context/usage, diagnose without tuning facts/prompts/ranking, and use safe cleanup. Existing budget does not authorize extra generations. Observe and await settlement before any teardown; a zero count cannot clear unknown-write ownership.

### Actual Verification And Hard Budgets

- Q13 seven before/after/synthesis/old-only cases, Q14 physical R1 positive control and current answer, Q15 destructive failure/sibling answer/retry, Q16 five native R1 recheck barriers plus fixed sibling scope all PASS. Real TXT→PDF and PDF→TXT preserve canonical identity/name/description/member/createdAt; MIME, bytes and managed revision change. Same original filename may retain its extension after format changes; citation pages follow canonical MIME/current revision.
- Selected unchanged paid regressions F01/F05 and ProjectQ02/Q03/Q06/Q07/Q11 PASS. Fourteen grounded answers/two correct abstentions; all necessary supports at globalK and every actual cited excerpt reviewed. No paid question repeated. File K=8/MEDIUM and Project K=12/HIGH, model/embedding/chunk/index/prompt/SSE/citation contracts unchanged.
- Native controlled evidence: strict multipart/media/ownership/parent gates; exact delete/all-file count ordering and residual stop; all lifecycle write/ack/readback faults; six actual delayed-write CAS misses; complete-batch compensation; cooperative deadline and ready-after-deadline acknowledgement; incomplete/complete-body disconnect; mutation locks/shared attempts/global slots/all-state20; actual pre/post-rotation/pre-activation interruptions; safe retry/delete/persistence; native101/100 bootstrap and quarantine refusal. Controlled responses prove fault handling, not paid semantic quality.

| Provider Boundary                          | Actual / Hard Maximum        |
| ------------------------------------------ | ---------------------------- |
| Document count / embed attempts            | 15/64;14/64                  |
| Query count / embed attempts               | 16/24;16/72                  |
| Context count / generation attempts        | 16/56;16/16                  |
| Total HTTP / document chunks               | 93/296;15/40                 |
| Reserved input / output including thinking | 317592/2000000;131072/131072 |
| Conservative reserved USD / ceiling        | 1.459428/5.00                |

- Durable pre-dispatch reservations include counts/retries/failed or ambiguous work; no automatic refunds. Generation never retries. Existing at-most-two transient embedding retries stay available within ceilings; none occurred in this campaign.
- Generation observed9443 prompt +310 visible +2924 thinking tokens, all standard serviceTier. Embedding usage metadata absent; exact pre-embedding count responses totaled375 document and167 query tokens. Context count total9427. Inference token estimate USD 0.01929105; additionally pricing all count inputs conservatively yields USD 0.03424455. Invoice not audited; the hard reservation remains the stronger budget accounting figure.
- Current source/build hashes, all actual scopes/hits/selected source maps/citations/pages, raw SSE, first-delta/complete latency and observed usage reside in the ignored sanitized ledger/review artifacts. Failed harness checks and correction logs remain intact; no product behavior was changed during Stage 02.

### Exact Cleanup And Restoration

1. Await all owned HTTP/native/provider work and cloned usage readers. Prefer normal File DELETE for live ready documents. For controlled synthetic uncertainty, independently observed settlement permits exact fixture teardown with the marker still true; never clear it based on absence or discard ownership of a genuinely pending write.
2. Remove exact ledgered scopes/point UUIDs and confirm absence across every ledgered file and revision. Remove files, then empty owned projects, then exact sessions/users. No collection deletion, broad unqualified deletion, reset, prune or volume removal. An unresolved actual write retains canonical ownership and blocks closure.
3. The coordinator compares unrelated typed canonical/index and complete vector/configuration/index digests plus four private file fingerprints. Actual final counts: ledgered files/projects/sessions/users all0, vector file/revision matches0 and all119 UUIDs absent. Ledger totals300 files/357 revisions/17 users/19 sessions/11 projects include prior corrected fixtures. Cleanup COMPLETE / preservation PASS.
4. All94 native worker starts have observed exits; stop only campaign-owned processes. Restore original datastore states and compare exact infrastructure snapshots. Current campaign all four are stopped, all container/latest-image/network/four-volume identities unchanged; no8080/27017/6333 listener. Never start an old app image merely to restore a running state without compatibility/approval.

```powershell
node server/scripts/acceptancePlan02A03Stage02.mjs --live --phase=cleanup --ledger=.stage01/plan02-a03-stage02-APPROVED-RUN.json
docker --context desktop-linux stop scope-mongodb-1 scope-qdrant-1
node server/node_modules/prettier/bin/prettier.cjs --check server/scripts/acceptancePlan02A03Stage02.mjs server/scripts/acceptancePlan02A03Worker.mjs server/scripts/acceptancePlan02A03Cases.mjs
git diff --check
```

- Cleanup command is recovery for an approved run, not permission to touch the closed current ledger or other data. Verify target and ownership/settlement first. Container restoration uses approved existing start/stop only.
- Retained evidence prefix .stage01/plan02-a03-stage02-: main20261213 ledger, infrastructure-before/after, source-identity initial/final/continuation, semantic-review and retained initial summary, check/import/helper/prepaid/continuation logs, failed controls and corrected reruns, paid and paid-remaining logs. No credentials/tokens/private source text are printed.
- Final checks: full aggregate648 server/180 client PASS,347 compiled/source imports PASS; final acceptance-helper syntax/guard/format and eight-document link/LF/diff reconciliation recorded in CONTEXT. No duplicate full suite after acceptance-only observer/doc edits because production source/build stayed byte-identical.
- A03 independently IMPLEMENTED & VERIFIED, Checkpoint 04 reached. A01/A02 and PLAN 01 retain verification; PLAN 02 remains NOT YET BUILT. Optional UI refinement DEFERRED. STOP: owner review, separate Git commit permission and explicit A04 Stage 01 authorization required; no successor/README/application images are authorized.

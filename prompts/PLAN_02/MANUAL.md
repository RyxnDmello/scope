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

## A04 Stage 01 Local Reproduction

### Boundary And Prerequisites

- A04 [approved specification](AMENDMENTS/04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md) owns both stages. Stage 01 implements the complete functional UI; these commands do not authorize any native application service, Docker CLI, live datastore/provider or Git mutation.
- Use existing installed dependencies, qualified tokenizer and local Poppins assets. No install/upgrade/setup command is required. Actual host: Windows Node26.9.0/npm12.2.3 under the existing exception; final Linux Node24 compatibility remains A05.
- Root workspace `/`; project detail `/projects/:id`; Project Ask `/projects/:id/ask`; individual File Details/Ask `/files/:id`. Login/register retain safe exact return destinations.
- Desktop sidebar has real recent-project links and complete-list access. Root sections paginate independently; project members load in one complete20 GET. Member states count toward capacity, including unavailable records.
- Replacement permanently deletes old content before new indexing. Confirm explicitly; cancellation before dispatch does nothing. A dispatched request may continue across navigation. Refresh metadata after failure/ambiguity; never assume rollback or automatically replay.
- Public-ready metadata does not expose recovery eligibility. Each explicit Project Ask freshly obtains complete members, freezes exact descriptors, then sends question-only JSON. A mismatch produces incomplete output and manual refresh/retry guidance.
- Questions are independent/page-local; no chat/cache persistence. Source names/excerpts remain server-owned. PDF uses physical pages; TXT uses null-page provenance; only validated EOF-complete answers expose trusted sources.

### Deterministic Commands

Run from the repository root with no application services:

```powershell
npm run check
npm --prefix server run test:import:source
node client/node_modules/vitest/vitest.mjs run tests/projectContracts.test.ts tests/projectRag.test.ts tests/projectHooks.test.tsx tests/projectComponents.test.tsx tests/components.test.tsx tests/hooks.test.tsx --root client
node server/scripts/checkPlan02A04Assets.mjs
node client/scripts/checkMvpStyles.mjs
git diff --check
```

Run offline extraction from `server/`:

```powershell
node --import tsx scripts/qualifyPlan02A04.mjs
```

- Root check covers server/client types/tests/builds/format and compiled imports. Source imports and qualification block network/listeners and use synthetic configuration. On the documented Windows `tsx` `uv_os_get_passwd`/ENOMEM failure before imports, preserve the failure and use the same guarded command with applicable sandbox escalation; do not change production code.
- The isolated style command launches installed Chrome through existing Playwright, serves font requests from emitted local files through interception and uses synthetic markup with actual built CSS. It starts no application or HTTP service. It checks all four weights, auth/form/dialog/Markdown typography, dark tokens,390/1280 widths, overflow, keyboard skip and contrast. Full app accessibility remains Stage02.
- [Poppins provenance](../../client/src/assets/fonts/poppins/provenance.json) pins Google Fonts commit `fed5da597e27464f90d03bc888ebfd428998aa36`, URLs/checksums/weights. [OFL notice](../../client/src/assets/fonts/poppins/OFL.txt) travels with unmodified TTFs and upstream metadata. Root uses `next/font/local`; no remote/build font download.
- Observed Stage 01 closure: root aggregate PASS (648 server / 273 client tests), 347 compiled and 347 guarded source imports PASS; fixture/asset/style/helper/documentation checks PASS. Seven local criteria PASS; all runtime/full rows NOT RUN. Reproduction commands do not grant runtime permission.
- Four new suites cover T01–T10 with real client services/hooks/components over synthetic transport. T11 includes inherited suites and aggregate/import/fixture/helper/docs checks. Failed/corrected results and final matrix are in [CONTEXT](CONTEXT.md#a04-stage-01--2026-12-13).
- Prepared `client/browser/projectMvp.spec.ts` requires fresh `SCOPE_PLAN02_A04_LIVE=approved`, reviewed campaign JSON, source/fixture/budget approval and active write/provider observers. Do not enable it during Stage01. Original browser suites are unchanged historical assets, not new A04 evidence.

### Frozen Corpus And Semantic Review

- Version `plan02-a04-v1`: [definitions/questions](../../server/scripts/acceptancePlan02A04Fixtures.mjs); original synthetic PDF author reused without editing prior datasets. Offline report: ignored `.stage01/plan02-a04-stage01-fixtures.json`.
- Exact bytes/text/formats/checksums derive from the versioned definitions. Eight one-chunk documents: standalone support PDF; standalone support TXT; its replacement PDF; project leave PDF; sibling expiry TXT; leave replacement TXT; sibling-project code TXT; foreign-owner code TXT.
- Required exact facts:4-hour acknowledgement;09:00–17:00 UTC →10:00–18:00 UTC;25 →30 annual leave days; unchanged March31 expiry; old-only ROOT-OLD-731 and LEAVE-OLD-842; excluded positive controls SIBLING-953 and FOREIGN-164.
- Twelve frozen questions Q01–Q12 cover actual PDF/TXT provenance, pre/post synthesis, individual member support, both replacement format directions, old-only abstention, sibling/foreign positive controls and exclusion. Review all required factual supports, entailment, partial/abstention, isolation and terminal state independently. Valid source membership alone is not grounding.

## A04 Stage 02 Proposed Native Campaign — NOT RUN

- Historical Stage01 proposal retained below; actual separately approved execution and closure are recorded in [Actual Native Reproduction](#a04-stage-02-actual-native-reproduction) and [Checkpoint05 Closure](#a04-checkpoint-05-actual-closure).

### Consolidated Approval Gate

| Boundary              | Exact Proposed Operation / Required Confirmation                                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source                | Remain plan-02 at reviewed HEAD plus reviewed Stage01 working tree; hash final source/build/assets and freeze before launch                                                                                 |
| Client/server         | Native production-build Next.js on localhost3000; compiled Express on localhost8080; normal initialization, one writable server; origin/API/cookie agreement                                                |
| Browser               | Installed Chrome158.0.8127.108 through Playwright1.66.0; isolated synthetic accounts/contexts; verify actual version at preflight                                                                           |
| Existing stores       | Historical scope-mongodb-1 at127.0.0.1:27017/database scope and scope-qdrant-1 at127.0.0.1:6333/collection scope; actual context/identity/state/index verification still required                           |
| Transitions           | If actual stores are stopped, start only those existing store containers under approved context; old app containers stay stopped; no Compose up/build/pull/recreate/new resources                           |
| Provider              | Existing approved Gemini models, Paid Standard/private-data-appropriate settings reconfirmed; synthetic content only; current prices/account/privacy attested before dispatch                               |
| Controlled boundaries | Reviewed synthetic fixture writes and acceptance-only observers; no production fault endpoint; real normal happy paths, controlled rare faults/capacity/races/high-source cases labeled separately          |
| Closure               | Await browser/HTTP/provider/usage readers and every owned process; exact fixture teardown; compare unrelated/config/infrastructure digests; restore observed original disposition, historically all stopped |

- No Docker/live discovery has been done in Stage01. A read-only preflight, if needed to establish actual targets for final approval, requires its own explicit scope. Do not present historical names/identities as current observations.
- Before writes capture unrelated typed canonical rows/indexes, Qdrant points/vectors/payload/config/index digests, private-file fingerprints without values, container/image/network/four-volume identities and listeners/writers.
- Stop on unknown/conflicting target, private-data exposure, unrelated processing/quarantine, stale source/build identity, missing index or ownership ambiguity. Any additive setup needs separate exact permission.
- Fresh path family: `.stage01/plan02-a04-stage02-<approved-run>.jsonl` for append-only approval/intents/reservations/events; separate sanitized semantic/browser/preservation reports with the same run prefix. Refuse existing journals and historical ledgers.
- [Journal guard](../../server/scripts/acceptancePlan02A04Guard.mjs) is locally tested. Stage02 must attach it to actual user/session/project/file/revision/point write intents and provider dispatch observers before any browser write; a browser JSON “observersReady” flag alone does not establish observer safety.
- Freeze campaign credentials for synthetic accounts in ignored private artifacts; do not print tokens/passwords. Correlate browser requests, canonical observations and provider reservations by case/fixture IDs. No global fixture deletion.

### Proposed Hard Ceilings

| Resource                            | Hard Maximum      |
| ----------------------------------- | ----------------- |
| Document count / embedding attempts | 16 /32            |
| Query count / embedding attempts    | 12 /36            |
| Context count / generation attempts | 24 /12            |
| Aggregate provider HTTP attempts    | 132               |
| Distinct extracted document chunks  | 16                |
| Aggregate reserved input tokens     | 1,000,000         |
| Reserved output including thinking  | 98,304 (=12×8192) |
| Conservative reserved cost          | USD5.00           |

- Nominal corpus has eight one-chunk ingestion/replacement payloads,12 queries,12 context counts and12 generations. Extra ceiling headroom covers bounded counting and embedding attempts/fault controls, not extra semantic answers or automatic replay.
- HTTP ceiling equals component maxima16+32+12+36+24+12. Reserve all actual attempts/input/output/thinking/cost durably before dispatch; failed/unknown attempts keep their reservation. Query/document embeddings retain existing at-most-two transient retries; generation/count do not automatically retry.
- Reconfirm current official model prices and actual service tier before GO; conservatively price count inputs and reserve complete configured generation output including thinking. If actual prices/token counts exceed any proposed ceiling, revise the proposal before approval/dispatch. USD5 is a fresh proposal, not reuse of exhausted A03 permission or invoice verification.
- App budgets remain upload/replacement310000ms and Ask125000ms. Project pre-snapshot uses inherited GET budget. Review browser per-operation timeouts against these known bounds and actual preflight; do not extend application deadlines or hide a timeout.
- A genuine semantic failure stops paid work. Retain raw sanitized SSE, actual pairs/ranks/hits/selected context/citations and first-delta/complete latency, dispatch/reservation/usage, diagnosis and all failures. No ranking/prompt/model tuning or successful-case replay. New paid work after failure requires appropriate fresh approval.

### Proposed Journey Order And Evidence Boundaries

| Cases        | Required Campaign Evidence                                                                                                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B01/B13      | Register/login/refresh/deep link/logout/failure visibility; two real synthetic accounts; foreign/missing project/file rejection, session/cache retirement and zero unauthorized dispatch                                                                                 |
| B02/B03      | Actual standalone PDF/TXT upload and metadata; project create/edit/duplicate names; independent pagination and root/member isolation                                                                                                                                     |
| B04/B11      | Real direct member uploads and complete list; settled synthetic raw records exercise all-state20/capacity without20 paid uploads; stale nonempty delete rejected with unchanged children                                                                                 |
| B05/B06      | Q01–Q04 through actual browser/API/stores/provider; PDF physical/TXT null provenance; Project synthesis and individual one-file support                                                                                                                                  |
| B07/B08      | Same canonical identities, both format-direction replacements, exact old-point absence and guarded revisions; Q05–Q09 current facts/old-only abstention; no obsolete local sources                                                                                       |
| B09          | Pre-destructive invalid-media controls; one approved synthetic post-cleanup parse failure and explicit eligible retry; one observed-settled response-loss control reconciled by GET, never repeat a successful replacement                                               |
| B10/B14      | Controlled native/stream failures, cancel/navigation/account/remount races, captured-member mutation, non-expansion, high S9–S12 Project/File rejection, malformed/Unicode/EOF; zero-paid provider controls where necessary, no semantic-quality claim from interception |
| B13 semantic | Q10 sibling and Q11 foreign positive controls, then Q12 P1 exclusion; evaluate actual retrieval pairs/context and abstention                                                                                                                                             |
| B15          | Approved native app/store restart once at bounded ready fixture state; same canonical membership/revision/index persistence and session/data reload; no unrelated recovery mutation                                                                                      |
| B12          | Normal browser file deletion then empty project deletion; correct parent/root navigation, list shrink, all-revision vector absence                                                                                                                                       |
| B16          | Actual desktop/narrow app across auth/workspace/actions/Ask, keyboard/focus/scroll/composer/stop/sources, dark/Poppins local loading and safe errors                                                                                                                     |

- Normal paid paths must be actual end-to-end. Controlled interception is limited to rare UI/transport/capacity/fault/race/high-source behavior; it cannot prove real authentication, mutation, write settlement, retrieval or grounding.
- Freeze exact controls and coordinator/source hashes at the Stage02 review. Use named bounded event waits, no fixed sleeps or unsafe delayed unknown writes. The prepared browser spec is a core journey asset; remaining coordinator/observer/control wiring must be reviewed before GO, not treated as already executed.
- Persistence controls occur before teardown, when all fixture operations are settled. Native restart must not run unrelated recovery without review.

### Exact Cleanup, Preservation And Stop

1. Await every campaign-owned browser/native request, provider call, usage reader and write observer; preserve ownership of unresolved writes. Zero count cannot clear a recovery marker or prove a remote write settled.
2. Prefer normal authenticated browser/API file deletion. For approved settled synthetic fault fixtures, use exact ledgered all-revision file scopes and point UUIDs, confirm absence, then exact canonical files. Delete only empty owned projects, then exact sessions/users.
3. Compare baseline unrelated typed canonical/index and vector/config/index digests, private fingerprints and infrastructure identities. No broad owner-unqualified cleanup, reset, collection drop, volume/network change, new app image/container or historical ledger replay.
4. Stop only campaign-owned native/browser processes and verify exits/listener closure. Restore observed original existing-store states; do not start outdated app containers to claim restoration. Report blockers honestly.
5. Final relevant local/import/helper/docs checks, independent seven-row runtime/full matrix and P07. A04 may become IMPLEMENTED & VERIFIED only with all mandatory PASS, exact cleanup/preservation/restoration and reproducible evidence.
6. STOP at Checkpoint05. PLAN02 remains NOT YET BUILT until A05. Separate commit/A05/image/container/README authorization remains required.

### A04 Stage 02 Approved Execution Assets

- Retained preparation checkpoint; actual completed results supersede its pending states in the reproduction/closure sections below.

- Owner separately approved this native campaign after Stage 01 review; the proposal above remains its boundary. Fresh context monitoring is owner-operated because no chat-percentage API is exposed.
- Use new A04 utilities only; preserve closed A01–A03 scripts/ledgers. The coordinator creates a fresh exclusive JSONL journal, sanitized JSON state and separate ignored private credentials/pipe secret. IPC acknowledgement follows durable write intent/provider reservation.
- Local preparation: server-local Prettier for server helpers; client-local Prettier for browser helpers; root aggregate, guarded imports, source imports and opt-in browser listing. No paid work follows a failed mandatory local gate.
- Actual source/build/fixture/helper identity is frozen before native startup. Register synthetic accounts through actual UI; browser controls use a secret-authenticated run-specific Windows named pipe, with no production control endpoint or extra TCP listener.
- Existing datastore identities/current all-stopped state were reinspected. Start only existing stores, preserve stopped old application containers and their unresolved historical image references plus available latest tags. No setup/migration/image pull/build/recreation.
- Runtime commands and final observed outcomes are appended at closure. Until then B01–B16, paid semantics, persistence and full acceptance remain NOT RUN.

### A04 Stage 02 Actual Native Reproduction

- Main campaign20261213-native-01 completed its paid journey and exact cleanup. Original Stage01 proposal/NOT RUN declarations above remain historical. Reproduction requires new explicit runtime approval and a new exclusive run ID; do not reuse the closed journal, pipe or exhausted twelve-generation allowance.
- Native workflow: finish local builds/checks before service startup; hash/freeze production source/build/corpus, inspect actual Docker context/IDs/disposition, preserve unrelated/private/infrastructure fingerprints, start only existing datastores, verify expected indexes/replica and no unrelated recovery hazard. No setup/migration was needed.
- Root coordinator invocation (separate process; ignored output log; authorized runtime only):

```powershell
$env:SCOPE_PLAN02_A04_LIVE='approved'
node server/scripts/acceptancePlan02A04Stage02.mjs --live --run=<fresh-approved-id>
```

- Wait for READY. The coordinator creates .stage01/plan02-a04-stage02-<id>.json/.jsonl and separate .private.json; keep credentials/pipe secret private. Native compiled Express8080 and production Next3000 use normal initialization, one writer and exact localhost browser Origin. No application container is started.
- Client directory, in separate bounded invocations:

```powershell
$env:SCOPE_PLAN02_A04_LIVE='approved'
$env:SCOPE_PLAN02_A04_CAMPAIGN='.stage01/plan02-a04-stage02-<id>.json'
node node_modules/@playwright/test/cli.js test projectMvp.spec.ts --grep 'controls:' --workers=1 --retries=0
node node_modules/@playwright/test/cli.js test projectMvp.spec.ts --grep 'retirement-control:' --workers=1 --retries=0
node node_modules/@playwright/test/cli.js test projectMvp.spec.ts --grep 'paid:' --workers=1 --retries=0
```

- Supply fresh run-specific --output/log paths. Actual corrected main run used all three controls/retirement/paid invocations, plus visual, persistence and cleanup. Private named-pipe access/browser process startup needed scoped elevation; ordinary sandbox EPERM is not an application failure.
- Main-only scoped corrections are guarded: RESUME_RETIREMENT=approved reuses exact controlled fixture; RESUME_PAID=approved requires exactly8 completed paid requests, zero semantic results and the four recorded original uploads. Full variable names are SCOPE_PLAN02_A04_RESUME_RETIREMENT / SCOPE_PLAN02_A04_RESUME_PAID. These are not generic paid retries or authority to replay a failed semantic case.
- Excessive hard navigation across serial tests hit unchanged refresh60/15min. Actual window reset naturally; observe Retry-After/rate headers and wait, do not weaken limits or restart a worker to evade them. Actual four ingestions were retained; no generation had started.
- From root, use exported bridgeRequest(privatePath, operation, data), without printing private contents. Actual bridge operations: configure controlled mode, status/events, record sanitized evidence, restartNative, resumeNative and finish. These are secret IPC only, not production HTTP endpoints.
- At settled ready fixtures, record canonical state, configure live:false, call restartNative (stops both apps); stop/start exact original MongoDB/Qdrant containers once; call resumeNative and await readiness. Recheck same canonical identities/revisions/membership and physical current vectors before continuing.
- Client persistence/visual/normal teardown:

```powershell
$env:SCOPE_PLAN02_A04_PHASE='persistence'
node node_modules/@playwright/test/cli.js test projectMvp.spec.ts --grep 'persistence:' --workers=1 --retries=0
node node_modules/@playwright/test/cli.js test projectMvp.spec.ts --grep 'visual:' --workers=1 --retries=0
$env:SCOPE_PLAN02_A04_PHASE='cleanup'
node node_modules/@playwright/test/cli.js test projectMvp.spec.ts --grep 'cleanup-browser:' --workers=1 --retries=0
```

- Independent source review inspects actual native SSE frames, rendered output, server-derived pairs, ranked hits and exact selected generation context. Browser keyword/terminal checks alone do not establish semantic acceptance. Main report records9 grounded/3 abstained, actual64 paid requests,USD1.065120 reservation and observed API usage; it does not verify a provider invoice.
- Q07 diagnostic response.text has browser-tool decoding mojibake while native frames/rendered output retain U+2013. Preserve the original diagnostic and use native frames for review. No successful answer replay.
- Before closure wait all browsers/HTTP/providers/usage readers. Call finish; coordinator stops owned apps, checks actual settled results/no unknown markers, removes exact points/all revisions/files/empty projects/sessions/users and compares preservation. Restore original datastore states, verify all native exits/ports and unchanged infrastructure. Never erase unrelated rows or repair hidden markers to force cleanup.
- Coverage-only supplements use --zero-paid on a fresh run ID under the same bounded A04 authorization; every provider ceiling is0 and enablePaid refuses. Run only --grep 'coverage-supplement:', then finish/exact cleanup/restoration. This is not a new paid budget.
- Final offline checks: root npm run check, server npm run test:import:source, node scripts/checkPlan02A04Stage02.mjs, node scripts/checkPlan02A04Assets.mjs, node --import tsx scripts/qualifyPlan02A04.mjs, client node scripts/checkMvpStyles.mjs and browser --list. Qualification requires tsx aliases; sandbox userInfo ENOMEM needs scoped elevated offline execution, not a dependency change.
- Actual sanitized artifacts use .stage01/plan02-a04-stage02- prefix: main state/JSONL/semantic-review, infrastructure-before/after, datastore-preflight, retained failed/corrected browser logs, visual screenshots, source-import/final-check/qualification logs and final inventory. Files are ignored local evidence, not a credential-bearing submission.

### A04 Checkpoint 05 Actual Closure

- Stages01/02 FINISHED; A04.01–A04.07 each local/runtime/full PASS. Functional MVP UI and A04 IMPLEMENTED & VERIFIED; P07 PASS. A01–A03/P01–P06 independent verification retained and affected regressions PASS. P08–P10 NOT RUN, PLAN02 NOT YET BUILT; A05 polish/final acceptance remains unimplemented.
- Actual complete evidence: [CONTEXT](CONTEXT.md#a04-stage-02--2026-12-13). Main64 paid requests/twelve generations, independent9 grounded/3 abstained,USD1.065120 conservative reservation; zero-paid supplement0 requests. API usage estimate is not invoice verification.
- Main and supplement exact cleanup/preservation/restoration PASS. All original containers stopped; all owned native/browser requests settled, processes exited and Scope listeners absent. Original images/containers/network/four volumes/private configuration unchanged. No application image build/recreation, README, A05 or Git mutation.
- Final aggregate exit0:648 server/273 client tests, both builds/types/format,347 compiled imports;347 guarded source imports, latest browser typecheck, offline qualification/assets/style and helper guards PASS. Final targeted helper guard/format followed the path-label correction; production source is unchanged.
- Historical runtime fingerprint path labels lost their first character due trailing-root slicing. Full byte fingerprints were still captured/checked. Corrected coordinator uses path.relative; for retained main/supplement ledgers only, canonicalize lient→client and erver→server before filename filtering, require a nonempty set and compare all203 source/font hashes. Original ledgers and erroneous initial final summary remain preserved; corrected final-summary/inventory are authoritative. No paid replay.
- Exact branch/HEAD remain plan-02 /27fb83619f7bc09df87b84d28fc25b2fb251e7dc. Native Windows/Node26 does not establish final Linux/Node24 packaging; hidden recovery, concurrent snapshots and irretractable prior disclosures retain their documented limits.
- Checkpoint05 REACHED. Next authorized action NONE — STOP for owner review, separate commit permission and explicit A05 approval. Closed journals/budgets are not continuing runtime authority.

## A05 Stage 01 Local Reproduction

Owner authorized presentation-only Stage 01 from `plan-02` / `d3f7898a0ed17f32ef41065426c1f7234d51b9e7`. [Actual evidence and independent crosswalks](CONTEXT.md#a05-stage-01--2026-12-14). No native application, Docker, datastore, provider, packaging, README or Git operation is part of this procedure. Installed dependencies/browser/fonts already exist; these commands do not install anything. Node26 is the existing local exception; final Linux Node24 remains unverified.

From repository root, final application-source checks exercised with exit 0:

```powershell
npm --prefix client run build
npm --prefix client run typecheck
npm --prefix client run format:check
node client/scripts/checkMvpStyles.mjs
git diff --check
```

From `client/`, the existing component suites passed 33 tests; final presentation suite passed 6. The initial combined final run before adding the pending/partial case passed 38. Repeat only for affected edits:

```powershell
node node_modules/vitest/vitest.mjs run tests/components.test.tsx tests/projectComponents.test.tsx tests/presentation.test.tsx
node node_modules/prettier/bin/prettier.cjs --check scripts/checkMvpStyles.mjs scripts/checkA05Presentation.mjs
```

To regenerate optional offline component markup and browser captures, use the already-installed Vitest/Playwright/Chrome, never `npm run dev`, `start` or the live `projectMvp.spec.ts`. From `client/`:

```powershell
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx
Remove-Item Env:SCOPE_A05_OFFLINE_EVIDENCE
node scripts/checkA05Presentation.mjs
```

- Expected: 6 tests PASS, 15 synthetic fixtures captured under ignored `.stage01/a05-stage01/markup/`; 45 browser audits at 390/768/1440 plus 48 screenshots under `after/`. Actual components use in-memory fake transport; browser renders their static markup with built CSS and intercepted local fonts. Browser capture does not hydrate application handlers. Native route/focus/stream review remains separate.
- Inspect workspace, full project members/Ask, file answer/source/pending/partial output, login/register, loading/empty/error/logout and upload/project/replace/delete dialogs. The browser guard rejects non-font/external requests, checks viewport/dialog bounds, named buttons, reduced motion, skip focus, sidebar/main alignment and non-overlapping reader/composer geometry.
- `checkMvpStyles.mjs` now defaults to `.stage01/a05-stage01/style.json`, accepts an explicit `outputPath` and optional screenshots, uses current shell markup and tests three widths. It retains font/contrast assertions. Do not overwrite historical A04 evidence paths. The pre-edit `before*.png` captures are a minimal synthetic style baseline from the preexisting build, not actual-route screenshots or identical composition comparisons.
- Review local Poppins files against `provenance.json` and OFL without modifying them. Review each copied skill against `skills-lock.json` using the Skills1.10.1 normalized folder-hash algorithm (sorted relative UTF-8 path, NUL, normalized byte length, NUL, normalized contents; exclude `metadata.json` and installer-excluded cache directories). Require actual frontmatter names, existing relative resources and no unexpected symlinks. Current PASS is in `.stage01/a05-stage01/skills.json`; licenses/provenance and relevant rules are recorded in CONTEXT. Do not reinstall or execute bundled resources.
- Preserve `.stage01/a05-stage01/protected-baseline.json`. Compare protected file hashes after work: server implementation/tests/scripts, client hooks/services/stores/validators/assets, package manifests/locks, Compose and custom RAG. Server AGENTS is a declared documentation-only exception. Record sanitized `preservation.json`, final authored/untracked inventory and diff/hygiene results. Skills remain ignored locally; custom RAG remains tracked and unchanged.
- Retain the Next-generated production `.next/types` references in `next-env.d.ts`; the reviewed checkpoint used development `.next/dev/types` references. Build/typecheck prove current generation, not old runtime evidence.
- Initial npm12 `npm --prefix client exec -- prettier --write ...` failed argument parsing; direct installed Prettier above succeeds. New test correction history: use citation accessible name `Inspect source S1`, and stub/assert the absent jsdom `scrollIntoView` API while checking native summary focus. No production behavior changed to satisfy tests.
- Offline limitations: no actual private API/session/store/provider, native app routes, mobile keyboard or final Linux/container verification. Do not turn a synthetic screenshot, historical PASS or successful build into those claims. Stop for visual review and explicit 02A authorization.

### Proposed A05 Stage 02A — NOT EXECUTED

This is a proposal for review, not a runnable approved live command. No A04 ledger/budget can be reused. All currently authorized live/provider ceilings are **zero**. Do not infer permission from Stage 01 completion or from these instructions.

1. **Accept source and prepare guarded evidence tooling.** After owner visual acceptance, take read-only branch/HEAD/status/source/build/private-file fingerprints. Run the existing comprehensive deterministic root `npm run check` once, plus affected import/asset/qualification helpers after reviewing their current guards. Establish an A05-specific adapter/guard with the accepted source digest, a fresh exclusive run ID, original frozen fixture definitions/expected semantics and append-only write-ahead identities/reservations. The A04 coordinator explicitly requires earlier HEAD `27fb83619f7bc09df87b84d28fc25b2fb251e7dc`; do not disable that check, run it unchanged against A05, edit closed journals or add production fault endpoints. Proposed new helper paths/flags require review before activation; no nonexistent command is presented as exercised here.
2. **Exact proposed resource scope.** Existing Scope Docker context `desktop-linux`, Compose project `scope`, existing `scope-mongodb-1` / `scope-qdrant-1`, host loopbacks 27017/6333; owned native compiled Express at `127.0.0.1:8080`, production-build Next at `127.0.0.1:3000` and installed Chrome only. These are historical candidate identities, not current observations. Fresh read-only resource/private/unrelated-data preflight must confirm actual IDs/ports/health/state and absence of interrupted unrelated recovery. If occupied or different, STOP for revised targets. No app image build/pull/recreation/network/volume change. Start only approved existing stores, then owned native processes; restore the approved observed starting state, expected historically all four containers stopped.
3. **Fixture inventory.** Public synthetic `plan02-a04-v1` definitions, unchanged bytes/semantic expectations: two owners, three projects, standalone PDF/TXT, two members in primary project, sibling project TXT and foreign-owner project TXT; two delete-first replacement contents (member PDF→TXT and standalone TXT→PDF). Eight document submissions including replacements, six canonical files, three projects and two fixture users plus their exact sessions. Journal every pre-write owner/project/file/revision/point intent, retry and ambiguous outcome. Local qualification must confirm chunk/token bounds before any provider activation. Capacity-20/failure/controlled fixtures use separate exact write intents and zero provider budget; enumerate them in the final approved adapter manifest, never silently add them.
4. **Narrow paid native subset, fixed order/expectations.** Reuse Q01 standalone PDF (4 hours), Q04 individual member File Ask (25 days), Q03 two-document Project Ask (25 days and March31); replace the member then Q05 (30 days and March31, exclude25/old identifier); replace standalone then Q07 (10:00–18:00, exclude09:00–17:00); Q08 Project abstention for removed member identifier. Six logical questions, six generation attempts maximum, no automatic generation/count replay or successful-answer repurchase. Every claimed answer requires exact actual source/context/entailment review, not keyword checks alone. Preserve full PLAN01 and PLAN02 corpus for comprehensive final 02C; native subset is not final corpus acceptance.
5. **Budget proposal, not activation approval.** Candidate hard ceilings derived from those submissions: 8 document ingestion attempts with at most24 embedding HTTP attempts under existing three-attempt bounds; 6 logical questions with at most18 query embedding attempts; at most12 context-count requests and6 generations; aggregate provider HTTP ceiling60 including every retry/failure/unknown. These are upper bounds, not targets. Locally qualify all8 bytes and document chunks first, then derive exact chunk/input-token reservations and six ×8192 =49152 maximum output/thinking reservation from the unchanged generation limit. Reserve conservative USD from fresh official model availability/pricing and these token ceilings before every dispatch. **Chunk/input-token/USD ceilings, current Paid Standard/privacy/account attestation, exact controlled-fixture count and guard implementation remain approval prerequisites, not invented numbers.** Keep the adapter fail-closed with all paid ceilings0 until those values are derived, reviewed and explicitly authorized. Stop if any actual bound exceeds the proposal; do not widen it automatically. Runtime approval must include the finalized numeric limits rather than treating the present proposal as sufficient paid authority.
6. **Actual browser and controlled matrix.** At390/768/1440 verify login/register/session/logout (including preserved revocation failure), root independent pagination/tiles, project create/edit/capacity/all-member listing, standalone/member PDF/TXT, metadata, replacement confirmation/cancel/ambiguous failure, empty-only project deletion, both real Ask scopes and exact source navigation/page labels. Review actual streaming follow only near bottom, Stop/retry/abstention, long names/Unicode/table/code/excerpts, portals/focus/keyboard and fonts. Use zero-paid browser-intercepted controlled streams for S12, provisional/missing EOF/errors, account/route/revision retirement and safe Markdown; mark them controlled. Use existing deterministic/labeled controlled store fault fixtures only where needed for cleanup/replacement and preserve fault scope/expected failures. Source-preserved backend/auth/RAG negatives retain historical evidence; comprehensive deterministic regression and final packaged corpus remain separate proofs. No unapproved failure writes to unrelated records.
7. **Preservation, cleanup, restoration.** Before writes record typed unrelated canonical records/collections, Qdrant config/index/vector/private fingerprints and exact resource identities. Await all owned browser/HTTP/provider work/readers. Delete settled fixtures through authenticated APIs, then reconcile exact approved point/all-revision/file/project/session/user IDs. Uncertain/delayed writes must settle; never remove ownership/recovery markers to hide them. Prove every fixture absent and unrelated/config/private data preserved; stop only owned native processes and restore the approved original container states. Retain sanitized failed and corrected runs, actual screenshots, provider reservations/usage/estimated cost (not an invoice), source identity and explicit PASS/FAIL/BLOCKED/NOT RUN.
8. **STOP.** Report native actual outcomes and independent A05/PLAN crosswalks. Seek separate 02B local packaging authority; do not execute Docker acceptance, startup changes, README, Git or submission. D16 `npm run start:all` stays provisional; D17 clean-start proof remains open and must not trigger datastore reset or another deployment.

Before live activation the owner must review the finalized A05 helper/fixture/fault manifest, current pricing/privacy evidence, exact numeric hard budget and actual resource/restoration snapshot. This is required by A05 Sections8.1/8.5 and D15; time elapsed or a prior campaign's approval is not approval. If those prerequisites cannot be met safely, STOP the affected runtime work and retain the Stage01 local result.

## A05 Stage 01 Strict Visual Fidelity Correction — Local Reproduction

This is the 2026-12-14 owner-approved presentation correction against four supplied references. Preserve the prior A05 evidence; use the separate ignored .stage01/a05-visual-reiteration directory. Do not start Next/Express, Docker, stores or providers. No runtime approval follows from these commands.

Required client checks from repository root:

```powershell
npm --prefix client run typecheck
npm --prefix client run build
npm --prefix client run format:check
node client/node_modules/prettier/bin/prettier.cjs --check client/scripts/checkA05Presentation.mjs prompts/PLAN_02/CONTEXT.md prompts/PLAN_02/MANUAL.md
git diff --check
```

Only rerun interactions if markup/control changes warrant them. To regenerate the synthetic captures, from client/:

```powershell
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/a05-visual-reiteration'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx
```

The optional capture test renders actual components with an isolated injected fetch transport, canonical synthetic metadata, completed validated answers and all-member states. It creates no real accounts/files and contacts no API. Existing production validators reject invalid fixtures; do not bypass them. The reference compositions intentionally retain real five-item pagination. Existing tests additionally capture loading/error/auth/dialog/incomplete states.

After the final production build, from repository root:

```powershell
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/a05-visual-reiteration'
node client/scripts/checkA05Presentation.mjs
```

The browser uses isolated setContent pages, compiled CSS and local intercepted font bytes; every unexpected request is aborted and fails the audit. Desktop screenshots are 1448×1086, narrow captures 390×844 and 768×1024. Inspect after/workspace-1448.png, project-members-1448.png, file-answer-1448.png and project-ask-1448.png against references/, then inspect their narrow equivalents and file-source-390.png. Tables and document strips intentionally scroll horizontally; conversations scroll above the composer. The source-detail capture demonstrates inspectable narrow excerpts.

before/ and before.json were captured from the actual previous implementation before edits using SCOPE_A05_BASELINE=1 and the former synthetic fixture markup. They are comparable viewport baselines with different/sparser data, not an identical-content pixel regression. Never overwrite previous .stage01/a05-stage01 evidence. Normal audit defaults remain backward compatible except updated current shell expectations; historical evidence is retained.

Final evidence/results, exact authored paths, failed/corrected checks, applied skills, protected-file checks and justified reference deviations are recorded in the corresponding CONTEXT section and ignored logs/inventory. Static synthetic screenshots do not prove hydrated/native/provider/packaged acceptance. Stage 02 NOT RUN; STOP for explicit owner visual approval. No commit, README or successor work is authorized.

## Workspace Header and Action Tiles — Focused Local Evidence

The 2026-12-14 follow-up changes only the Workspace heading/tile CSS and adds local Poppins Light 300 from the same pinned family source. Original request structure and dialog behavior remain unchanged. Evidence is separate from earlier A05 captures at .stage01/workspace-header-tiles/. The retained check.mjs runs with the installed Playwright/Chrome against saved real-component markup and final built CSS, allowing only intercepted local fonts. From root, after a normal client build: node .stage01/workspace-header-tiles/check.mjs after. It checks 1448px and 390px default/blue-hover/green-hover styles, real loaded weight 300, title/description weights and sizes, circular icons, focus, overflow and reduced motion. before mode captures the prior build without imposing new style expectations.

Review after-1448.png, after-upload-hover.png, after-project-hover.png and after-390.png; command results are in build.log, typecheck.log, format.log and diff-check.log. No actual application/native/backend/provider acceptance is implied. No functional suites need rerunning for this CSS/font-only follow-up. STOP; Stage 02 and Git mutations remain unauthorized.

## Workspace Projects — Focused Local Reproduction

The owner-authorized 2026-12-14 follow-up adjusts only Workspace Projects presentation and its explicitly approved list-query freshness/progressive pagination behavior. It does not authorize native services or Stage 02. Evidence is isolated at .stage01/workspace-projects/. The existing actual Poppins Light 300 asset is reused.

Targeted behavioral checks (from client/):

```powershell
node node_modules/vitest/vitest.mjs run tests/projectListing.test.tsx
node node_modules/vitest/vitest.mjs run tests/projectComponents.test.tsx -t 'progressively loads|keeps healthy'
```

The retained initial/corrected logs include test-authoring failures and narrow passing reruns. For a presentation-only follow-up, regenerate just the two affected component/capture cases rather than repeating query tests:

```powershell
$env:SCOPE_PROJECTS_EVIDENCE='1'
node node_modules/vitest/vitest.mjs run tests/projectListing.test.tsx -t 'tracks existing|loads every project|retains real card markup'
```

After a normal production build, from root: node .stage01/workspace-projects/check.mjs. This uses isolated Playwright/Chrome with saved actual-component synthetic markup, final compiled CSS and intercepted local fonts. All other requests fail; no application service or backend is started. It checks 1448x1086 and 390x844, the heading/font weights, one-line descriptions, neutral circular Folder, absent time icon/divider, tightened gaps, equal heights, action fade/colors/focus/reduced motion and no viewport overflow. Inspect after-1448.png, after-hover-1448.png and after-390.png; visual-reviewed.json stores computed measurements. The supplied owner image serves as the before reference; source snapshots are retained, with no claimed identical-content rendered before comparison.

Required verification: npm --prefix client run typecheck; npm --prefix client run build; npm --prefix client run format:check; git diff --check. Final focused logs are build-interaction-final.log, typecheck-reviewed.log, tests-interaction-final.log and tests-cache-final.log, visual-interaction-final.log, format-final.log and diff-final.log. No unrelated regression suite, Docker, datastore, provider, packaging, Git mutation or successor stage. STOP for owner visual review.

## Standalone Files — Focused Local Reproduction

The 2026-12-14 owner follow-up authorizes only Standalone files presentation and its explicit 15-second query freshness/refresh options. It retains the existing paginated API and controls, session/reconciliation guards and all lifecycle/dialog behavior. Project member tables keep their existing date/icon defaults.

From client/, the executed focused tests are:

```powershell
$env:SCOPE_FILES_EVIDENCE='1'
node node_modules/vitest/vitest.mjs run tests/fileListing.test.tsx tests/components.test.tsx -t 'Standalone file listing|renders the standalone explorer|Full modified date|paginates five files'
```

Only the affected component/capture case was rerun after the final PDF/T icon refinement, using -t 'renders the standalone explorer'. Nine distinct targeted cases passed; no full regression suite. The capture contains actual components with four canonical synthetic lifecycle states and PDF/TXT MIME types. No live data or services.

After npm --prefix client run build, from root run node .stage01/workspace-files/check.mjs. This isolated Playwright/Chrome setContent audit allows only intercepted local font files and uses compiled production CSS. Inspect after-1448.png, after-390.png and after-actions-390.png. The latter scrolls the table region to inspect the date/actions on mobile. visual.json records computed weights, loaded Light face, uppercase/icon visibility, date labels, solid PDF/T icon SVGs, themed circles, 18px right padding, contained overflow and keyboard focus. No native application/browser hydration or provider acceptance is implied.

Focused command evidence: .stage01/workspace-files/{tests,tests-icons-final,build-final,typecheck,format,diff,visual}.log. Commands are client build/typecheck/format:check, documentation Prettier check and git diff --check. No Docker, live datastores/provider, native app services, packaging, README or Git mutation. STOP for explicit owner review.

## Workspace Empty States — Focused Local Reproduction

The 2026-12-14 presentation-only follow-up shares compact neutral empty panels across Projects and Documents, retaining all existing conditions/actions/data behavior. From client/, run only the affected existing presentation case if reproducing:

```powershell
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/workspace-empty'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx -t 'keeps loading, empty'
```

After the client production build, from root: node .stage01/workspace-empty/check.mjs. Isolated Playwright/Chrome uses saved actual-component synthetic both-empty/mixed-error states, final compiled CSS and local intercepted fonts; other requests are blocked. Inspect workspace-empty-1448.png and workspace-empty-390.png. Additional 320px evidence confirms empty-panel fit; pre-existing shell navigation overflow at that width is documented, not included in a false whole-page PASS. The offline checks cover matching surfaces/heights, real font weights, decorative icon semantics, retained top actions, focus and wrapping. No hydrated/native/provider acceptance is implied.

Evidence commands/results are .stage01/workspace-empty/{test,build,typecheck,format,diff,visual-final}.log and visual.json. Client typecheck/build/format:check, documentation formatting and git diff --check passed. One existing presentation test ran, no full regression suites. No service startup, Docker, datastore/provider, Git mutation or successor stage. STOP for owner review.

## Sidebar Brand, Navigation and Profile — Focused Local Reproduction

The 2026-12-14 sidebar follow-up is presentation-only and uses the owner's existing client/public/logo/logo.png unchanged. Its white artwork is transparent and renders on the dark sidebar. Sidebar/header branding is image-only; Ask marks remain unchanged.

From client/, optional actual-component synthetic evidence and the only executed targeted cases:

```powershell
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/workspace-sidebar'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx -t 'composes one pair|preserves mounted logout'
```

After a normal client production build, from root: node .stage01/workspace-sidebar/check.mjs. The isolated Playwright/Chrome audit permits only intercepted original logo/local font bytes and uses real-component synthetic markup with final built CSS; no app/API service. It checks authenticated and post-logout-error header states at 1448x1086, 390x844 and 320x844. Inspect sidebar-1448.png and workspace-320.png, plus the other viewport captures. visual.json records image loading/dimensions, absence of visible brand/logout text, themed circles, navigation weight 500, one-letter circular profile, identity weight 400, focus and overflow. The prior 320px navigation overflow is resolved by the new compact nav spacing.

Evidence: .stage01/workspace-sidebar/{test,build,typecheck,format,diff,visual}.log, documentation formatting log, visual.json and markup/. Two existing targeted cases, client production build/typecheck/format checks and diff check passed; no full regression suite. No auth/session/queries/backend/stream changes, dependency/asset acquisition, native services, Docker, provider, Git mutation or Stage 02. STOP for review.

## File Ask Header and Shared Composer — Focused Local Reproduction

The 2026-12-14 presentation-only follow-up consolidates file identity in FileDetails, retains Project Ask's document strip, and refines shared composer size, focus and exact footer copy. Native/stream/auth/cache behavior is unchanged. From client/, the executed focused cases/captures are:

```powershell
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/file-ask-refinement'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx -t 'retains completed source|keeps Stop reachable|keeps all 20 members'
```

Three existing cases passed; no full regression suite. The final File fixtures explicitly set their correct mocked /files/:id pathname, preserving accurate Workspace navigation capture after the Project test. The fixture requests remain injected synthetic REST/SSE transports with real component validators/behavior; no native service or provider.

After a normal client production build, from root: node .stage01/file-ask-refinement/check-final.mjs. Isolated Playwright/Chrome renders saved real-component synthetic markup with final built CSS and intercepted local logo/font bytes; unexpected requests fail. It checks five ready/answer/pending/incomplete/Project Ask states at 1448x1086 and 390x844, plus ready/focus at 320px. Inspect file-ready-1448.png, file-focused-390.png and file-pending-390.png, as well as project-ask-20-390.png. visual-final.json records consolidated icon/title and differently colored pills, upper-right status, absent duplicate card, icon-only controls, 54px input/36px circular blue Send, exact centered footer, no inner focus outline with visible outer focus replacement, Stop and overflow. This is offline presentation/targeted component evidence, not hydrated/native/provider acceptance.

Final logs: .stage01/file-ask-refinement/{test-final,build-final,typecheck-final,format-final,diff-final,visual-final}.log plus documentation formatting. Commands: client production build/typecheck/format:check, documentation Prettier and git diff --check. Earlier logs/captures retain initial iterations; check-final.mjs is authoritative for the final owner-requested consolidated header/focus/footer. No Docker, live datastore/provider, native app service, packaging, README or Git mutation. STOP for owner visual review.

The subsequent empty-chat logo/text follow-up reuses the original local image at exactly 64x64 and explicitly sets both text lines to 400. Optional capture ran only the existing 'retains completed source' presentation case. From root after build, node .stage01/file-ask-refinement/check-empty-logo.mjs verifies the current ready/focused File Ask states at 1448/390/320, waits for actual image readiness and preserves all final header/composer assertions. visual-empty-logo.json and _empty-logo_.log record this last focused update; current file-ready/file-focused PNGs include the new logo. No further behavior or native scope is authorized.

## Authentication and Page-flow Chat — Focused Local Reproduction

The owner's later explicit chat requests supersede the bounded inner reader and outer input focus decoration described in older evidence. Normal document scrolling and themed initial/logo avatars are now shared by File/Project Ask; the compact composer remains sticky. Authentication refinements include only presentation and authorized client validation timing/messages, with the existing password/normalization/session/API contracts intact.

Executed focused commands from client/:

```powershell
$env:SCOPE_AUTH_EVIDENCE='1'
node node_modules/vitest/vitest.mjs run tests/authRefinement.test.tsx
node node_modules/vitest/vitest.mjs run tests/validation.test.ts tests/hooks.test.tsx tests/components.test.tsx -t 'mirrors Unicode|RHF login|RHF registration|accessible credential|credential forms mounted'
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/chat-page-refinement'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx -t '20 members|completed source|Stop reachable|page scrolling'
npm run build
npm run typecheck
npm run format:check
```

Results: 10 auth + 5 selected existing auth/validation + 4 shared-chat cases PASS; no unrelated suites. From root after the build, run node .stage01/visualFocused.mjs for isolated browser presentation checks. It loads actual-component synthetic markup, production CSS and intercepted original font/logo bytes; no native app/API service and all unexpected requests fail. Six states per surface at 1448/390/320 cover normal page overflow, long answers, avatars, all chat weights, blue source badges, incomplete/pending output, Stop, auth weights/errors, password/error icon spacing, focus and narrow overflow. Auth feedback reserves space to minimize shifts; the user-requested chat input focus removal is an explicit guideline exception. Runtime behavior is established by the targeted component tests, not by claiming static markup is hydrated.

Inspect .stage01/auth-refinement/login-typing-errors-1448.png and register-typing-errors-390.png; .stage01/chat-page-refinement/file-long-content-1448.png and project-ask-answered-390.png, plus their bottom-viewport captures. Each directory contains visual.json and markup/. Historical comparison screenshots remain in .stage01/a05-visual-reiteration/after and .stage01/file-ask-refinement/. Build/typecheck/format/diff/visual logs live in chat-page-refinement/; authentication tests-final.log and regression.log in auth-refinement/. Initial intermediate auth failures and their corrections are retained, with final passing results authoritative. Formatting used installed Prettier; git diff --check and git ls-files --others --exclude-standard are read-only checks. No Git mutation, services, dependencies, Docker, live datastore/provider, packaging, README or Stage 02. STOP for visual review.

## Cohesive Modals, Compact Authentication and Project Pages — Focused Local Reproduction

The 2026-12-14 follow-up implements the owner's modal/client-validation request and subsequent smaller authentication and file-consistent project-page requests. No native application services or live stores/provider are authorized. The installed frontend-design, shadcn, vercel-react-best-practices and web-design-guidelines (including bundled references) guide presentation/composition/state/accessibility within Scope's existing architecture.

Executed commands from client/:

```powershell
$env:SCOPE_MODAL_EVIDENCE='1'
node node_modules/vitest/vitest.mjs run tests/modalRefinement.test.tsx
$env:SCOPE_A05_OFFLINE_EVIDENCE='1'
$env:SCOPE_A05_EVIDENCE_DIR='../.stage01/project-page-refinement'
node node_modules/vitest/vitest.mjs run tests/presentation.test.tsx -t 'keeps all 20 members|presents compact project'
node node_modules/vitest/vitest.mjs run tests/components.test.tsx tests/projectComponents.test.tsx tests/validation.test.ts tests/hooks.test.tsx -t 'unchanged metadata|upload dialog open|deletion pending|creates and edits projects|empty-project delete confirmation|replacement cancel|requires replacement confirmation|bounded PDF|metadata edit rejects|upload suppresses'
npm run build
npm run typecheck
npm run format:check
```

Results: 10 modal + 2 project presentation + 10 selected existing regression cases PASS; unrelated cases skipped. No full client or server suites. Tests exercise initial quiet fields, live invalid/valid feedback, submit-all-required/no-request behavior, exact Unicode/name/description/file constraints, file removal/reselection/native cancellation/drop, focus trapping/restoration/Escape, duplicate and pending guards, server-operation failures, unchanged successful operation pathways through selected existing cases, canonical project metadata and all 20 members. The final production build/typecheck/format checks PASS. Build was repeated only after browser review found CSS sizing and invalid-border specificity discrepancies; no extra regression rerun for those CSS-only fixes. Initial logs retain the test assertion/typing corrections documented in CONTEXT.

From root after production build:

```powershell
node .stage01/visualModalsProjects.mjs
git diff --check
```

The existing local Playwright package and installed Chrome are used because no equivalent browser MCP was available. The offline harness renders actual component synthetic markup with final compiled CSS and intercepted original local font/logo bytes; no Next/Express service, real credentials or HTTP datastore/provider. It blocks unexpected requests. This is isolated presentation evidence; interaction behavior is established separately by targeted RTL, not by claiming static DOM is hydrated.

Final browser outcome: 144 state/viewport presentations PASS at 1448x1086, 390x844 and 320x844. Modal captures cover all seven operation variants in initial/valid/pending/failure, with partial/invalid for text forms and selected-file for upload/replacement. Bounds, real weights, placeholder weights, circular header icons, disabled pending footers and footer reachability are checked. Project captures cover two canonical PDF/TXT members, empty, all 20 members and completed answer; metadata/icons/actions/row weights and normal page scrolling are checked. Auth captures cover Login/Register default and typing-error states with maximum 480px card, 30px desktop/26px narrow heading and 42px fields/buttons. No horizontal document overflow; tables/cards retain their own scrolling.

Evidence:

- .stage01/modal-refinement/: tests-final.log (10 PASS), regressions-final.log (10 PASS), project-tests.log (2 PASS), build-final.log, typecheck-final.log, format-final.log, diff-final.log, visual-run.log, visual-final.json and markup/. All per-variant/state/width screenshots plus footer captures are retained. Inspect upload-selected-1448.png, replace-initial-390.png, create-project-initial-1448.png, edit-document-invalid-390.png and delete-document-initial-1448.png.
- .stage01/project-page-refinement/: project-details-two-{1448,390,320}.png, project-details-empty-_.png, project-members-20-_.png, project-ask-two-_.png, project-ask-20-_.png and project-ask-answered-\*.png; bottom-viewport Ask captures, visual-final.json and markup/. Inspect desktop Details/Ask and mobile completed-source/20-member strip. Full-page captures of a sticky composer are supplemented by bottom screenshots.
- .stage01/auth-refinement/: refreshed login-default/register-default/login-typing-errors/register-typing-errors screenshots at all three widths and visual-final.json. Earlier authentication validation test results remain authoritative; this follow-up changes only authentication CSS size. Historical comparison images remain at .stage01/a05-visual-reiteration/after/ (including prior project, upload, delete and auth views) and the owner's provided references.
- Exact changed application/test paths, skill applications, remaining reference differences and scope confirmation are listed in the latest CONTEXT section. No local font acquisition was needed: existing Poppins Light/Regular/Medium files provide the requested 300/400/500 weights.

Pending owner visual review. Verified backend/API/session/RAG/SSE/mutation/cache/replacement/empty-only deletion behavior preserved. A05 overall remains IMPLEMENTED, UNVERIFIED pending later acceptance; PLAN 02 NOT YET BUILT. Stage 02 NOT RUN; no Git mutation, dependency installation, Docker, native services, live stores/provider, packaging, README or successor work. Next authorized action NONE — STOP.

## Datastore Recreation Exception and Final Stage 01 Closure — 2026-12-14

The owner separately authorized only recreating MongoDB/Qdrant containers and ensuring new internal collections. This completed exception is distinct from the offline UI campaign above and does not establish or authorize Stage 02 acceptance. No project containers or labeled datastore volumes existed at inspection; existing pinned images were reused. No data reset or deletion was executed.

Actual executed provisioning commands (historical reproduction; do not rerun without runtime authorization):

```powershell
# From repository root; starts only the two datastores using existing images.
docker compose up -d --no-deps --force-recreate --pull never --wait --wait-timeout 120 mongodb qdrant
# From server/; existing additive collection/index setup only.
npm run db:setup
npm run vector:setup
# From repository root; final service-state inspection.
docker compose ps -a
```

Both setup commands passed. Docker/tsx required execution outside the restricted sandbox after initial access/Windows user-lookup failures. Private configuration was read through existing setup paths; credentials were not printed or modified. No service code, schema, dependency or Compose configuration changed.

Read-only verification used the existing MongoDB driver and local Qdrant collection metadata endpoint with bounded connection/request timeouts. It confirmed MongoDB scope with writable primary and users/sessions/files/projects, all zero documents and required unique/owner/TTL indexes; Qdrant scope green with zero points, 768/Cosine vectors and required keyword/BM25 indexes. No data contents, paid provider call, ingestion or application workflow was used as evidence.

Current infrastructure baseline: scope-mongodb-1 is healthy and scope-qdrant-1 is running with green collection; ports are loopback 27017/6333. Both remain running at the owner's request. Four fresh Compose datastore volumes and the scope network were created. The historical all-stopped baseline does not describe this new owner-requested state. No application service was started. Future runtime work must preserve this actual baseline unless separately authorized otherwise; no automatic teardown/reset is part of closure.

The pending UI closure subsequently re-read existing passing results only: 22 targeted cases; production build, typecheck, formatting and diff checks; 144 offline visual presentations. It introduced no additional application edits or test campaign. Exact commands/screenshots/changed-file inventory and actual skill usage are retained in the preceding section and CONTEXT. This final closure changes only those two evidence documents.

Stage 01 focused refinement is FINISHED / IMPLEMENTED & VERIFIED within the local UI/client-validation boundary, pending owner visual approval. Existing verified implementation contracts remain unchanged. A05 overall acceptance remains IMPLEMENTED, UNVERIFIED; Stage 02 NOT RUN; Git mutations NONE. STOP. Await a separate Stage 02 instruction; no native acceptance, packaging, provider work or successor action follows automatically.

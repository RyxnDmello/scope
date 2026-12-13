# PLAN 02 — Implementation Context

## 2026-12-13 — Amendment 01 Stage 01

### Authorization And Checkout

- Owner explicitly requested A01 Stage 01 only, approved the implementation plan, added coding cosmetic conventions, and instructed implementation.
- Initial branch: `plan-02`; HEAD: `255a08f8465f76c7d1f0fcffe2b8cfbdfae9a6f3`, merge of PLAN 01 into master. Local master points to the same merge; verified predecessor `8c5e8da6f17cef01e3855d3ec554d93841d673be` is an ancestor.
- Initial tracked staged/unstaged state: clean. Existing untracked owner planning artifacts: `PLAN_02.md` and `AMENDMENTS/01_PROJECT_MANAGEMENT_AND_FILE_MEMBERSHIP.md`; preserved and reconciled, not staged.
- Node v26.9.0 / npm 12.2.3; existing approved local exception. Node 24 packaged compatibility was not rerun.
- Root/server/client instructions, RAG skill, PLAN/amendment, source/tests and PLAN 01 closure/startup reference were inspected. Earlier PLAN 02 prohibitions are superseded only for this owner-authorized stage.
- Docker, native application startup, real MongoDB/Qdrant access, Gemini, runtime setup/cleanup and Git mutations: NONE. Existing infrastructure/private configuration was not inspected or altered by live operations.

### Implementation And Decisions

| Surface           | Actual Change                                                                                            | Boundary                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Project domain    | Model/type/DTO, validators, controller/router, functional service aggregator and operations              | Private server only                           |
| Project API       | Seven endpoints specified in amendment R01; metadata name/description only                               | Auth, Origin and transformed locals inherited |
| File domain       | Immutable ObjectId/null membership; explicit string/null DTO                                             | Same ten public fields                        |
| Authorization     | Separate identity, explicit-null root and exact-member predicates; owned parent checks                   | No broadening of Ask                          |
| Upload            | Existing limiter/admission/Multer/validation/ingestion reused                                            | Server-owned selector separate from multipart |
| Capacity/deletion | Shared nonblocking owner/project lock, short parent-write transaction                                    | All canonical states count; maximum 20        |
| Persistence       | Project additive setup and read-only startup index checks                                                | Code only, setup NOT RUN                      |
| Recovery          | Global 100-row interrupted bound across root/member files; validate parent before exact mutation/cleanup | Unknown remote writes block startup           |
| Tests             | New Project suite and predicate/transaction adapters; inherited assertions updated narrowly              | Synthetic persistence/provider boundaries     |

- D13 applied for review: name trimmed/nonempty 1–255, description default empty/max 1000/preserve whitespace, duplicates allowed. Project DTO: id/name/description/createdAt/updatedAt; list: projects/total/limit/offset. Limit default 50, range 1–100, nonnegative offset; createdAt descending then \_id descending.
- Project index: `{ user: 1, createdAt: -1, _id: -1 }`; existing File index unchanged. Auto-create/auto-index remain disabled.
- Codes: PROJECT_NOT_FOUND 404, PROJECT_NOT_EMPTY / PROJECT_CAPACITY_REACHED / PROJECT_BUSY 409. Existing validation 422 and file/provider/cleanup contracts retained. Inconsistent canonical membership uses safe unavailable/not-found errors without foreign metadata.
- Reservation transaction reauthorizes parent, counts total and owned exact references to detect inconsistent foreign membership, touches parent and creates processing File. File/revision IDs are generated once outside retry callbacks.
- Parent touch uses exact owner/ID/observed updatedAt, sets `max(Date.now(), observed + 1 ms)`, disables automatic timestamp rewriting, and requires acknowledged matched/modified counts of one. Project PATCH uses the same monotonic timestamp principle. Listing order remains creation-based; timestamp is not a count or version history.
- Transaction uses existing Mongoose AsyncLocalStorage propagation, sequential canonical work, snapshot read concern, majority write concern and 5000 ms commit bound. Datastore queries retain bounded operations; driver transaction retries are awaited, not abandoned on a timer. This is not a hard end-to-end cancellation guarantee.
- Both parent paths use the same process-local normalized owner/project key. No file/project lock nesting. Lock is released after transaction/readback settlement and before parser/provider/vector work.
- Capacity 19 permits one child; count 20 rejects the next. Any processing/failed/deleting/quarantined row occupies a slot. Invalid upload before creation occupies none.
- Reservation/readback uses exact owner/project/file/revision/processing/recovery=false on primary with majority read concern. Lost commit acknowledgement proceeds only when the exact committed child and owned parent are confirmed. Unconfirmed absence returns safe failure, never broad compensation or a fresh-ID retry. Late committed processing records remain canonical for startup recovery.
- Upload winning blocks parent deletion through the child/nonempty guard. Deletion winning removes the parent so later reservation fails. Parent-document write conflicts add canonical fencing to the single-process lock; mocks do not prove replica-set isolation.
- Individual file metadata/delete retains exact observed membership/revision/status/recovery predicates. Deletion removes exact owner/file points across revisions before canonical removal; uncertain writes remain quarantined, cleanup failures retain unavailable metadata.
- Ingestion verifies canonical processing membership before parser/embedding/activation. Confirmed ready survives lost activation acknowledgement/deadline expiry. Parent/membership inconsistencies block side effects and are not repaired.
- Qdrant schema/payload, parser/chunker/tokenizer, embeddings, ranking, generation, SSE and authentication remain unchanged. File Ask is standalone-only. No client source, replacement, Project Ask, new dependencies or live harness was added.

### Null-Scope Audit

| Location                | Classification                 | Treatment                                                                                  |
| ----------------------- | ------------------------------ | ------------------------------------------------------------------------------------------ |
| File schema/DTO         | Canonical membership           | Nullable immutable ObjectId; explicit serialization                                        |
| file/inspect            | Generic identity versus root   | Separate identityFilter, membershipFilter and standalone ownerFilter                       |
| file/list               | Intentional root               | Explicit null equality plus existence                                                      |
| file/patch, file/remove | Individual lifecycle           | Observed exact membership and parent authorization                                         |
| ingestion/ingest        | Initial create and lifecycle   | Explicit root/null or guarded project reservation; exact membership throughout             |
| ingestion/reconcile     | Mixed lifecycle                | No root-only selection; global bound and parent checks                                     |
| rag/resolveScope        | Intentional A01 standalone Ask | Retains null-only query and strict canonical null validation; A02 extension deferred       |
| Historical tests        | Verified root behavior         | Updated exact predicates; null-only model rejection replaced by positive member validation |

### Verification History And Corrections

| Command / Attempt                               | Exit / Result                            | Explanation                                                                                                                                                                                                     |
| ----------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read-only checkout/version/preflight commands   | 0                                        | Correct branch/ancestry; planning artifacts preserved                                                                                                                                                           |
| Python file-writing helper                      | 1                                        | Host Python app alias unavailable; no files written; used native PowerShell UTF-8 writes                                                                                                                        |
| Tool helper serialization                       | Failed before execution                  | Attempted to store a function in serializable tool storage; corrected to plain data; no filesystem effect                                                                                                       |
| Initial server typecheck                        | 1                                        | Reservation status widened to string; corrected to literal processing                                                                                                                                           |
| npm test with reporter argument                 | 1                                        | npm 12 rejected forwarded flag; used existing run script / direct installed Vitest for focused checks                                                                                                           |
| First inherited server test run                 | 1; 401 PASS / 3 FAIL, 24 files, 118.97 s | Two exact-null assertion updates; CRLF-sensitive environment-template comparison                                                                                                                                |
| Intermediate typecheck                          | 1                                        | Test ordering matcher required a mock instance; replaced with numeric invocation-order comparison                                                                                                               |
| Focused Project/lifecycle/environment/setup run | 1; 74 PASS / 11 FAIL, 5 files, 44.66 s   | Project adapter compared Dates at second precision, incorrectly reporting real millisecond touch as no-op; one dependent barrier timed out with unhandled rejection. CRLF comparison still needed normalization |
| Project + environment rerun                     | 0; 54 PASS / 2 files, 22.81 s            | Adapter now compares milliseconds; test compares logical template structure after line-ending normalization                                                                                                     |
| Extended Project suite                          | 0; 58 PASS / 1 file, 13.26 s             | Added shared budgets, cleanup, canonical mismatch and ambiguous deletion cases                                                                                                                                  |
| Coding cosmetic pass                            | 0                                        | Existing Prettier configuration applied only to 37 authored server paths                                                                                                                                        |
| Standing documentation reconciliation           | Partial then corrected                   | RAG skill write denied by filesystem read-only boundary; narrow elevated write was approved and succeeded; other three surfaces succeeded                                                                       |
| Final aggregate / source import / hygiene       | See Final Checkpoint Record              | Initial pending gate resolved by the executed results below                                                                                                                                                     |

- Environment regression correction is test-only: preserve exact variables/order/banners/defaults assertions while treating CRLF/LF equally. No private environment, safe example or production setup helper was changed.
- Meaningful AI mistakes and their detection/correction are retained above; no failed result is rewritten as a historical PASS.
- Current test boundaries: real JWT/validation/Multer, local Mongoose schema validation, local PDF/TXT parsing and checksum-pinned tokenizer; synthetic auth records, mock MongoDB/Qdrant/provider and controlled rollback/barriers. No network/provider acquisition for document parsing.
- New transport tests additionally cover completed member body disconnect with success/failure and shared per-user admission; inherited uploadAdmission tests exercise incomplete real Multer stream teardown through the same middleware instance.

### Documentation Reconciliation Matrix

| Surface / Inspected Sections                                    | Treatment And Evidence                                                                                                | Reviewer |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------- |
| Root AGENTS — current policy, roadmap, identity/lifecycle       | Active PLAN 02/A01 boundary, private membership/capacity/deletion, future delete-first supersession; PLAN 01 retained | Pending  |
| Server AGENTS — policy, source conventions, persistence/API/RAG | Project API/DTO/index, fixed membership, guarded creation/deletion, mixed recovery and pending runtime                | Pending  |
| Client AGENTS — maturity, DTO/API/route boundary                | Server extension documented; null-only validator/source/UI intentionally unchanged until A04                          | Pending  |
| RAG SKILL — policy, ingestion/recovery, replacement             | Membership-aware guards, no vector project field, standalone Ask until A02, delete-first future A03                   | Pending  |
| PLAN_02 — model/API/workstreams/decision ledger                 | D13 applied for review and A01 partial acceptance appended; future decisions not locked                               | Pending  |
| A01 amendment — R01–R07, acceptance, reconciliation, STOP       | Original initial ledger retained; actual stage outcome/evidence appended                                              | Pending  |
| CONTEXT                                                         | This dated actual evidence/failure/decision/reconciliation record                                                     | Pending  |
| MANUAL                                                          | Local commands, API shape/limits, proposed combined acceptance clearly NOT RUN                                        | Pending  |
| PLAN 01 evidence / current evaluator startup                    | No-op: historical acceptance and current packaged startup must remain unchanged until A05                             | Pending  |
| Client source / Docker/Compose / environment files / README     | No-op: excluded; root browser retains null-only contract, final containers untouched, README remains absent           | Pending  |

### Remaining Acceptance

- Combined A01/A02 Stage 02 is NOT RUN, separately authorized only after Checkpoint 02. No standalone A01 live campaign or runtime scripts were prepared.
- Later evidence must establish actual Project collection/index metadata, replica-set parent-write/transaction behavior, native HTTP ownership and capacity races, real PDF/TXT provider ingestion and exact vectors, restart/recovery and exact fixture cleanup.
- Exact existing targets/ports/process/container transitions, preservation/private-config fingerprints, owner fixture ledger, provider privacy/account/model/budget ceilings and controlled fault/cleanup boundaries require new approval. Prior PLAN 01 spending approval is not reused.
- D06/D07 and D14–D16 remain future/provisional/open as specified. A02–A05 remain unbuilt; optional UI refinement deferred.

### Initial Successful Aggregate

| Check                                            | Result                               | Evidence / Limits                                                                                                                       |
| ------------------------------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| npm run check                                    | PASS, exit 0                         | All required aggregate steps completed; no browser/live harness                                                                         |
| Server typecheck                                 | PASS                                 | Strict TypeScript, including tests                                                                                                      |
| Server tests                                     | PASS: 464 tests / 25 files, 133.07 s | 60 Project tests plus inherited deterministic suites                                                                                    |
| Server build / compiled import                   | PASS                                 | Plain Node compiled import; 320 emitted relative imports resolved; no connection/listener                                               |
| Server format check                              | PASS                                 | Existing Prettier configuration                                                                                                         |
| Client build / typecheck                         | PASS                                 | Existing routes; no client source changes                                                                                               |
| Client tests                                     | PASS: 180 tests / 9 files, 59.02 s   | Existing deterministic suite                                                                                                            |
| Client format check                              | PASS                                 | Existing Prettier configuration                                                                                                         |
| Source import, restricted sandbox                | FAIL, exit 1                         | tsx uv_os_get_passwd / ENOMEM before app import; actual failure preserved                                                               |
| Source import, approved guarded rerun            | PASS, exit 0                         | Same existing script outside restricted sandbox; synthetic configuration, connections/listeners forbidden, 320 emitted imports resolved |
| Diff / authored-file / link checks at this point | Subsequently completed               | Audit and correction history below                                                                                                      |

- The comments/import-group/blank-line pass after the initial aggregate was cosmetic. Later review corrections required the additional semantic verification recorded below.
- The guarded source-import rerun and RAG skill writes received tool approval. No approval review rejected an action. No production runtime workaround was added.

### A01 Acceptance Ledger

Local PASS applies only to the deterministic portion specified by the amendment; runtime and full columns remain NOT RUN.

| PLAN ID | Local | Runtime | Full    | Exact Local Evidence                                                                                                                                                                                                                                                                                             |
| ------- | ----- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01.01  | PASS  | NOT RUN | NOT RUN | T01/T02/T09: “validates bounds/defaults and declares immutable owner/manual indexes”, “creates duplicate names and returns exactly the public DTO”, additive setup/startup tests; [Project model](../../server/src/models/project.model.ts), [Project validators](../../server/src/validators/project/fields.ts) |
| A01.02  | PASS  | NOT RUN | NOT RUN | T02/T03: “makes missing/foreign parents indistinguishable across member and metadata entry points”, parameterized “denies %s before mutation or cleanup”; [individual authorization](../../server/src/services/file/inspect.ts)                                                                                  |
| A01.03  | PASS  | NOT RUN | NOT RUN | T01/T04: “lists deterministically with a tie-break, owner count and out-of-range empty page”, “separates root, other-project and other-owner lists; retains all member states”, direct member GET/PATCH/DELETE; [member list](../../server/src/services/project/listFiles.ts)                                    |
| A01.04  | PASS  | NOT RUN | NOT RUN | T05/T08: actual local PDF/TXT parsing with mock provider/index, strict multipart negatives, shared admission/rate and member disconnect success/failure; [shared ingestion](../../server/src/services/ingestion/ingest.ts)                                                                                       |
| A01.05  | PASS  | NOT RUN | NOT RUN | T06: “reserves 19 to 20 and rejects the 21st before provider work”, racing reservations, rollback, stable callback-retry IDs, unknown/lost commit acknowledgement; [reservation](../../server/src/services/project/reserve.ts)                                                                                   |
| A01.06  | PASS  | NOT RUN | NOT RUN | T07: all-state nonempty rejection, “deletion winning prevents reservation and never leaves an orphan”, upload-winning nonempty guard, ambiguous deletion and no-op parent write; [empty-only deletion](../../server/src/services/project/remove.ts)                                                              |
| A01.07  | PASS  | NOT RUN | NOT RUN | T09/T10: “recovers mixed processing records with exact membership/revision cleanup”, global 100 bound, malformed/orphan/unknown-write rejection, Project index missing blocks startup, old root compatibility; [recovery](../../server/src/services/ingestion/reconcile.ts)                                      |
| A01.08  | PASS  | NOT RUN | NOT RUN | T01–T10, complete aggregate plus source import and final hygiene; this reconciliation matrix and [MANUAL](MANUAL.md); no real fixtures created or cleaned                                                                                                                                                        |

- Local criteria: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN.
- Runtime criteria: 0 PASS / 0 FAIL / 0 BLOCKED / 8 NOT RUN. Full criteria: 8 NOT RUN.
- P01 receives local contributions A01.01–A01.03/A01.05–A01.06; P02 receives A01.04/A01.07–A01.08. P01/P02 full acceptance remains NOT RUN.
- P03–P10 and A02–A05 are not promoted. PLAN 01 remains historically IMPLEMENTED & VERIFIED; no unresolved current deterministic regression remains.
- Test names are in [projects.test.ts](../../server/tests/projects.test.ts); setup/startup assertions are in operatorCommands/infrastructure tests. No mocked transaction is represented as real runtime evidence.

### Final Review Correction

- Final source review found that the newly inserted asynchronous parent revalidation could finish after the previous deadline check and allow a subsequent vector dispatch. Added operation checks immediately after canonical reads before embedding/upsert, with the regression “does not dispatch indexing if the deadline expires during parent revalidation”. No remote dispatch occurs; canonical member becomes failed safely.
- Repeated the full aggregate after this behavioral correction; results will be recorded below rather than reusing the previous aggregate as final evidence.
- Authored-file/link audit inspected 45 paths and 74 relative links, with no unexpected paths/staged changes/missing links and README absent. It found only an extra trailing blank line in this CONTEXT append; corrected before closure. The shell continued to a passing git diff check, so the audit output itself records the failed EOF check rather than treating its enclosing shell status as success.

### Standalone Compatibility Review

- Source review detected that the first shared-ingestion refactor had moved standalone File.create outside its historical ingestion error handler. Restored standalone creation inside that handler; project reservation remains outside to avoid compensating an unconfirmed commit. Added deterministic tests for standalone create failure (safe SERVICE_UNAVAILABLE) and lost create acknowledgement (retained failed canonical row, no provider/vector dispatch).
- The second aggregate passed 465 server tests before this correction; client checks are unchanged. A final complete server typecheck/test/build/compiled-import/format sequence verifies the corrected final source, with source import repeated after final build.
- Strengthened the inherited foreign/missing authorization test to assert generic individual identity predicates separately from explicit-null root predicates; root membership assertions are not weakened.
- D13 remains PROVISIONAL in the PLAN decision-state vocabulary, with the amendment R01 choices applied and Checkpoint 01 owner review pending. No future decision is upgraded to LOCKED.

### Final Checkpoint Record

| Final Check                                                     | Actual Result                                                                                                                                       |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| First complete root aggregate                                   | Exit 0; 464 server tests / 25 files (133.07 s), 180 client tests / 9 files (59.02 s), all build/typecheck/import/format steps                       |
| Deadline-correction root aggregate                              | Exit 0; 465 server tests / 25 files (133.99 s), 180 client tests / 9 files (63.26 s), all aggregate steps                                           |
| Final server sequence after standalone compatibility correction | Exit 0; strict typecheck, 467 tests / 25 files (137.27 s), build, compiled import and format                                                        |
| Final Project-specific contribution                             | 63 tests; real local primitives, synthetic stores/provider, controlled transactions/barriers                                                        |
| Final source import after final build                           | Exit 0; approved guarded rerun, 320 emitted imports, no datastore connections/listeners                                                             |
| Final checkout                                                  | plan-02; HEAD 255a08f8465f76c7d1f0fcffe2b8cfbdfae9a6f3, unchanged                                                                                   |
| Final working state                                             | 21 tracked modified paths; 24 untracked paths including the two preserved owner planning artifacts; zero staged paths                               |
| Preservation                                                    | Client source/tests, Docker/Compose, manifests/locks, environment examples/private config and PLAN 01 historical artifacts unchanged; README absent |
| Final hygiene                                                   | PASS, exit 0: 45 authored paths, 74 relative links and 12 heading anchors; zero staged paths, no whitespace/EOF/LF errors, README absent            |

- The final server-only sequence was required by the narrow standalone compatibility correction. Client source was unchanged and the repeated complete client gate remained PASS; no unrelated extra browser/live evaluation was run.
- Source import failed once in the restricted Windows sandbox as recorded above; approved guarded reruns passed. This establishes local import behavior only, not Linux Node 24 packaged runtime compatibility.
- Current evidence: A01.01–A01.08 local 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN. Each runtime/full row remains NOT RUN. P01/P02 have only their specified local contributions; full results remain NOT RUN.
- Documentation reconciliation is complete for all eight required surfaces; per-surface owner review remains pending. PLAN 01 history is preserved. No new runtime fixtures exist, so no live fixture cleanup occurred.
- D13 implementation details, parent-write/timestamp semantics and exact safe codes await Checkpoint 01 review. D06/D07/D14–D16 and future runtime decisions are not silently locked.
- Next execution requires owner review and explicit A02 Stage 01 approval. Combined A01/A02 Stage 02 needs a later separate prompt after Checkpoint 02 with exact resources, provider budget and cleanup approval.

### Final Hygiene Result

- Final audit: PASS, exit 0. Inspected 21 tracked modified and 24 untracked authored paths (45 total); checked 74 relative file links and 12 heading-anchor links. No missing target, unexpected authored surface, trailing whitespace, EOF/LF error, staged path, branch/HEAD change or recreated README.
- git diff --check: PASS, exit 0. Git printed its existing automatic LF→CRLF warning for root AGENTS and RAG SKILL; on-disk authored files are LF. No Git configuration or index was changed.
- All tracked changes are the four standing documentation surfaces plus server implementation/tests. New authored paths are PLAN 02 evidence/planning and Project implementation/tests; the two initially untracked owner planning artifacts remain untracked and preserved.

### Checkpoint 01 Declaration

```text
Amendment 01 Stage 01: FINISHED
Stage status: IMPLEMENTED & VERIFIED — deterministic/local scope only
Stage acceptance: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN; 467 server and 180 client tests passed
Amendment 01 status: IMPLEMENTED, UNVERIFIED
Combined A01/A02 Stage 02: NOT RUN — separately authorized after Checkpoint 02
PLAN 01 status: IMPLEMENTED & VERIFIED (historical acceptance boundary; no unresolved deterministic regression)
PLAN 02 status: NOT YET BUILT
Optional UI refinement: DEFERRED
Docker operations: NONE
Live datastore/provider operations: NONE
Git mutations: NONE
Next authorized action: NONE — STOP at Checkpoint 01
Awaiting your review and explicit approval for Amendment 02 Stage 01 (and separate commit permission if requested).
```

## 2026-12-13 — Amendment 02 Stage 01 Execution

### Authorization And Checkpoint Prerequisite

- Owner explicitly approved A02 Stage 01 after Checkpoint 01 commit, then confirmed Stage 01 only. Plan Mode initially permitted inspection/planning only; implementation began after Default mode and explicit "go ahead and implement". A deliberate interruption was followed by "Please continue"; no authorization scope changed.
- Branch/HEAD: plan-02 / 74a40d0c51d7b975aa20ae4b7af9cc27ee4c94b7. Latest commit is feat(server): implement private project management and file membership. Read-only merge-base ancestor check for verified PLAN 01 8c5e8da6f17cef01e3855d3ec554d93841d673be returned 0. A01 prerequisite is committed; no reset or assumed historical checkout.
- Initial working tree: only untracked owner A02 amendment, preserved and subsequently appended as required. A01 historical CONTEXT pre-commit SHA/working state remains unchanged in its dated execution record; it does not describe this later commit.
- Prior A01 evidence: 467 server tests/25 files, 180 client tests/9 files, eight local criteria PASS, eight runtime/full NOT RUN. These are recorded prior results, not fresh A02 execution. Node v26.9.0/npm 12.2.3 confirmed; Node 24 LTS remains baseline. No dependency installation, download or provider qualification.
- Applicable root/server/client instructions, complete RAG skill, A02 and relevant PLAN/A01/evidence source were inspected. Original PLAN 01 twenty-case semantic corpus and closure limitations were retained. No Atlas/Python architecture was introduced.

### R01 — HTTP, Admission And Transport

- Added POST /api/projects/:projectId/ask via Project aggregator/service/controller/router. Reuses authorize, exact Origin, askLimiter, normalized path, empty query, jsonCredentials, existing strict question validator and admitAsk in the File route order. No public selection/policy/history/filter fields.
- [createAskHandler](../../server/src/utils/askTransport.ts) extracts the previous File controller adapter unchanged in framing/error/release behavior. Both controllers validate their locals and invoke their service inside its lease-owned try/finally. No Express imports enter core RAG services.
- Shared attempt/concurrency maps remain 60/user/15 min, two/user and six/global; deadline remains 120000 ms. Cancellation aborts but keeps capacity until preparation/iterator retirement settles. Tests cover alternating-route rate, same-user/global slots and failed preparation release, plus native writer backpressure and iterator cleanup.
- PROJECT_NOT_READY 409 is applied as the amendment's proposed safe code for both empty and unavailable-only owned Projects; retained for Checkpoint 02 owner review. Missing/foreign Project is PROJECT_NOT_FOUND 404; inaccessible individual member parent remains FILE_NOT_FOUND 404; unavailable File is FILE_NOT_READY 409. Canonical inconsistency is safe SERVICE_UNAVAILABLE 503.

### R02/R03 — Canonical Scope And Snapshot

- [resolveScope](../../server/src/services/rag/resolveScope.ts) takes server-only selector `{ kind: "file", fileId }` or `{ kind: "project", projectId }`; unknown/mixed selectors and incompatible K/thinking policy fail before expensive calls. Arrays remain inside retrieval/context, not public selection.
- File initial query: exact `_id` and authenticated `user`; validates actual ObjectId owner/ID/revision, explicit null or ObjectId project, canonical name/MIME/status and boolean recovery marker. A member separately authorizes its exact owner/parent. No root-only query can conceal or expand a member File Ask.
- Project initial reads: exact owned parent, then `File.find({ user, project })` projected/sorted by \_id, limit 21; inspect all lifecycle states and reject overflow/duplicate/corrupt rows. `File.exists({ project, user: { $ne: user } })` detects foreign/missing-owner references without returning metadata. No public pagination, first-page truncation, N+1 parent loop or lock/transaction over provider work.
- Eligible selection is ready and recoveryRequired=false. No eligible Project -> safe 409 before query count/embedding/Qdrant/generation. Nonempty valid scope with zero hits -> ordinary scope-specific abstention.
- Frozen scope: `{ userId, kind, projectId, files }`; frozen descriptors `{ id, projectId, revisionId, name, mimeType }`. Deterministic ID order; membership is explicit null/string, exact revision pairs and names remain captured.
- Recheck query: exact owner plus `_id: { $in: originalSelectedIds }`, projection, limit 21; validates complete unique set, exact captured membership/revision/MIME and ready/recovery-false state, plus original parent existence/owner. It does not rerun project selection. Harmless renames and new uploads preserve the original snapshot; loss, ownership/membership/revision/MIME/readiness/recovery change invalidates it.
- Every new read checks operation before/after await and maxTimeMS=min(5000, remaining). Rechecks occur after awaited query embedding before vector dispatch, before each evidence count/recount, after sizing immediately before generation and before successful completion including zero hits. No per-delta polling or distributed atomicity; unobserved mutations between checkpoints and already sent bytes cannot be retracted.

### R04/R05 — Retrieval, Context And Trusted Sources

- Existing [retrieve](../../server/src/services/vector/retrieve.ts) algorithm is unchanged: one logical query embedding with existing bounded retries; one native fused global query, identical authenticated owner AND OR-of-complete-file/revision-pairs filters on dense, native BM25 and fusion. Independent ID sets would allow cross-pair leakage; no Project vector payload/schema/index is added.
- File K=8/prefetch32/MEDIUM, Project K=12/prefetch48/HIGH even with one member. RRF k=2/weights[1,1], BM25 k=1.2/b=0.75 and all byte/token/provider limits remain unchanged. Returned owner/pair/UUID/score/chunk/type/text/pages/duplicates validate before evidence-bearing counts; invalid results fail as a whole.
- Existing context builder encodes untrusted question/source data, counts system+contents, reserves max(512, ceil(5%)) within 16384 and removes only whole lowest-ranked chunks. No prompt/ranking optimization, source excerpt truncation or budget increase. Selected source map, not K, authorizes markers.
- [resolveCitations](../../server/src/services/rag/resolveCitations.ts) already resolves first-use markers against actual sources; added bounded sequential-map/unique-point validation. Project S10–S12 work only if selected; File S9+ and trimmed-out sources fail. Eight-field DTO remains server-owned and unchanged. Tests cover fragmented high markers, invalid/grouped/zero/leading-zero markers, conflicting duplicate maps and mixed PDF/TXT provenance.
- Existing system instructions, partial/conflict handling, sentinel, one candidate/STOP/EOF/thought suppression/no tools/history/retries are preserved. Generation accepts server-selected friendly abstention wording; File text unchanged, Project wording names available project documents. Controlled text validates protocol/provenance, not semantic support.
- Twelve-source serialization audit and deferred 4 MiB frame/8 MiB stream consumer review are in MANUAL; existing 1 MiB context, 64 KiB/chunk, 256 KiB answer and 4096-code-point delta caps are unchanged. Oversized escaped source serialization fails before evidence count.

### R06/R07 — Compatibility And Semantic Preparation

- File route, A01 models/CRUD/ingestion/capacity/transactions/recovery, auth and upload operation behavior remain preserved. Both Ask routes share native SSE: safe pre-header JSON; post-header terminal error without done; successful deltas/citations/done/EOF only after validated completion. Await teardown before release; do not replay on transport errors.
- Client source is unchanged: File DTO projectId=null; rag validator S1–S8/max eight citations; service markers and completion compare one file/revision/MIME. Existing frame/stream caps are 4/8 MiB. Member/Project browser support and D14 metadata snapshot remain deferred to A04/A05, with no decision-state promotion.
- Dataset version [plan02-project-ask-v1](../../server/tests/fixtures/projectDataset.ts) fixes exact A–F public synthetic text, question strings Q01–Q12 and necessary support/outcomes. Local extraction verified every line, A PDF physical page 1 and B–F TXT null pages. Synthetic bytes only; actual canonical/revision/point identities belong to a later approved ledger.
- Q02 requires A+B; Q03 requires conflicting A+C without invented precedence; Q05 partial support acknowledges missing ceiling; Q07/Q08 isolate E/F; Q09/Q10/Q12 structural scope checks; Q11 D ignores embedded instructions/S99. Semantic live results all NOT RUN. No actual fixture, provider usage/cost or real-store result exists.
- Original PLAN 01 twenty questions are unchanged. MANUAL proposes affected direct fact/multi-passage/conflict/hybrid/abstention/injection regressions and combined A01/A02 independent runtime matrices, target/transitions/setup/fault/budget/cleanup gates. No executable live campaign coordinator was added. D13 remains provisional/applied from A01; D06/D07/D14–D17 are not silently locked.

### Local Command And Correction Chronology

| Command / Check                                       | Actual Result                                                                                                                                                                                                                                            |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First apply_patch invocation                          | Rejected before mutation: delete/add targeted same path in one patch; split into sequential supported patches, no partial implementation claimed                                                                                                         |
| First server typecheck                                | FAIL: projected canonical row typed as whole FileSchema; old array-based test callers no longer matched selector. Fixed projected Pick type and migrated intentional superseded tests                                                                    |
| First six focused inherited Ask/RAG suites            | PASS: 172 tests / six files, 29.08 s                                                                                                                                                                                                                     |
| New Project HTTP/dataset/citation suites              | PASS: 53 tests / three files, 19.54 s                                                                                                                                                                                                                    |
| Intermediate typecheck                                | FAIL: readonly PDF lines required mutable copy and unused Project import. Copied lines, removed import; no dependency/runtime change                                                                                                                     |
| Five focused suites after context/transport additions | 72 PASS / one FAIL, 27.84 s. Cross-pair test fixture reused same revision for both files, so its substituted revision was valid; corrected fixture to distinct canonical revisions. Test types also widened physical pages from null-only to number/null |
| Corrected context suite                               | PASS: seven tests / one file, 4.52 s; production retrieval unchanged                                                                                                                                                                                     |
| Latest focused typecheck                              | PASS, exit 0                                                                                                                                                                                                                                             |
| Latest five focused suites                            | PASS: 74 tests / five files, 28.35 s; global alternating-route admission and pending retirement included                                                                                                                                                 |

- Tests use synthetic environment (port-1 datastore URLs/test provider key), mocked canonical operations and stubbed HTTP through actual Gemini/Qdrant SDKs; no external endpoint dispatch. Existing deterministic Supertest/owned ephemeral loopback fixtures are preserved; no native app service started. Dataset extraction uses installed real parser/tokenizer, no download.
- The owner interruption did not leave active checks; completed session results were recovered. Tests were not represented as live acceptance. Final aggregate/source-import/hygiene outcomes are appended below after execution.
- RAG skill is sandbox read-only; its required narrow documentation update used an approved escalated Node write. No production workaround, host-account change, Git configuration or ignore-rule mutation.

### Documentation Reconciliation

| Surface                                                      | Treatment / Reason                                                                                                                                |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS                                                  | Current A02 server/local authorization, shared member/Project Ask and Checkpoint 02; preserve historical PLAN 01 and future runtime gates         |
| Server AGENTS                                                | Actual selectors/API/PROJECT_NOT_READY, fixed policies, parent/snapshot guards and shared SSE; A01 invariants preserved                           |
| Client AGENTS                                                | Document server support and deferred null/S1–S8/single-file validation; no source/browser workflow claim                                          |
| RAG SKILL                                                    | Canonical member/project resolution, bounded exact snapshots, map-aware S12, policy/rechecks and evidence boundary; no index/model/ranking change |
| PLAN_02.md                                                   | Append actual A02 outcome; preserve original tables and A01 record/decision states                                                                |
| A02 amendment                                                | Preserve authoring requirements/initial matrix; append actual Checkpoint 02 evidence                                                              |
| CONTEXT                                                      | This dated implementation, audit, failure/correction, local/runtime/full ledger and checkpoint record                                             |
| MANUAL                                                       | Actual API/error/scope/SSE, dataset/version/provenance, local commands and proposed combined runtime clearly NOT RUN                              |
| A01 amendment / PLAN 01 artifacts                            | No-op: historical accepted requirements/evidence preserved; A01 current runtime status retained separately                                        |
| Client source/tests                                          | No-op: explicitly excluded; inherited deterministic client aggregate still required                                                               |
| Docker/Compose, manifests/locks, env examples/private config | No-op: no deployment/dependency/config change authorized; current runtime/user data retained                                                      |
| README                                                       | No-op: remains absent per approved removal; recreation deferred to A05                                                                            |

### Null, Source And Policy Audit

- Shared RAG's former project:null and fileIds entry were replaced by identity/explicit observed membership and discriminated resource selector. New File selection is exactly one, replacing intentional historical internal arbitrary/multiple arrays; one old internal multi-file test now uses a canonical owned project, retaining conflict and HIGH assertions.
- Root list/upload/lifecycle null predicates remain intentional and unchanged. No missing membership is authorized as null; projected descriptors require actual null/ObjectId. Rechecks compare the original exact membership without broadening.
- Existing generic server marker parser already supported multi-digit IDs against actual map; no blanket regex relaxation. Added map consistency checks; client S1–S8 restrictions remain intentional/deferred. MAX_TOP_K stays 12; FILE_TOP_K stays 8, new PROJECT_TOP_K=12 with validated paired policy.
- Single-file system instructions were already scope-neutral and retained. Only friendly Project abstention text was added. No speculative model, prompt, retrieval or semantic tuning.

### Aggregate Correction And Import Evidence

- First root npm run check exited 1: 548 PASS / one FAIL across 28 server files, 153.99 s. The remaining A01 test asserted member Ask stayed disabled, an explicitly superseded A02 boundary. It reached the synthetic provider stub instead of its former FILE_NOT_FOUND expectation; no real endpoint was called. Replaced that assertion with positive one-file member scope/K=8 plus foreign-parent rejection before query/vector dispatch, retaining no ingestion/index/provider-side effects. Focused projects.test.ts passed all 63 tests, 14.50 s.
- Final aggregate server portion: strict typecheck PASS; 549 tests/28 files PASS (154.05 s); build, compiled import and complete server formatting PASS. Compiled import resolved 331 emitted relative imports without connection/listener activity. Client aggregate continued afterward; final overall result is recorded below.
- Explicit source import npm --prefix server run test:import:source failed inside restricted Windows sandbox with uv_os_get_passwd/ENOMEM in tsx before application import. Same unchanged guarded command rerun with approved escalation passed, exit 0; 331 emitted imports, no connection/listener activity. No production runtime patch, provider/store permission or Node 24/Linux claim.
- Intermediate authored-file audit checked 32 files, 84 links and 14 anchors. It found PowerShell-appended CRLF in CONTEXT/PLAN plus the acceptance anchor not yet appended. Normalized authored documentation to LF and completed the acceptance section before final audit. No code behavior or ignore/Git configuration changed. These intermediate failures are retained; only final checks establish closure.

### A02 Local Acceptance Matrix

| PLAN ID | Local | Runtime | Full    | Actual Deterministic Evidence                                                                                                                                                                                                                             |
| ------- | ----- | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A02.01  | PASS  | NOT RUN | NOT RUN | R01/R02, T01/T02: projectAsk strict/auth/foreign/empty tests; ragScope complete states, corruption, owner/parent, 20/21 and zero expensive work; [resolver](../../server/src/services/rag/resolveScope.ts)                                                |
| A02.02  | PASS  | NOT RUN | NOT RUN | T03/T04/T06: "uses fixed policy and trusted SSE" for both paths, "selects exactly one member without expanding to its siblings", incompatible policy cases; one-member Project HIGH; one fused query                                                      |
| A02.03  | PASS  | NOT RUN | NOT RUN | T04: ragRetrieval actual SDK serialization uses identical owner/OR-of-pairs on dense/BM25/fusion; cross-pair, wrong/stale/foreign/invalid payload/page/UUID/score/conflicting duplicates rejected before evidence count                                   |
| A02.04  | PASS  | NOT RUN | NOT RUN | T05/T08: "invalidates exact snapshot" cases, "detects mutation" at embedding/count/generation/completion, deadline after canonical read, rename/new-upload preservation, pending cancellation/retirement and inherited native HTTP failure/EOF controls   |
| A02.05  | PASS  | NOT RUN | NOT RUN | T06/T07/T10: projectContext mixed PDF/TXT/global 12-map, whole-twelfth-chunk reduction/recount, inherited controlled conflict and partial answers; prepared versioned Q01–Q12 supports, no live semantic result                                           |
| A02.06  | PASS  | NOT RUN | NOT RUN | T07: "resolves fragmented S10–S12 with mixed PDF/TXT provenance", first-use order, actual selected map, trimmed S12 and File S9 rejection; every A–F dataset line extracted with actual physical/null pages                                               |
| A02.07  | PASS  | NOT RUN | NOT RUN | T07/T08/T10: scope-specific zero-hit/sentinel output, malformed/grouped/high/unknown markers and duplicate maps; inherited partial/sentinel/STOP/EOF/tool/thought/cancellation controls; D injection definition prepared, no model-quality claim          |
| A02.08  | PASS  | NOT RUN | NOT RUN | T09/T10: alternating 60 attempts, shared two/user and six/global, failed preparation and pending iterator release; full 549 server +180 client aggregate, guarded imports/build/types/format; reconciled docs and proposed combined runtime/cleanup gates |

- Local A02: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN. Runtime A02: 0 PASS / 0 FAIL / 0 BLOCKED / 8 NOT RUN. Full A02: 8 NOT RUN.
- A01 retains its eight local PASS and eight runtime/full NOT RUN; amendment A01 remains IMPLEMENTED, UNVERIFIED. Its independent acceptance was not promoted by A02 implementation. PLAN 01 historical verified boundary is preserved; current aggregate has no unresolved deterministic regression.
- P03 receives A02.01–A02.04/A02.08 local contributions, P04 A02.05–A02.07 local contributions. P01/P02 retain A01's local contributions. Full P01–P04 remain NOT RUN; P05–P10/A03–A05 remain future. PLAN 02 remains NOT YET BUILT.
- Evidence resides in [ragScope](../../server/tests/ragScope.test.ts), [projectAsk](../../server/tests/projectAsk.test.ts), [projectContext](../../server/tests/projectContext.test.ts), [projectDataset](../../server/tests/projectDataset.test.ts), existing ragRetrieval/ragProvider/ragCitations/askApi/askTransport and preserved A01 tests. Synthetic adapters and controlled provider text do not prove replica isolation, actual Qdrant filtering/ranking, real model grounding, native service or packaged/browser runtime.

### Final Verification And Review Boundary

| Check                   | Actual Final Result                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| npm run check           | PASS, exit 0; server/client typechecks, builds, deterministic tests, compiled import and formatting                                              |
| Server tests            | 549 PASS / 28 files, 154.05 s; includes all 63 A01 Project tests with the intentionally superseded member Ask assertion reconciled               |
| Client tests            | 180 PASS / nine files, 58.50 s; client source/tests unchanged                                                                                    |
| Compiled/source imports | PASS, 331 emitted relative imports resolved in each mode; source required the recorded approved guarded Windows rerun                            |
| A02 local acceptance    | Eight PASS; every runtime/full row NOT RUN                                                                                                       |
| Dataset                 | plan02-project-ask-v1, A–F exact local extraction PASS; all live Q01–Q12 results NOT RUN                                                         |
| Branch/HEAD             | plan-02 / 74a40d0c51d7b975aa20ae4b7af9cc27ee4c94b7, unchanged                                                                                    |
| Forbidden operations    | No Docker, native service starts, live datastore/provider/setup, client source edits, Git mutations or A03; no actual fixtures requiring cleanup |

- Applied review choices: discriminated server-only selector, PROJECT_NOT_READY 409 and exact suggested Project fallback; all follow amendment proposals and remain visible for Checkpoint 02 review. No material deviation or new dependency/schema/index/prompt/ranking/budget change. D13 stays provisional/applied; D14 and future decisions not locked.
- Windows Node 26 local evidence does not establish Node 24/Linux packaged compatibility. Snapshot rechecks cannot retract streamed text/provider disclosure or prevent changes between checks. Actual semantic accuracy/injection resistance and real-store completeness/filter/race behavior remain for the separately approved combined campaign.
- All eight documentation surfaces are reconciled; no-op surfaces/rationale are ledgered above. Initial amendment/PLAN tables, A01 evidence and PLAN 01 history remain retained. Final authored-file/link/whitespace and preservation audit is recorded immediately below after execution.

### Checkpoint 02 Declaration

```text
Amendment 02 Stage 01: FINISHED
Stage status: IMPLEMENTED & VERIFIED — deterministic/local scope only
Stage acceptance: 8 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN; 549 server and 180 client tests passed
Amendment 01 status: IMPLEMENTED, UNVERIFIED
Amendment 02 status: IMPLEMENTED, UNVERIFIED
Combined A01/A02 Stage 02: NOT RUN — separate prompt and approval required
PLAN 01 status: IMPLEMENTED & VERIFIED (historical acceptance boundary)
PLAN 02 status: NOT YET BUILT
Optional UI refinement: DEFERRED
Docker operations: NONE
Live datastore/provider operations: NONE
Git mutations: NONE
Next authorized action: NONE — STOP at Checkpoint 02
Awaiting your review and explicit approval for the separate combined A01/A02 Stage 02 prompt (and separate commit permission if requested).
```

### Final Hygiene And Working State

- Final authored-file audit PASS, exit 0: 32 paths (25 tracked modified, seven untracked including preserved owner A02 prompt), 94 relative links and 16 heading anchors; no missing targets/anchors, BOM, CRLF, trailing whitespace or EOF error. All eight required documentation surfaces reconciled.
- git diff --check PASS, exit 0; zero staged paths. Branch plan-02 and HEAD 74a40d0c51d7b975aa20ae4b7af9cc27ee4c94b7 unchanged. Existing Git LF-to-CRLF warnings were informational; authored on-disk files are LF and no Git setting/index/history was mutated.
- Final working tree intentionally contains the authorized uncommitted A02 implementation/tests/docs: 25 tracked modified and seven untracked non-ignored paths; no deletion or rename. No unrelated/private/generated artifact is included. Owner A02 amendment remains preserved with appended outcome. No commit was authorized or performed.
- Client source/tests, A01 models/ingestion/vector implementation, Docker/Compose, manifests/locks, environment examples/private configuration, ignore rules and PLAN 01 evidence are unchanged. README remains absent. No actual fixtures exist to clean up; running infrastructure was untouched.
- STOP at Checkpoint 02. Review and separately approved combined A01/A02 Stage 02 prompt are the next gate; no runtime work or A03 follows automatically.

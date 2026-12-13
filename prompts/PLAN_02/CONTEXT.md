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

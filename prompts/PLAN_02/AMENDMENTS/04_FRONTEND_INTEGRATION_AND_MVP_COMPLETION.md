# PLAN_02 — Amendment 04: Frontend Integration & MVP Completion

## 1. Amendment Control

| Field              | Contract                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| Project / PLAN     | Scope / PLAN 02 — Project-Based RAG & Final Submission                                         |
| Amendment          | 04 — Frontend Integration & MVP Completion                                                     |
| Area               | CLIENT implementation + integrated CLIENT/SERVER verification                                  |
| Expected branch    | `plan-02`, after committed Checkpoint 04                                                       |
| Reviewed reference | `27fb83619f7bc09df87b84d28fc25b2fb251e7dc`                                                     |
| Prerequisites      | A01–A03 independently `IMPLEMENTED & VERIFIED`; P01–P06 PASS                                   |
| Initial status     | `NOT YET BUILT`                                                                                |
| Execution          | BOTH stages; initial authorization is Stage 01 only                                            |
| Runtime            | Native production-build Next.js and native compiled Express; existing Docker MongoDB/Qdrant    |
| Exit               | Checkpoint 05 after all seven full acceptance criteria pass; STOP for separate commit approval |
| Successor          | A05 — UI Refinement, Final Acceptance & Submission, separately authorized                      |

- Authority: [PLAN 02](../PLAN_02.md), [CONTEXT](../CONTEXT.md), [MANUAL](../MANUAL.md), [A01](01_PROJECT_MANAGEMENT_AND_FILE_MEMBERSHIP.md), [A02](02_PROJECT_SCOPED_RAG_AND_ASK.md), [A03](03_DOCUMENT_REPLACEMENT_AND_REVISION_LIFECYCLE.md), [Root AGENTS](../../../AGENTS.md), [Client AGENTS](../../../client/AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [RAG Skill](../../../.agents/skills/rag/SKILL.md), [PLAN 01](../../PLAN_01/PLAN_01.md), [PLAN 01 CONTEXT](../../PLAN_01/CONTEXT.md), [PLAN 01 MANUAL](../../PLAN_01/MANUAL.md).
- Owner explicitly supersedes the foundation-only A04 policy: A04 builds the complete functional MVP and performs native browser acceptance. A05 owns application-wide polish (now planned mandatory work), comprehensive PLAN 01 + PLAN 02 final acceptance, final application images/containers, startup and submission. Do not start A05 in this amendment. Preserve prior decisions as history, not current authority.
- Owner approves the screenshot-inspired neutral-black, dark-only workspace, Poppins for all typography, root combined workspace, complete 20-member listing, shared ChatGPT-style Ask UI with document cards, D14 fresh bounded consistency snapshot, and native production-build browser acceptance.
- This specification is not execution permission by itself. Stage 02 requires a fresh explicit GO covering actual targets, service transitions, fixture writes, provider budget, controlled faults, cleanup and restoration. Git mutations are separate. No application image rebuild or recreation in A04.

## 2. Required Reading & Preflight

Read this entire amendment first, then the active PLAN, root/client/server AGENTS, RAG skill, latest CONTEXT/MANUAL and relevant A01–A03 contracts/results. Inspect PLAN 01 client/browser acceptance, safe transport and fixed corpus as necessary. Use actual source for implementation facts and executed evidence for verification; apply owner-approved supersessions without rewriting history. Do not import Atlas's unrelated stack or container policy.

- Inspect current branch, HEAD, recent history, tracked/staged/untracked changes and relevant diffs. Verify ancestry of PLAN 01 verified `8c5e8da6f17cef01e3855d3ec554d93841d673be`, Checkpoint 03 `8c427d4adae5a92c3191584cff0cab0a9e9b372c` and Checkpoint 04 reference above. Discover actual local HEAD; do not assume remote equals local or reset to the reference. Preserve owner's new amendment, reference image and unrelated edits. STOP on material conflict, unsafe overlap or missing prerequisites; no checkout, pull, staging or commits.
- Historical Checkpoint 04 records A01–A03 eight full PASS each, P01–P06 PASS, 648 server tests/31 files, 180 client tests/nine files, 347 emitted imports, types/build/format PASS. A03: 16 paid semantic cases (14 grounded, two abstentions), 93 paid requests, USD 1.459428 conservative reservations within then-approved USD 5. These are historical, not fresh results or current authorization. A03 monotonic `updatedAt` fences prevent stale same-revision lifecycle writes; preserve them.
- Previous campaign restored all four existing containers stopped and removed ledgered fixtures (300 files, 357 revisions, 119 point UUIDs, 11 projects, 19 sessions, 17 users). Actual runtime state must be reinspected during separately authorized Stage 02 preparation. Do not replay closed historical ledgers or assume old application images contain PLAN 02 source.
- Verify installed Node/npm, existing dependency graph, browser availability, local build settings and offline-safe test scripts. Node 24 remains the baseline; recorded Windows Node 26 exception does not prove Linux packaging. No opportunistic installs/upgrades. Inspect actual Poppins assets/license or establish an explicit controlled acquisition as in R01; no implicit font downloads during builds or browser requests.

| Surface           | Targeted inspection                                                                                                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Routes/layout     | `client/src/app/page.tsx`, `app/layout.tsx`, `app/files/[fileId]/page.tsx`, `app/globals.css`, existing auth routes, `components/Layout/SiteHeader.tsx`, `components/Auth/AuthGate.tsx`, `utils/navigation.ts`                                     |
| Workspace/file    | `components/File/{FileWorkspace,FileDetails,FileActions,UploadDialog,FileStatus}.tsx`, `hooks/files/`, `services/file/`, `services/file.service.ts`, `validators/file.validator.ts`                                                                |
| Session/cache     | `providers/AppProvider.tsx`, `hooks/{useClient,useFetch}.ts`, `hooks/auth/`, `services/http/client`, `config/query.config.ts`; actual session retirement and safe GET refresh behavior                                                             |
| Ask               | `hooks/rag/useAsk.ts`, `components/Ask/{AskPanel,AnswerMarkdown}.tsx`, `services/rag.service.ts`, `services/file/ask.ts`, `validators/rag.validator.ts`, `utils/parseSse.ts`; locate all remaining single-file/S1–S8 assumptions                   |
| Backend contracts | `server/src/routes/{project,file}.routes.ts`, corresponding controllers, `types/{project,file}.ts`, project validators and member list, `services/file/replace.ts`, `services/rag/resolveScope.ts`, shared Ask transport and SSE/error definitions |
| Existing tests    | `client/tests/`, `client/browser/`, `client/playwright.config.ts`, actual root/server/client scripts, original PLAN 01 browser harness and A02/A03 acceptance fixtures/coordinators                                                                |

The client currently has strict null-only membership, root-only back navigation, single-file Ask scope and S1–S8 parser/renderer. Broaden these deliberately without weakening operation-specific checks. The server already implements every required endpoint; identify a concrete defect before proposing any backend change. Do not modify backend production contracts to make the client easier to implement.

## 3. Objective & Observable End State

Deliver a working private document workspace in which an authenticated user can manage standalone documents and projects, upload members directly, ask questions of individual documents or complete eligible projects, inspect trusted citations, replace content destructively, and delete files and empty projects safely.

| Route                       | Observable end state                                                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `/`                         | Combined projects and standalone-file workspace, independent pagination, create/upload and row actions                            |
| `/projects/[projectId]`     | Owned project details, all members (maximum 20), capacity, project CRUD, direct upload, member navigation, Project Ask link       |
| `/projects/[projectId]/ask` | Shared ChatGPT-style Ask interface with compact cards for every member and project-wide eligible retrieval                        |
| `/files/[fileId]`           | Existing individual File Details and Ask, compact file card, metadata/actions/replacement, canonical parent-aware back navigation |
| `/login`, `/register`       | Existing authenticated/session flow; global Poppins/dark palette, safe return destinations                                        |

- Use a dark document-manager shell with persistent desktop sidebar, compact explorer, upload/create actions, account/logout, responsive narrow-screen navigation. The owner's supplied screenshot is structural inspiration, not permission to add teams, archives, search, nested folders, pinning, sharing or fake controls. This document is self-contained if that image is not present in the checkout; consult the owner-supplied reference if available without requiring it to be committed.
- File and Project Ask use the same visual and behavioral components: compact file icon/name/small metadata cards at top, readable question/answer area, bottom-anchored composer, streaming/stop, expandable trusted sources. All project cards are informational; no retrieval selection controls. Questions remain independent and page-visit-local, not persistent chat or conversational memory.
- Every route provides accessible loading, empty, error, pending and unavailable states; real actions work end-to-end. A failed operation must not misrepresent canonical content. No visual-only placeholder is a completed workflow.

## 4. Authorized Scope & Explicit Exclusions

| Allowed                                                                                                                                                 | Excluded                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Client types, strict validators, services, hooks, query keys, request-local scopes, retirement and safe navigation                                      | Backend feature additions, public DTO/SSE protocol changes, retrieval/ranking/model/schema/index/auth redesign                       |
| Functional workspace shell, project/member/file/Ask components, replacement dialog, responsive/accessibility baseline, Poppins and approved dark tokens | Application-wide polish pass, animations/redesign outside MVP, light/system theme, theme switcher, new product scope                 |
| Existing deterministic test infrastructure, isolated controlled browser fixtures and fresh native acceptance tooling                                    | New dependencies/frameworks, duplicate Next API/backend proxy, persistent private cache/chat history, production fault endpoints     |
| Applicable AGENTS/skill/PLAN/CONTEXT/MANUAL reconciliation                                                                                              | README generation, A05 implementation, startup packaging edits, Git operations                                                       |
| Separately approved native browser/store/provider acceptance and exact fixture cleanup                                                                  | Docker app build/pull/recreate/start, temporary app containers, network/volume reset, unrelated cleanup or unrestricted provider use |

Stage 01 is client production code plus required local tests/docs. Server acceptance-only observers/coordinators may be added narrowly, with import guards and no production behavior change. A discovered production backend regression or material contract conflict must be reported with evidence and a focused repair proposal before changing server production code. Do not bypass a failed test to preserve scope.

## 5. Inherited Contracts, Decisions & Invariants

| Decision     | State / selection                                                                                                                                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01–D07      | Retain empty-only deletion, immutable membership, all-state capacity 20, exact server-owned scopes and destructive delete-first replacement with existing lifecycle/fences |
| D08          | LOCKED: routes in Section 3; no separate `/files` or `/projects` index routes                                                                                              |
| D09          | SUPERSEDED in timing: A04 functional MVP now, A05 application-wide polished UI now planned; separate A05 authorization remains mandatory                                   |
| D10–D12      | LOCKED: final app rebuild in A05, README last, existing stack and RAG policy                                                                                               |
| D13          | Retain current applied project choices; no unrelated promotion                                                                                                             |
| D14          | LOCKED by owner: fresh complete bounded member metadata consistency snapshot before each Project Ask; no new server fields or protocol                                     |
| D15          | OPEN: specific A04 native targets, transitions, fault controls, budget and restoration require approval                                                                    |
| D16/D17      | Retain existing future startup/clean-environment decisions; A05 only                                                                                                       |
| UI           | LOCKED: neutral-black dark-only, Poppins throughout, screenshot-inspired workspace, ChatGPT-inspired shared Ask, compact top document cards                                |
| Client stack | LOCKED: existing Next.js App Router, Tailwind/shadcn, TanStack Query, Zustand, React Hook Form/Zod, native Fetch/ReadableStream, React Markdown and Playwright             |
| Runtime      | LOCKED: native compiled Express and native production-build Next.js against existing Docker stores; no application image/container changes                                 |

### Security And Public Contracts

- Express owns authentication, ownership, membership, lifecycle readiness, exact retrieval pairs and provenance. Client schemas/cache/snapshots are defensive consistency checks only. No owner/revision/selected-member overrides in Ask requests. Keep private queries gated by authenticated session generation, memory-only auth/access JWT, existing cookie/origin policy and safe logout/refresh behavior; no unsafe request replay or automatic mutation/Ask retry.
- Project DTO is exactly `{ id, name, description, createdAt, updatedAt }`. Project page is `{ projects, total, limit, offset }`. File DTO remains ten fields including `projectId: canonicalId | null`; `recoveryRequired` is internal and never exposed. File page is `{ files, total, limit, offset }`. Root lists require explicit null; member lists require exact project ID. Canonical IDs, dates, names, description and status/media bounds match actual server validators.
- Project creation requires trimmed name 1–255; description max 1000/default empty; PATCH nonempty allowlist. Duplicate names allowed. Page limit 1–100/default 50, nonnegative safe offset, existing stable order. Member cap 20 includes processing/ready/failed/deleting and quarantined records. No count fabricated from Project DTO; use verified member list. Root lists have independent pagination.
- Upload one PDF/TXT up to 20 MiB; server owns final validation. Replacement `PATCH /api/files/:fileId/replace` accepts exactly one multipart `file`; 200 ready DTO, stable canonical ID/project/name/description/createdAt, new revision, actual MIME/size. Old content irrecoverable after deletion; failure can leave unavailable record. No retries on unresolved writes or client assertion that old content survived. Preserve existing 310000 ms client upload/replace and 125000 ms Ask budgets unless verified inherited contract differs; no arbitrary timeout extensions.
- Ask question-only strict `{ question }`, existing 2000-code-point bound. File K8/MEDIUM, Project K12/HIGH; one global exact-pair hybrid retrieval, unchanged Gemini models, context and ranking. Native `delta`, `citations`, `done`, `error` events and eight-field citation DTO unchanged. Completed result requires valid terminal sequence and EOF; errors/cancel/incomplete remain provisional with no trusted citations. File S1–S8, Project S1–S12. PDF physical pages, TXT null pages, first-use marker order, unique chunk IDs, no invented sources.
- Server errors remain safe `{ error, code }`. Missing/foreign resource indistinguishable. Preserve existing status mappings including 409 capacity/busy/not-ready/not-empty, 429 admission, 503 cleanup/service and 504 deadline. Read exact server code mapping; do not invent status codes or silently translate uncertain cleanup into retryable success.

## 6. Implementation Requirements

### R01 — Dark-Only Workspace Shell, Typography And Navigation

- Use one dark-only semantic palette based on Tailwind Neutral: background `#0A0A0A` (neutral-950), sidebar/surface `#171717` (neutral-900), elevated `#262626` (neutral-800), borders `#404040` (neutral-700), muted text `#A3A3A3` (neutral-400), primary text `#FAFAFA` (neutral-50). Use accessible semantic status/focus colors with measured contrast where relevant; do not rely on color alone. Set dark color-scheme and remove conflicting automatic/system/light theme behavior. No theme switcher.
- **Use Poppins as the application-wide font family.** Apply at the root and through headings, labels, buttons, dialogs/portals, form controls, metadata, auth pages, Markdown (including code/pre) and Ask composer/citations. Remove competing primary font declarations and unintended monospace overrides; preserve whitespace and readable code presentation. Choose only necessary weights (recommended 400/500/600/700), with fallback for unsupported glyphs and font load failure, not a second intentional typeface.
- Prefer existing or locally vendored official Poppins assets with verified redistribution license/provenance and required notice, using existing Next local-font tooling or CSS `@font-face`. No new package solely for fonts, no runtime third-party font requests, no implicit build-time network download or private configuration change. If assets are absent, identify exact official source/version, needed weights and license; acquire only through explicit permitted external access, record source/license/checksums, and STOP for owner approval if environment/policy requires it. Do not silently substitute another font, fabricate a license or claim Poppins works without assets. Treat necessary licensed assets as the narrow owner-requested typography addition, not authorization for arbitrary downloads.
- Establish reusable workspace/sidebar and main-content layout without duplicating auth state or introducing unnecessary routing/provider layers. Preserve skip link, focus, account/logout and visible revocation failure across logout. On narrow screens keep navigation usable and composer accessible; no mandatory desktop-only workflow or uncontrolled horizontal page overflow.
- Extend `safeDestination` for exact approved `/projects/:id` and `/projects/:id/ask` paths in addition to existing File Details/root; reject external, protocol-relative, malformed and unapproved destinations. Use validated canonical project membership for file back/delete navigation. No client authorization based on URL or guessed parent.

### R02 — Strict DTOs, Input Contracts And Domain Services

- Update `file.validator.ts` to accept explicit nullable canonical project ID; reject omitted/malformed membership. Add strict Project DTO/page/create/patch validators and strict replacement file-only input. Preserve exact public fields and normalize route IDs using established validation. Use existing form and response helpers.
- Extend existing parseFile/list/upload/get/update/remove paths: operation-specific validation must replace the old global null-only assumption. Root list/upload still require null; member list/upload require requested project; direct file GET/PATCH/replace validate exact file ID and expected membership when known. Reject duplicate IDs, pagination mismatch, malformed totals and extra fields. Project list and detail/create/update parse exact DTO/status; project delete requires 204.

| Method | Endpoint (under `/api`)                        | Successful response       |
| ------ | ---------------------------------------------- | ------------------------- |
| GET    | `/projects?limit=...&offset=...`               | 200 Project page          |
| POST   | `/projects`                                    | 201 Project DTO           |
| GET    | `/projects/:projectId`                         | 200 matching Project DTO  |
| PATCH  | `/projects/:projectId`                         | 200 matching Project DTO  |
| DELETE | `/projects/:projectId`                         | 204                       |
| GET    | `/projects/:projectId/files?limit=20&offset=0` | 200 complete File page    |
| POST   | `/projects/:projectId/files`                   | 201 ready member File DTO |
| POST   | `/projects/:projectId/ask`                     | 200 native SSE            |
| PATCH  | `/files/:fileId/replace`                       | 200 ready File DTO        |

- Use ordinary Project/File domain service functions and aggregators through the existing native request client; no JSX or React state inside services. Reuse multipart assembly where appropriate without allowing replacement metadata overrides. Let Fetch set multipart boundary; do not manually set content type. Replacement validates same file ID/membership and new revision, stable descriptive metadata and canonical MIME/bytes against expected operation data where known; handle legitimate concurrent metadata differences as consistency failure/refetch, not proof of rollback. Do not infer MIME from preserved filename extension.
- No new API, project count endpoint, owner field, recovery flag or alternate retrieval path. Validate existing server errors and safely present operation-specific guidance. No per-project N+1 member queries to decorate root cards.

### R03 — Domain Hooks, Session Isolation And Invalidation

- Reuse existing `useFetch`, session-generation authority, TanStack Query and file retirement mechanism. Introduce project hooks for list/detail/members/create/update/remove/upload and replacement hook; prefer minimal shared hook/helper extraction over a new state architecture. All hooks use established conventions and existing React Hook Form/Zod patterns.
- Query keys are session-qualified. Preserve existing root list/detail keys; add project list `(generation, limit, offset)`, detail `(generation, projectId)` and complete members `(generation, projectId)` under `private/generation/projects`. Share the complete member query between Project Details and Ask; root pagination independent. Do not mix root and project lists or reuse previous-session data. Invalidate only relevant current-generation keys, with broader scoped invalidation only when necessary to reconcile unknown membership.
- Fetch all members in one GET with limit 20, offset 0; require returned limit/offset, total <=20, files.length === total, distinct IDs and exact project membership. A concurrent list/count inconsistency is a safe unavailable/refresh state, not a complete list or authority; do not silently truncate. Include every lifecycle state in capacity and top cards.

| Mutation                   | Required cache/retirement treatment                                                                                                                                  |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project create/edit/delete | Lists, exact detail; deletion retires project streams, removes detail/member cache and reconciles lists                                                              |
| Standalone upload          | Root lists, including ambiguous failure                                                                                                                              |
| Member upload              | Exact members and project detail; no optimistic ready or capacity increment                                                                                          |
| File metadata edit         | Exact detail and containing list; name-only edit preserves historical source names                                                                                   |
| File replace/delete        | Retire affected File Ask and project exchanges before dispatch of destructive action; exact detail and containing list revalidate after success or ambiguous failure |
| Logout/account switch      | Retire all old generation streams, queries, mutation completions and callbacks; clear private cache as inherited                                                     |

- Prevent duplicate submit and unsafe replay, including authentication refresh paths and transport timeout/disconnect. Preserve existing safe GET retry behavior only. Use current session/generation/route/lifetime guards for every completion, onSuccess navigation, invalidation and error callback; no stale callback populates another account. Cancel or fence older metadata reads so they cannot overwrite later mutation state; reconcile unknown outcomes via explicit GET, not mutation replay.
- For destructive actions, keep Ask unavailable while pending and until fresh canonical metadata is reconciled. Failed refresh must not re-enable an old ready snapshot. Handle pending operations across navigation/remount within the existing session authority; do not imply client cancellation stopped server-owned work. Observed new upload does not expand an already captured Ask scope. No private data persistence, global chat store or new provider.

### R04 — Shared File/Project Ask, D14 Snapshot And Strict SSE

- Generalize existing `useAsk`, `rag.service.ts`, `rag.validator.ts`, file Ask service and `AnswerMarkdown.tsx` into a shared scope-aware path. Suggested internal discriminated scope: `{ kind: "file", file: { fileId, revisionId, mimeType } }` or `{ kind: "project", projectId, files: readonly CitationFile[] }`. Preserve one transport/parser and one exchange lifecycle. The scope object stays client-local, never sent as request authority.
- At each explicit Project Ask submission, perform a fresh complete member GET (not stale cached data/partial page). Await it under the request lifetime, validate completeness, capture immutable ready descriptors with exact file/revision/MIME and session/project identity, then dispatch question-only POST. Do not equate public ready with authoritative server eligibility: hidden recovery marker remains server-owned. Empty/no publicly ready members show unavailable and no POST; server may still reject due to actual readiness. Failed metadata refresh blocks POST and offers explicit refresh/retry. File Ask uses validated current file identity and readiness; revalidate after observed mutation/uncertain outcome.
- Every citation must match one captured descriptor as a complete pair and MIME-appropriate page provenance. Never validate independent file/revision sets or accept server-supplied membership blindly. Keep source names/excerpts from validated server citation DTO; do not overwrite them with current UI filenames or treat metadata rename as a revision change. Server snapshot may legitimately differ if content changes between metadata read and Ask: reject unrecognized/mismatched citations, keep exchange incomplete, offer explicit refresh and manual retry. Do not automatically broaden map/replay POST. State that this validates cited evidence consistency only, not the server's complete uncited scope or access authorization.
- Preserve strict streaming sequence: zero or more delta events, exactly one citations event, exactly one done event and valid EOF; server error never becomes done; invalid JSON, unknown/duplicate/out-of-order events, missing EOF, invalid UTF-8, late/trailing content and malformed payload fail closed. Enforce exact content type, read cancellation/reader teardown, inherited terminal-close deadline and byte limits. Only completed validated answers expose trusted citations. No raw HTML, remote images/links or untrusted model-created navigation. Retain source-anchor focus/inspection accessibility and first-use ordering; reject grouped, leading-zero, unknown, repeated citation entries and invalid marker syntax. Repeated valid inline references are allowed with one citation per first use.
- File markers/citation count capped at 8; Project capped at 12, including exact S10/S11/S12. Reject S9–S12 for File and S13+ for Project. Validate source IDs against actual selected citations, unique point UUIDs, nonblank result and abstention without citations/markers. Test fragmented markers and adjacent valid references, malformed nested markers, duplicate chunk IDs, cross-pair and wrong-page citations, controlled high-source sequences and unsafe Markdown.
- Review actual server Unicode code-point delta bound (4096) versus current client's UTF-16 `.max(4096)`; align client validation to code points while retaining answer 256 KiB and excerpt 64 KiB bounds. Check actual serialized JSON/frame escaping and full S12 cases against inherited 4 MiB frame/8 MiB stream limits, including worst valid control/Unicode payloads. Keep existing caps if sufficient; if a legitimate server payload exceeds them, document concrete bound, propose smallest bounded client correction and seek approval for any material protocol/security-limit change. Never remove caps or widen limits merely to pass a test.
- Extend existing retirement to project scope and captured file descriptors. On route/session retirement, project deletion, replacement/deletion of a captured member or observed incompatible revision/readiness, abort affected readers, fence late callbacks and hide obsolete completed/provisional exchanges immediately. Preserve sibling/other-scope independence, stable snapshot names, and new-member non-expansion. If subsequent fresh metadata observes a change, retire affected prior exchanges rather than attach obsolete citations to current content. No global polling or distributed atomicity claim; earlier disclosed provisional text cannot be retracted outside the client. A new user question is independent, not a history request.

### R05 — Combined Workspace And Complete Project Management UI

- Extend root `/` to show projects and standalone documents as separate, independently paginated sections, with upload and create-project actions. Compact rows/cards show validated names, descriptions where appropriate, file MIME/size/status and timestamps. Sidebar provides actual workspace/section/project navigation; bounded real project links with a way to reach the complete paginated list. No fake counts, unsupported search/filter controls, nested folders, pinning, bulk or teams. Handle duplicate project names by canonical ID.
- Add thin protected Project Details route, project metadata create/edit and empty-only delete confirmation, member upload, complete list and capacity `total / 20` including all states. Reuse existing upload/metadata/file-action components and dialogs through explicit scope where justified. Disable upload at observed capacity, but handle server capacity races/errors without optimistic count. Nonempty project cannot be deleted; show explanation, retain authoritative server check if stale UI permits attempt. No cascade, detach, move or hidden additional reservation.
- Project rows link to canonical `/projects/:id`; member file rows use existing `/files/:id`. Project Ask link goes to `/projects/:id/ask`; project deletion success returns to workspace, member deletion returns to validated project (standalone to root). Invalid/foreign/missing resources share safe unavailable states; no disclosure or endless loading. Handle independent list failures, empty lists, page shrink after deletion and refresh. Preserve existing file actions and root-only list semantics.

### R06 — File Details, Replacement And ChatGPT-Style Ask UI

- Extend existing File Details, do not create separate member File Ask route. Derive parent link from validated File DTO; on inaccessible parent/file show safe error and workspace fallback, never trust arbitrary `returnTo`. Display MIME/size/status from canonical DTO even if extension differs. Preserve metadata editing, individual delete and existing citations. Provide safe failed-file replacement and cleanup guidance; quarantined state may be hidden, so backend rejection is authoritative.
- Replacement dialog accepts one PDF/TXT only and clearly states old content is permanently removed, failed replacement may leave document unavailable, and name/description/membership remain. Explicit destructive confirmation; cancel before dispatch does not mutate. Disable duplicate/conflicting controls while pending; do not auto-close/replay or imply cancel after dispatch restores old content. On success or failure refetch metadata, retire obsolete Ask, show safe status/retry guidance and only restore Ask once current ready identity confirmed. Preserve actual server cleanup/recovery errors and require explicit manual retry from eligible state.
- Use one Ask panel and shared message/composer/source components for File and Project. For both, top document area shows a file icon per document with filename, canonical PDF/TXT label, size, compact readiness metadata. Project shows all up to 20 cards (including unavailable), wrapped or bounded horizontal overflow accessible by keyboard; no selectable retrieval filters. File shows its one document. Top header identifies scope and parent/back navigation. Indicate ready/unavailable counts as public metadata, not a guarantee of retrieval or a list of cited sources.
- ChatGPT-inspired presentation: centered readable message column, user question bubble, streamed assistant Markdown, bottom-anchored responsive composer with send/stop, bounded scroll area, sensible scroll-follow without stealing focus, expandable trusted source summaries including file name/excerpt/PDF page or TXT provenance. Reuse safe renderer and source navigation; optional copy of completed text only if actual interaction implemented. No chat history persistence, multi-turn model context, attachment picker inside Ask or model selector.
- Empty/no ready state, pending, provisional, canceled/incomplete, answered, abstained, safe retry/refresh and post-header errors must be visibly distinct. Keep partial text marked incomplete without authoritative source links. Labels, keyboard submit, multiline composer, focus/dialog return, aria status, contrast and mobile usability must work; no extensive animation or aesthetic refinement beyond the approved MVP structure. Poppins applies to all of these surfaces.

### R07 — Verification Assets And Reproducibility

- Prepare focused deterministic tests, browser journeys and a small frozen synthetic dataset for Section 8; reuse original PLAN 01/A02/A03 fixture definitions when appropriate without editing historical corpora. Name/version the A04 manifest; pin exact text, file format, expected supports, old/new revisions and expected provenance, plus relevant negative controls. Validate local fixture extraction if needed without provider calls; no invented evidence.
- Reuse suitable prior native acceptance/Playwright utilities, but not their hardcoded checkpoint, closed ledger, continuation state or budgets. Keep new observer/fixture tooling minimal, opt-in, import-safe and isolated from production. Journal every synthetic identity and revision before actual writes, including collection insert paths; guard paid dispatch before sending. Do not create production fault endpoints, browser secrets or a second backend.

## 7. Stage 01 — Implementation & Local Acceptance

Execute R01–R07 in order where dependencies require. Both the foundation and functional MVP pages are part of Stage 01; do not defer page-level work to A05. Implement/tests/docs only, no live native services or browser workflows against actual stores. Use existing synthetic/mocked transport/store/provider boundaries; isolated component/transport browser controls only if offline-safe and explicitly distinguished from integrated runtime. Prepare fresh runtime campaign proposal, not execute it.

| Test group | Deterministic required assertions                                                                                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| T01        | Strict Project/File DTOs, root/member separation, canonical IDs, complete list/capacity, duplicate/malformed/mismatched response rejection     |
| T02        | Every endpoint/method/body/status, strict multipart file-only replacement, actual MIME, metadata preservation, safe error paths                |
| T03        | Session-qualified query keys, mutation invalidation, old-read fencing, current-generation callbacks, no stale account data, no unsafe replay   |
| T04        | Safe auth return routes, deep-link invalid/foreign states, logout failure visibility, route/stream cancellation and remount                    |
| T05        | Fresh D14 fetch-before-POST, complete20/empty/inconsistent list, exact pair+MIME validation, no client authority, explicit mismatch retry      |
| T06        | SSE Unicode/fragmentation/byte limits/EOF, S1–S8 vs S1–S12, malformed/nested/grouped/unknown markers, invalid citations, safe Markdown, cancel |
| T07        | Replacement confirm/cancel/pending, duplicate submission, ready/failed/ambiguous result, fresh metadata before Ask, no old revision display    |
| T08        | Workspace/project CRUD, independent pagination, 20 members without member pagination, all-state capacity, upload and empty-only delete         |
| T09        | Shared Ask UI, top cards, member navigation, correct MIME/provenance, incomplete and abstained states, retirement/no late updates              |
| T10        | Dark-only/Poppins computed style and assets, responsive layout, keyboard/focus/forms/accessibility; controlled tests where supported           |
| T11        | Existing PLAN 01 client behavior and server regression, types/build/format/imports, fixture/helper guards and documentation                    |

Run actual installed scripts after confirming offline safety. At minimum:

```bash
npm run check
npm --prefix server run test:import:source
git diff --check
```

- Run focused client suites and applicable controlled checks; root aggregate must include server/client tests, typecheck, build and formatting. Preserve established import-smoke guards. If Windows sandbox source import fails before imports (`uv_os_get_passwd`/ENOMEM), retain original failure and request appropriate guarded rerun rather than production workaround. Verify local-font build succeeds without unexpected outbound network, no missing asset/license, and browser-ready font CSS. No package upgrades, lockfile changes, implicit font downloads or live service startup. Record exact test counts and failures/corrections, not historical counts as targets.
- Inspect all changes including untracked files, source hygiene, new asset/license provenance, no secrets, no unrelated server/packaging changes. Reconcile docs per Section 10. Complete local/runtime/full matrix and STOP. Implementation complete with all local criteria passed is Stage 01 `IMPLEMENTED & VERIFIED` within local scope only; overall A04 `IMPLEMENTED, UNVERIFIED`. P07 full NOT RUN. Report actual incomplete status otherwise.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

**NOT AUTHORIZED by this document or Stage 01 success.** Execute only after owner review and explicit approval of a consolidated, exact native campaign. The purpose is to verify the functional MVP through actual browser requests, not repeat the complete backend semantic campaign or prematurely exercise final packaging. A05 owns comprehensive PLAN 01 + PLAN 02 final acceptance.

### 8.1. Proposed Runtime And Approval Gate

| Component          | Proposed actual target                                                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Browser            | Existing Playwright/Chromium or installed Chrome according to verified current config; isolated synthetic browser contexts                           |
| Client             | Current native Next.js production build (`npm --prefix client run build` then `npm --prefix client run start`), localhost:3000                       |
| Server             | Current native compiled Express; normal initialization/real HTTP on localhost:8080, single writable server                                           |
| MongoDB            | Existing Docker `scope-mongodb-1`; historical `127.0.0.1:27017`, database `scope`                                                                    |
| Qdrant             | Existing Docker `scope-qdrant-1`; historical `127.0.0.1:6333`, collection `scope`                                                                    |
| Provider           | Existing approved Gemini models/account, synthetic documents/questions only, fresh hard budget                                                       |
| Old app containers | Existing server/client containers remain stopped; preserve actual container/image identities, including latest-tag vs retained-reference differences |

Historical names/ports/context are proposed, not current observations. Reinspect actual runtime only after applicable read-only preparation approval; no Stage 01 Docker CLI. Present one consolidated Stage 02 GO request before starts/writes/paid calls, including:

- Reviewed branch/source/build identity, actual Node/npm/Playwright/browser versions, installed local assets/tokenizer, native commands and exact listeners. Actual Docker context and all container/image/network/volume identities, running/stopped state, target database/collection and compatible indexes; preserve private config fingerprints without displaying credentials. Stop on unknown target, conflicting listener/writer, unrelated processing/quarantine or material drift. Existing `projects` index was added in A01/A02; no expected setup or schema change. Any missing index/setup requires explicit additive approval; no automatic reconciliation of unrelated rows.
- Exact necessary service transitions (start only existing stores if stopped; old app containers stay stopped), native process lifetime and shutdown, fresh artifact paths and ledger. Confirm exact origin/cookie/localhost API configuration. Use compiled app with acceptance-only observers only where needed; normal app initialization, real listener, auth/routes/SSE/stores/provider remain exercised. No simultaneous native writable server. No source/build overlap with live workers; stop/await before rebuild. No new Docker resource, image build/pull/tag, app start/recreation, Compose up, volume/network change or temporary application containers.
- Freeze synthetic dataset/expected answers, browser journeys, exact controlled faults and intended evidence boundaries. Use actual browser requests for core happy path; controlled request interception may exercise rare failures and high citation IDs but cannot establish live retrieval, authentication, mutation or grounding. Avoid uncontrolled delayed remote writes and destructive operations on existing data. Explain required test-only fixture mutations and pre-write journaling before approval.
- Propose conservative hard ceilings derived from actual chunk/token/operation counts, current provider/model documentation, verified account/privacy settings, configured retries and expected semantic cases. Include USD cap; aggregate paid dispatches by document count/embed/query count/embed/context count/generation; chunk/query ceilings, reserved input/output including thinking, failed/unknown requests and retries; no automatic refund for ambiguity. Keep existing at-most-two transient embedding retries and no automatic generation/count retry. Reserve durably before actual dispatch; stop before overrun. Prior A03 USD 5 authorization is exhausted, not reusable. Published price estimates are not invoice verification; provider budget remains OPEN until owner approves.
- Exact ledger path, cleanup method for each synthetic owner/session/project/file/revision/point UUID, preservation inventories/digests, approved restoration disposition and failure/blocker policy. Capture baseline before writes; verify fixture absence first. Never delete unrelated data, clear unknown-write marker by zero count, replay historical campaign or silently repeat paid answers. Obtain separate approval for any actual unknown-write resolution or budget/target expansion.

### 8.2. Native Browser Journeys

Use existing `client/browser/` and Playwright conventions; keep historical PLAN 01 controlled tests/results intact. Ensure actual requests, UI assertions, canonical/store observations and dispatch counts correlate by fixture identity; use bounded condition/event waits rather than fixed sleeps. Extend per-test timeout only with observed operation-specific justification (upload/replacement may exceed historical 60-second test default); never hide an application deadline. Sanitized screenshots/trace if needed only for synthetic data, no JWT, credentials or private contents.

| Case | Native workflow and required observable result                                                                                                                                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B01  | Register/login/logout, reload and session restoration; protected deep links return to approved route; no private pre-auth fetch or unsafe redirect                                                                                                                 |
| B02  | Actual standalone PDF/TXT upload and File Ask; root-only listing, trusted PDF/TXT citations and status; preserve PLAN 01 workflow                                                                                                                                  |
| B03  | Create/edit/open project, duplicate names remain distinct; root projects and standalone lists independently paginated; no fake membership counts                                                                                                                   |
| B04  | Actual direct member PDF/TXT uploads, canonical membership and root exclusion; all members loaded once; 20 all-state capacity and over-capacity control without unnecessary paid uploads                                                                           |
| B05  | Actual Project Ask combining distinct member evidence, fresh complete map before POST, trusted file/revision/page/excerpt and correct terminal EOF                                                                                                                 |
| B06  | Member File Details/Ask uses same route/panel and one file only; return to actual parent; sibling fact excluded                                                                                                                                                    |
| B07  | Confirm/cancel replacement, actual member PDF↔TXT replacement, same file ID/name/description/member, new revision/MIME/size; old state retired; changed project and member answers                                                                                 |
| B08  | Actual standalone replacement with changed fact and source MIME; same canonical identity and root isolation; old-only evidence excluded                                                                                                                            |
| B09  | Invalid media/multipart before destructive work, controlled failure after cleanup and lost/ambiguous response; no old-ready resurrection, refresh/explicit retry and safe cleanup guidance                                                                         |
| B10  | Cancel Ask, navigate during stream, logout/account switch and replace/delete captured file; no late updates, trusted completion or automatic replay; new upload does not expand captured map                                                                       |
| B11  | Nonempty project deletion disabled/explained; actual backend rejection under stale/controlled UI boundary; unchanged canonical children                                                                                                                            |
| B12  | Delete all member files then empty project, standalone deletion; correct back navigation, cache/list shrink, all-revision point removal                                                                                                                            |
| B13  | Two isolated synthetic accounts; foreign project/file URLs, stale metadata/cache and account switch; same safe missing/foreign behavior and zero unauthorized AI/vector dispatch                                                                                   |
| B14  | Controlled S9–S12 valid Project rendering, File S9+ rejection, malformed/truncated/extra SSE, UTF-8/Unicode and limits, mismatched revision and explicit refresh; distinguish control vs live evidence                                                             |
| B15  | Restart approved native app and existing stores only as authorized; valid project/member/revision persists; browser reload restores current session/data; no unrelated recovery mutation                                                                           |
| B16  | Desktop and narrow viewport, keyboard focus/skip/dialog/scroll/compose/stop/citations, visible errors and contrast, dark-only computed theme and actual Poppins font loading across auth/workspace/Ask/dialog; no remote font requests or overflow blocking access |

The B04 capacity control, B09 rare fault controls, B10 race controls and B14 high-source cases may use settled synthetic store fixtures or isolated controlled response tests as appropriate; label actual browser/API/store/provider boundaries separately. Normal paid paths must be actual end-to-end. Do not claim an intercepted response proves a real-store write or model grounding. Do not fill all 20 members with paid ingestion merely to test capacity.

### 8.3. Frozen Semantic Journey

Proposed small synthetic corpus; Stage 01 freezes exact source text, distinctive old-only/new facts, media/page provenance and expected assertions. Prefer exact reuse of relevant prior fixture definitions; add A04-specific fixtures without modifying historical corpus or results.

| Fixture                                         | Content / purpose                                                                               |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| U1 standalone PDF                               | Independent support-policy fact and physical PDF page provenance                                |
| U1 standalone TXT                               | Support window 09:00–17:00 UTC and distinct old-only code, null-page provenance                 |
| U1 project P1 PDF A                             | 25 annual leave days and old-only identifier                                                    |
| U1 project P1 TXT B                             | Unused leave expires March 31, unchanged sibling                                                |
| Replacement TXT A2                              | 30 annual leave days; omits old-only identifier                                                 |
| Standalone replacement PDF                      | Changed support hours; TXT→PDF, distinct revision                                               |
| U1 sibling project/root and U2 foreign controls | Distinct nonoverlapping facts/codes; exercise actual isolation with minimal necessary ingestion |

At least the following paid semantic outcomes must be evidenced through the browser: initial standalone fact and citation, actual standalone changed fact after replacement, project synthesis (25 days + March 31) before replacement, individual member fact, new project synthesis (30 days + March 31) and current member fact after replacement, unsupported/old-only abstention and sibling/foreign fact exclusion. Ensure both actual PDF and TXT citations and both replacement format directions across the journey (e.g. one standalone TXT→PDF and member PDF→TXT; choose exact fixtures and freeze at Stage 01). Exercise distinct positive-control excluded evidence rather than an absent-from-store-only assertion. Use actual observed authorized retrieval pairs/hits/selected context and trusted source metadata; score all required support, factual entailment, partial/abstention, isolation and terminal state independently. Preserve raw sanitized events and first-delta/complete latency, provider reservations/usage and actual failures. No automatic paid reruns or prompt/ranking tuning to make tests pass. Stop on genuine semantic failure, diagnose and obtain any needed fresh budget approval. A05 runs full original PLAN 01 corpus and complete PLAN 02 evaluation/acceptance; A04 focused campaign does not replace those results.

### 8.4. Final Runtime Verification, Cleanup And Restoration

- Run approved controls, then actual paid browser journeys and persistence checks with the reviewed build. Observe provider reservations and exact request/terminal results; no expensive calls on rejected/unauthorized requests. Preserve test failure/correction chronology. If narrow harness fixes are necessary within approval, retain failing evidence and rerun affected unverified controls only; do not replay successful paid cases. Material implementation change requires review and affected local/runtime regression. Rebuild native apps only after existing workers exit and approval covers it; no Docker app build.
- Await every campaign-owned browser, native request, provider and usage reader; shut down owned processes in safe order. Preserve fixture ownership if remote write genuinely unresolved; do not count-delete to clear quarantine. Clean exact ledgered all-revision points/UUIDs, then files, then empty projects, then sessions/users. Prefer normal authenticated delete where applicable, direct exact teardown only approved settled synthetic fixture cases. Confirm all identities absent; no broad owner-unqualified cleanup, collection removal or data reset.
- Compare unrelated typed canonical/index and vector payload/vector/config/index digests, private config fingerprints, existing container/image/network/volume identities and approved service disposition. Restore originally observed state (historically all stopped) unless owner explicitly chooses another compatible state; do not start outdated app containers for restoration. Report actual listener/process exits and any preservation/restoration blocker. Verify no new application images or containers.
- Complete final applicable aggregate/local/import/format/diff checks against actual final source. If only evidence/docs changed after a recorded passing final source check, document identity and targeted hygiene rather than repurchase live cases. Verify acceptance helper guards and documentation. A04 full acceptance requires all seven rows, P07, exact cleanup/preservation/restoration and reproducibility. STOP at Checkpoint 05; no Git or A05 work.

## 9. Acceptance Criteria & Evidence Matrix

Each row is independently mandatory. Record actual local, runtime and full status (`PASS`, `FAIL`, `BLOCKED`, `NOT RUN`) with supporting commands/artifacts and observed behavior. Local controlled checks alone never establish actual integrated browser/provider success.

| ID     | Stage 01 required evidence                                                                                                        | Stage 02 required evidence                                                                                                         | Local   | Runtime | Full    |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------- | ------- | ------- |
| A04.01 | R02/T01–T02: strict DTO/input/error and exact endpoint/request/response contracts                                                 | B02–B09 real authenticated API/browser DTOs, membership, multipart, safe failures                                                  | NOT RUN | NOT RUN | NOT RUN |
| A04.02 | R03/T03–T04: scoped keys, current-generation completion, invalidation and session retirement                                      | B01/B03/B04/B10/B12/B13 actual navigation/reload, cache isolation, no foreign disclosure or unsafe replay                          | NOT RUN | NOT RUN | NOT RUN |
| A04.03 | R04/T05–T06/T09: D14 complete snapshot, exact pairs/provenance, S1–S12 scoped limits, Unicode, safe Markdown/EOF/cancel           | B05/B06/B07/B10/B14 actual File/Project streams, trusted sources/semantic evidence, controlled high-source/malformed/race cases    | NOT RUN | NOT RUN | NOT RUN |
| A04.04 | R03/R06/T07: destructive confirmation, file-only replace, failure refetch, revision retirement and no replay                      | B07–B09/B10 actual replacement, old/new canonical/Qdrant evidence, ambiguous/failure/retry controls, current answers only          | NOT RUN | NOT RUN | NOT RUN |
| A04.05 | R05/R06/T08–T09: complete functional routes/UI, all20 capacity, project/member CRUD/upload/navigation/Ask                         | B02–B08/B11/B12/B15 actual full project and standalone browser workflows and persistence                                           | NOT RUN | NOT RUN | NOT RUN |
| A04.06 | R01/R06/T04/T09–T10: dark-only/Poppins, document cards, ChatGPT-style shared Ask, access/error/keyboard/focus/responsive contract | B01/B09/B10/B13/B14/B16 browser evidence of functional accessibility, real font, safe errors/citations/account isolation           | NOT RUN | NOT RUN | NOT RUN |
| A04.07 | R07/T11: focused + aggregate/import/build/format, frozen dataset, guard and documentation evidence                                | Actual final regression, approved budget/semantic ledger, exact cleanup, unrelated preservation, restoration and reproducible docs | NOT RUN | NOT RUN | NOT RUN |

| PLAN criterion | Required treatment                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| P01–P06        | Retain independently verified historical evidence; affected browser regression must pass; report any new defect without erasing historical records |
| P07            | A04.01–A04.07 full PASS after native functional MVP acceptance; revised crosswalk supersedes old A05 deferral                                      |
| P08–P10        | NOT RUN in A04; A05 owns packaged, startup and submission acceptance                                                                               |

A04 can become `IMPLEMENTED & VERIFIED` at Checkpoint 05 without packaged verification; P07 native functional status must not be confused with A05's final packaged re-verification. PLAN 02 remains `NOT YET BUILT` while mandatory A05 scope is absent. PLAN 01 retains its historical verified boundary, not a new final-package claim.

## 10. Documentation Reconciliation

| Document                                       | Required treatment                                                                                                                                                                                                                    |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS                                    | Current approved A04 both stages, A05 polish and comprehensive final acceptance, new dark/Poppins direction, native gate; preserve historical policies as historical                                                                  |
| Client AGENTS                                  | Actual Project/File contracts, full MVP routes, complete membership, scoped hooks/cache/retirement, D14, S12, shared Ask, Poppins and dark tokens, browser evidence                                                                   |
| Server AGENTS                                  | Client integration/native runtime boundary, existing API and no production change unless separately approved; preserve backend verification                                                                                           |
| RAG SKILL                                      | Client exact-pair consistency (not authorization), S1–S8/S1–S12, safe Markdown/EOF/Unicode/retirement and unchanged server retrieval                                                                                                  |
| PLAN_02.md                                     | Rename A04/A05; supersede foundation-only plan, D09 timing/polish status, D14 approved strategy, A04 requirements, both stages, A04.05–07 and P07 crosswalk, Checkpoint 05 and successor; keep initial tables/history clearly labeled |
| A04 amendment                                  | Preserve initial requirements and NOT RUN baseline; append actual deviations, stage evidence and STOP declarations                                                                                                                    |
| CONTEXT                                        | Dated owner decisions, branch/HEAD, actual code/asset provenance and contracts, commands/results/failures/corrections, local/runtime/full matrices, runtime approval/targets/budget, browser/semantic and preservation evidence       |
| MANUAL                                         | Reproducible functional routes, local commands, approved actual native startup/browser/fixture/fault/cleanup procedure, font assets and known limitations; identify unrun checks                                                      |
| A01–A03 / PLAN 01                              | Review referenced future A04/A05 policy; preserve historical evidence, append narrow clarification only if necessary; no rewrite or duplicate campaign                                                                                |
| Compose/Dockerfiles/env/manifests/locks/README | Reviewed no-op unless separate permission; README remains absent until final A05 closure, no app packaging or startup changes in A04                                                                                                  |

Record file-by-file edit-or-proved-no-op ledger and actual reviewed sections. Verify relative links, anchors where feasible, LF/EOF/no BOM/trailing whitespace and diff hygiene. Update current policy, do not erase historical failure or claim future approval already granted. D15 is campaign-specific; D16/D17 stay future. Document native Windows vs final Linux limitation, hidden recovery marker, snapshot race, no retractability of prior disclosures and controlled-vs-live evidence. Do not write implementation or verification results until observed.

A05 revised planned sequence: application-wide visual polish (including auth, workspace, file/project actions, Ask and responsive consistency), native targeted regression, packaging preparation and STOP, approved final server/client image build/recreation, comprehensive PLAN 01 + PLAN 02 acceptance against those same final containers, one-command startup/reproducibility and submission, README very last. Exact A05 stages, clean evaluator environment, budgets and polish details will be specified separately; no authorization to implement here.

## 11. Approval, STOP/GO & Completion Rules

- Stage 01 authorization covers implementation, deterministic verification, acceptance preparation and documentation. No Docker CLI, native application service startup, real-store writes/reads, Gemini or Git mutation. The only narrow external asset requirement is Poppins acquisition as specified in R01, subject to actual applicable permission; do not conflate it with runtime authorization. STOP after Stage 01 review report. Read-only Stage 02 discovery, if needed, is separately scoped; actual live GO must cover Section 8.1.
- Stage 02 only after explicit approved plan. Stop on unsafe target, material drift, backend/protocol decision, missing source/asset, unauthorized side effect, unresolved failure, unknown remote write, exceeded budget or incomplete cleanup. Preserve failures, use only approved focused corrective reruns, and request new permission for material changes. Never manufacture successful browser/semantic or preservation evidence.
- Do not build/pull/recreate or start existing application containers, alter network/volumes, start A05, polish beyond A04 MVP, generate README or commit. Checkpoint 05 is reached only after full independent A04 acceptance; separate commit authorization and next amendment approval required.

### Mandatory Stage 01 Declaration

```text
Amendment 04 Stage 01: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage status: IMPLEMENTED & VERIFIED — deterministic/local scope only (if passed)
Stage acceptance: <actual results and evidence>
Functional MVP UI: IMPLEMENTED, UNVERIFIED (if complete)
Amendment 04: IMPLEMENTED, UNVERIFIED (if complete)
Stage 02: NOT RUN — separate native-runtime approval required
Amendments 01–03 / P01–P06: <actual inherited status and affected regressions>
P07 full acceptance: NOT RUN
P08–P10: NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED (historical boundary)
PLAN 02: NOT YET BUILT
Application-wide polish: DEFERRED TO A05 (planned, not implemented)
Docker / live datastore / Gemini / native app service / Git operations: NONE
Next authorized action: NONE — STOP
Awaiting owner review and explicit Stage 02 target/budget/fault/cleanup/restoration approval.
```

### Mandatory Stage 02 Declaration

```text
Amendment 04 Stage 02: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage acceptance: <actual results and evidence>
Amendment 04 full acceptance: <actual count out of seven>
Amendment 04: <IMPLEMENTED & VERIFIED only if all mandatory criteria PASS>
Functional MVP UI: <actual status>
Amendments 01–03 / P01–P06: <actual inherited status and affected regressions>
P07: <actual full result>
P08–P10: NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED (historical boundary)
PLAN 02: NOT YET BUILT
Application-wide polish: DEFERRED TO A05
Fixture cleanup / unrelated preservation / runtime restoration: <actual results>
Application image builds/recreation: NONE
Git mutations: NONE
Checkpoint 05: <reached or blocked, with reason>
Next authorized action: NONE — STOP
Awaiting owner review, separate commit authorization and explicit A05 approval.
```

Replace conditional success wording with actual incomplete/blocked outcomes when applicable. The STOP declaration is not permission to proceed.

## 12. Required Explain-Back

At Stage 01 report observed implementation rather than repeating the proposal:

- Actual branch/HEAD/ancestry, initial/final change inventory and preserved unrelated work. Explain all R01–R07 implementation decisions, changed components, exact routes, service/DTO/error contracts and no unintended backend/dependency changes. Show Poppins asset provenance/license/weights/local loading and actual dark semantic tokens; explain responsive workspace and document cards/Ask shared composition.
- Explain exact query keys/invalidation, complete member count and D14 fetch-before-POST, request-local descriptors, public-ready vs server eligibility, mutation/route/session retirement and no unsafe replay. Show S8/S12, code-point/byte-bound reasoning, trusted citation matching/Markdown/EOF/cancellation, concurrent mismatch guidance and no conversation persistence.
- Explain destructive replacement confirmation, pending/ambiguous state/refetch and stale response fencing; demonstrate canonical membership/MIME navigation and all-state capacity. Report actual local tests, counts, commands, failures/corrections, local/runtime/full matrix, documentation edit/no-op ledger, frozen fixture manifest, outstanding checks, and exact proposed Stage 02 campaign for approval. End with Stage 01 STOP.

At Stage 02 additionally report actual approved targets/process/build/container identities, browser version, provider/privacy/budget scope and observed dispatch/usage, B01–B16 actual results with live vs controlled distinctions, semantic questions/answers/support/ranks/citations and terminal evidence, replacement identity/old exclusion, account isolation and retirement, accessibility/font evidence and known limits. Report all fixture identities/revisions via sanitized ledger, exact cleanup counts, unrelated preservation, service restoration and no application image changes. Record final local checks and independent seven-row matrix/P07 crosswalk. Explain all remaining gaps or blockers and STOP at Checkpoint 05; no A05 or Git action.

## 13. Observed Stage 01 Completion — 2026-12-13

- Original requirements and initial NOT RUN acceptance baseline above are preserved. This appended report records actual local execution, not Stage 02 permission or results.
- Branch `plan-02`, HEAD `27fb83619f7bc09df87b84d28fc25b2fb251e7dc` retained; no Git mutation. Full implementation explain-back, source/asset provenance, failure/correction chronology and file-by-file edit/no-op evidence: [CONTEXT](../CONTEXT.md#a04-stage-01--2026-12-13).
- Implemented R01–R07: complete combined workspace, project/member workflows, shared scoped Ask and destructive replacement, neutral-black dark-only/Poppins, fresh complete bounded member snapshots, exact-pair citation consistency and mutation/session retirement. Verified backend contracts remain unchanged.
- Actual aggregate: PASS exit 0; 648 server tests/31 files, 273 client tests/13 files, both builds/typechecks/format and 347 compiled imports. Guarded source imports: 347 PASS. Offline eight-fixture/twelve-question qualification, asset/journal guards and controlled local font/style checks PASS; prepared live browser definitions only listed, not run.

| Criterion                                            | Independent Local Result | Runtime | Full    |
| ---------------------------------------------------- | ------------------------ | ------- | ------- |
| A04.01 — DTO/HTTP contracts                          | PASS                     | NOT RUN | NOT RUN |
| A04.02 — Cache/session retirement                    | PASS                     | NOT RUN | NOT RUN |
| A04.03 — Snapshot/stream/provenance                  | PASS                     | NOT RUN | NOT RUN |
| A04.04 — Replacement/reconciliation                  | PASS                     | NOT RUN | NOT RUN |
| A04.05 — Complete functional routes/workflows        | PASS                     | NOT RUN | NOT RUN |
| A04.06 — Shared UI/fonts/accessibility controls      | PASS                     | NOT RUN | NOT RUN |
| A04.07 — Regressions/assets/docs/runtime preparation | PASS                     | NOT RUN | NOT RUN |

- Proposed Stage 02 targets, B01–B16 controls, twelve frozen semantic cases, fresh maximum twelve generations/USD5 budget, durable reservations, exact cleanup/preservation/restoration and actual-target discovery gate: [MANUAL](../MANUAL.md#a04-stage-02-proposed-native-campaign--not-run). Historical store state is not a current observation. Observer/coordinator wiring must be completed and reviewed before live GO.
- Actual prohibited Stage 01 operations: NONE. No Docker CLI, live stores, Gemini, native application services, app packaging, A05 implementation, README or Git mutation. Known limitations remain native Windows versus final Linux, public-ready versus hidden eligibility, concurrent snapshot drift and inability to retract prior disclosures.

```text
Amendment 04 Stage 01: FINISHED
Stage 01: IMPLEMENTED & VERIFIED — deterministic/local scope only
Stage acceptance: 7/7 local PASS; runtime/full NOT RUN
Functional MVP UI: IMPLEMENTED, UNVERIFIED
Amendment 04: IMPLEMENTED, UNVERIFIED
Stage 02: NOT RUN
Amendments 01–03: independently IMPLEMENTED & VERIFIED; deterministic regressions PASS
P01–P06: inherited PASS independently; deterministic regressions PASS
P07 full / P08–P10: NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED — historical boundary
PLAN 02: NOT YET BUILT
Application-wide polish: DEFERRED TO A05 — planned, not implemented
Docker CLI / live datastore / Gemini / native app service / Git mutations: NONE
Checkpoint 05: NOT REACHED
Next authorized action: NONE — STOP
Awaiting owner review and explicit Stage 02 runtime authorization.
```

## 14. Observed Stage 02 Completion — 2026-12-13

- Owner separately approved both native runtime and implementation. Actual targets/transitions, fresh twelve-generation/USD5 ceiling, controlled faults, browser and exact cleanup/restoration were executed within the approved boundary.
- Main20261213-native-01: actual Chrome/native Express/Next/MongoDB/Qdrant,8 ingestion/replacement payloads and12 frozen questions;64 settled provider requests,USD1.065120 conservative reservations. Independent review:9 grounded answers/3 correct abstentions. Focused20261213-coverage-01 has every paid ceiling0 and zero requests.
- Complete actual B01–B16 evidence, semantic/source/rank/context/latency/usage review, retained harness failures/corrections, source/build/process identities and fixture ownership: [CONTEXT](../CONTEXT.md#a04-stage-02--2026-12-13). Reproduction and safe teardown: [MANUAL](../MANUAL.md#a04-stage-02-actual-native-reproduction).
- Final aggregate PASS:648 server and273 client tests, builds/typechecks/format and347 compiled/source imports. Final guards/assets/offline extraction/font checks PASS. Production source/font bytes unchanged during Stage02.
- Main34 files/39 revisions/12 point IDs/11 projects/14 sessions/3 users and supplement one of each identity are individually absent. Unrelated canonical/vector/index/private preservation PASS; all four original containers stopped, images/network/four volumes unchanged, all owned native processes/listeners closed. No app packaging, README, A05 or Git mutation.

| Criterion                                         | Local | Runtime | Full |
| ------------------------------------------------- | ----- | ------- | ---- |
| A04.01 — DTO/HTTP contracts                       | PASS  | PASS    | PASS |
| A04.02 — Cache/session retirement                 | PASS  | PASS    | PASS |
| A04.03 — Snapshot/stream/provenance               | PASS  | PASS    | PASS |
| A04.04 — Replacement/reconciliation               | PASS  | PASS    | PASS |
| A04.05 — Complete functional workflows            | PASS  | PASS    | PASS |
| A04.06 — Shared UI/fonts/accessibility            | PASS  | PASS    | PASS |
| A04.07 — Regression/semantic/cleanup/preservation | PASS  | PASS    | PASS |

```text
Amendment 04 Stage 02: FINISHED
Stage acceptance / Amendment 04 full acceptance: 7/7 PASS
Amendment 04 / Functional MVP UI: IMPLEMENTED & VERIFIED — native functional boundary
Amendments 01–03 / P01–P06: independent verification retained; affected regressions PASS
P07: PASS
P08–P10: NOT RUN
PLAN 01: IMPLEMENTED & VERIFIED — historical boundary
PLAN 02: NOT YET BUILT
Application-wide polish: DEFERRED TO A05
Fixture cleanup / unrelated preservation / runtime restoration: PASS / PASS / PASS
Application image builds/recreation / Git mutations: NONE / NONE
Checkpoint 05: REACHED
Next authorized action: NONE — STOP
Awaiting owner review, separate commit authorization and explicit A05 approval.
```

- Initial NOT RUN tables, original requirements, Stage01 local-only declarations and historical failed/corrected evidence remain preserved. Native acceptance does not establish new final Linux container acceptance; known hidden-recovery/snapshot-race/prior-disclosure limits remain unchanged.

- D15 actual disposition: A04 campaign separately approved and closed; future runtime approval remains open. D13/D16/D17 unchanged. Final link/anchor/LF/EOF/diff audit and203-file production-source comparison PASS; retained original path-label error/correction is recorded in CONTEXT.

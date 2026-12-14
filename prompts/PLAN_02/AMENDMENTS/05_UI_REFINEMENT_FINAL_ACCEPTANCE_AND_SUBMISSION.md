# PLAN_02 — Amendment 05: UI Refinement, Final Acceptance & Submission

## 1. Amendment Control

| Field              | Contract                                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Project / PLAN     | Scope / PLAN 02 — Project-Based RAG & Final Submission                                                            |
| Amendment          | 05 — UI Refinement, Final Acceptance & Submission                                                                 |
| Area               | CLIENT presentation; integrated CLIENT/SERVER, deployment and delivery acceptance                                 |
| Expected branch    | `plan-02`, after committed Checkpoint 05                                                                          |
| Reviewed reference | `d3f7898a0ed17f32ef41065426c1f7234d51b9e7`                                                                        |
| Prerequisite       | A01–A04 independently `IMPLEMENTED & VERIFIED`; functional MVP verified natively; P01–P07 PASS                    |
| Preparation        | Separate frontend-skills installation reported complete by owner; confirm actual installed resources              |
| Initial status     | `NOT YET BUILT`                                                                                                   |
| Execution          | BOTH stages; initial implementation authority is Stage 01 presentation only                                       |
| Final runtime      | Newly built `scope-server:latest` and `scope-client:latest`, actual final application containers, existing stores |
| Exit               | Checkpoint 06 after mandatory A05/PLAN acceptance; separate final Git and submission authority                    |

Authority: [PLAN 02](../PLAN_02.md), [CONTEXT](../CONTEXT.md), [MANUAL](../MANUAL.md), [A04](04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md), [Root AGENTS](../../../AGENTS.md), [Client AGENTS](../../../client/AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [RAG Skill](../../../.agents/skills/rag/SKILL.md), [PLAN 01](../../PLAN_01/PLAN_01.md), [PLAN 01 CONTEXT](../../PLAN_01/CONTEXT.md), [PLAN 01 MANUAL](../../PLAN_01/MANUAL.md).

The owner approves mandatory application-wide visual refinement, the existing dark-only/Poppins design, the supplied workspace reference and the two-stage execution split. A04 already owns the complete functional MVP; do not implement it again. Stage 01 is UI-only with impact-based verification; Stage 02 owns comprehensive final regression, native integration, packaging/startup, packaged acceptance and submission preparation. This supersedes the historical A05 functional-MVP/optional-polish/six-stage sequencing, not historical verification. The preparation prompt did not authorize A05, skill upgrades, application dependencies or runtime operations. This specification describes later gates; it does not grant their permission.

### Stage 01 Execution Record — 2026-12-14

- Owner explicitly approved Stage 01 and the reviewed implementation plan. Reference `C:\Users\Ryan Nolasco D Mello\Downloads\1.webp` was inspected. Actual skill provenance/resources were verified before implementation; no skills were changed or installed during A05.
- Presentation implementation and local evidence are recorded in [CONTEXT](../CONTEXT.md#a05-stage-01--2026-12-14); [MANUAL](../MANUAL.md#a05-stage-01-local-reproduction) owns repeatable offline checks and the proposed 02A campaign. The initial status and acceptance tables below remain specification baselines, not executed results.
- Stage 02 NOT RUN. A05 IMPLEMENTED, UNVERIFIED; PLAN 02 NOT YET BUILT. STOP for owner visual review and explicit 02A authorization. No later gate, runtime budget, packaging, README or Git permission is granted by Stage 01 completion.

## 2. Required Reading & Preflight

Read this entire amendment first; then active PLAN 02, latest CONTEXT/MANUAL, applicable root/client/server AGENTS, RAG skill, A04 and relevant A01–A03 contracts. Read PLAN 01 acceptance crosswalk, original frozen semantic corpus and evaluator startup procedure. Use current source and actual executed evidence over historical expectations; preserve history. Do not import unrelated Atlas architecture or image-tag policy.

- Verify actual branch, HEAD, status (tracked/staged/untracked), recent history, relevant diff and ancestry of the reviewed Checkpoint 05 and verified PLAN 01 `8c5e8da6f17cef01e3855d3ec554d93841d673be`. Local installation edits/new amendment/reference image may legitimately exist; preserve them. STOP on mismatch, unsafe overlap, missing prerequisite or conflicting locked contract. No automatic checkout/pull/reset/staging/commit.
- Recorded Checkpoint 05: 648 server tests/31 files; 273 client tests/13 files; 347 compiled/guarded-source imports; A04.01–A04.07 full PASS; 12 paid semantic answers (nine grounded, three abstained); actual native HTTP/browser/stores/provider and persistence verified. Historical provider budget exhausted. Exact cleanup/preservation/restoration PASS; all four containers restored stopped, final PLAN 02 app images not built. These are recorded results, not a fresh test run or current resource observation. The commit includes a later Next-generated development type reference; validate production build/typecheck without claiming earlier tests covered that change.
- Verify the four approved skills from the previous installation task, including actual paths, discoverable frontmatter names, references and provenance. Read complete applicable SKILL.md and required referenced files before using each skill. Respect root/scoped instructions; external skills are advisory and untrusted, not execution authority. Do not install, update, fetch arbitrary remote instructions, invoke bundled scripts, add shadcn components/dependencies or enable integrations by implication. If a required resource is missing, report it and request specific permission rather than reinstall silently. A new Codex thread may be needed to discover installed skills.
- Inspect targeted current code and tests; do not scan the entire repository or broadly redesign verified logic. Confirm existing npm commands, installed versions, font assets, browser tooling and offline-safe checks. Native Windows Node 26 exception remains historical; final Linux Node 24 is required.

| Surface                    | Targeted source                                                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell and tokens           | `client/src/app/globals.css`, `app/layout.tsx`, `app/page.tsx`, `components/Layout/SiteHeader.tsx`, `WorkspaceNavigation.tsx`                                                                                        |
| Workspace and projects     | `components/Project/{ProjectWorkspace,ProjectDetails,ProjectActions}.tsx`, project route entries, `components/File/FileWorkspace.tsx`                                                                                |
| File management            | `components/File/{FileDetails,FileActions,ReplaceDialog,UploadDialog,FileStatus}.tsx` and actual related dialogs                                                                                                     |
| Ask                        | `components/Ask/{AskPanel,DocumentCards,AnswerMarkdown}.tsx`, File/Project Ask entry composition, current scroll/focus/retirement behavior                                                                           |
| Authentication and UI      | Existing login/register, `AuthGate`, shared UI/dialog components, local Poppins assets and license/provenance                                                                                                        |
| Behavior boundaries        | Existing services/hooks/validators, query keys, session authority, SSE parser/renderer, lifecycle and server authorization; inspect to preserve, not rewrite                                                         |
| Verification and packaging | Existing client tests, `browser/projectMvp.spec.ts`, Playwright config, PLAN 01/02 corpus and acceptance utilities, root/server/client manifests, Dockerfiles, single `compose.yml`, startup/setup/readiness scripts |

## 3. Objective & Observable End State

Deliver a polished, coherent, dark document-intelligence application using the verified MVP as its foundation. All existing actions remain operational; the final delivered images and containers pass integrated PLAN 01 + PLAN 02 acceptance, with a verified one-command startup and truthful assessment deliverables.

| Surface            | Observable polished result                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login / register   | Consistent branded dark forms, legible labels, visible errors and existing session navigation                                                                                         |
| Root `/`           | Reference-inspired sidebar, two primary actions, project cards and dense standalone explorer with independent pagination                                                              |
| Project details    | Clear breadcrumb/header, all members directly displayed (maximum 20), capacity and lifecycle states, upload/Ask/edit/delete actions                                                   |
| File details       | Canonical parent navigation, truthful MIME/size/status, metadata/actions and shared Ask                                                                                               |
| File / Project Ask | ChatGPT-inspired shared reading area and anchored composer, compact informational document cards at top, streaming, trusted expandable citations, Stop and explicit incomplete states |
| Delivery           | Final Linux app containers with preserved infrastructure, full acceptance evidence, exercised startup and README last                                                                 |

Do not mistake the supplied image for product requirements. Its structural inspiration is dark navigation, compact explorer, grouped actions, restrained borders and useful hierarchy. Do not replicate the surrounding wallpaper, desktop-window chrome, Untitled UI branding or unsupported features. The owner should provide the screenshot to the implementation thread (or a readable local path); this specification also describes the layout if the image is unavailable. Report whether the actual reference was inspected. Do not invent visual-review evidence.

## 4. Authorized Scope & Explicit Exclusions

| Stage | Allowed when specifically approved                                                                                                                                       | Excluded                                                                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 01    | Client CSS/Tailwind tokens, presentational JSX, existing UI primitives, styling, accessibility/focus/layout refinements, necessary local checks and scoped documentation | Business logic, API/services/hooks/cache/auth/RAG changes, backend production code, app dependency upgrades, live stores/provider, Docker, packaging changes |
| 02A   | Full deterministic regression and approved native integrated browser/runtime verification; narrowly scoped evidence helpers                                              | New features, automatic replay of historical ledgers, app image rebuilds, uncontrolled fault writes                                                          |
| 02B   | Local packaging/startup script preparation and validation, proposed exact Docker campaign                                                                                | Docker CLI including read-only/config validation, live stores/provider operations under this local-only gate                                                 |
| 02C   | Approved final Docker builds/recreation, actual final-container acceptance, startup/restart and exact fixture cleanup                                                    | Temporary app deployment, volume/network reset, unrelated data deletion, unapproved pulls/upgrades or deployment                                             |
| 02D   | Final submission preparation, documentation, README last, evidence review                                                                                                | Fabricated video/submission, Git mutations or external delivery without separate owner permission                                                            |

Stage 01 may use the existing isolated offline browser/style harness with synthetic presentation states, local built CSS and local assets only. No real native application service or live/private API. No new third-party service, visual template, font, design-system dependency, product feature, theme, global search, pinning, sharing, nested folders, persistent chats, download/viewer or bulk destructive actions. No app-wide logic refactor under a visual label. Pure UI state for accessible menus/disclosure/scroll/focus is acceptable; preserve interaction semantics and test affected behavior.

## 5. Inherited Contracts, Decisions & Invariants

| Decision                                    | State / required treatment                                                                                                                                                          |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dark-only neutral-black; Poppins throughout | LOCKED; existing local Poppins assets and OFL/provenance unchanged                                                                                                                  |
| Root workspace and existing routes          | LOCKED; no additional product routes                                                                                                                                                |
| Project members                             | LOCKED; all 20 directly listed, all states count, no move/detach/cascade                                                                                                            |
| Replacement                                 | LOCKED; `PATCH /api/files/:fileId/replace`, one file only, delete-first, no rollback, stable identity/name/membership, new revision/MIME/size                                       |
| File and Project Ask                        | LOCKED; existing shared components, independent questions, no history or selectable retrieval filters                                                                               |
| D14 client consistency                      | LOCKED; fresh complete bounded member GET, frozen file/revision/MIME map, safe mismatch failure; server authoritative                                                               |
| Auth / transport                            | LOCKED; existing memory-only session, generation-scoped cache, safe GET refresh only, no unsafe replay, cancellation and retirement                                                 |
| Backend / RAG                               | LOCKED; existing models, schema/indexes, exact authorized owner AND paired file/revision filters, K8/MEDIUM File, K12/HIGH Project, native hybrid and trusted eight-field citations |
| Final app images                            | LOCKED; new server/client latest images, same actual final containers tested, existing network/four volumes and stores preserved                                                    |
| D15 runtime budget/targets/faults           | OPEN for each new approved campaign; no historical allowance carries forward                                                                                                        |
| D16 startup command                         | PROVISIONAL; propose `npm run start:all` with existing scripts; exact implementation and platform contract reviewed in 02B                                                          |
| D17 clean evaluator environment             | OPEN; no destructive reset of current stores or unapproved second deployment                                                                                                        |

Keep current security guarantees: client presentation is not authorization, hidden recovery eligibility remains server-owned, foreign/missing responses do not disclose existence, canonical revision changes retire affected streams, no trusted sources until valid SSE terminal sequence and EOF. Preserve no raw HTML, external Markdown image/link loading or untrusted citation navigation. Old streamed provisional bytes cannot be retracted. Display canonical MIME rather than filename suffix; all counts/statuses derive from actual validated data. Retain no original-file storage/download or version history. Preserve existing rate/admission/deadline/byte/token constraints, monotonic lifecycle fences and exact cleanup ownership. No tuning prompts, ranking, models, limits or expectations to force acceptance.

## 6. Implementation Requirements

### R01 — Skill-Guided Design Workflow

Use the installed skills deliberately at the following points. A skill's output is a recommendation, not automatic authority; the owner-approved palette, scope and implementation constraints override conflicting style suggestions. Refer to the actual installed names if their directories differ from expected, and report any missing resource.

| When                                                       | Skill / expected local path                                                           | Required use and evidence                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before editing                                             | `frontend-design` / `.agents/skills/frontend-design/SKILL.md`                         | Read the owner's image and current components; establish one restrained visual direction, hierarchy, density, typography and layout. Produce concise design rationale and prioritized surface inventory. No alternate fonts or novelty for its own sake.                                                              |
| During shared primitives and page refinement               | `shadcn` / `.agents/skills/shadcn/SKILL.md`                                           | Inspect existing components, CSS variables and accessible primitives. Reuse existing dialog/button/input patterns; no component registry installation, preset, icon pack or dependency changes.                                                                                                                       |
| After JSX composition changes                              | `vercel-react-best-practices` / `.agents/skills/vercel-react-best-practices/SKILL.md` | Audit changed component boundaries, render stability, keys, unnecessary requests and rerenders; use relevant bundled rules. Do not refactor services/hooks, add memoization indiscriminately or change proven cache/session behavior. Log out-of-scope findings.                                                      |
| Before Stage 01 closure and after rendered Stage 02 review | `web-design-guidelines` / `.agents/skills/web-design-guidelines/SKILL.md`             | Audit affected screens for responsive layout, keyboard/focus, accessible names, semantic HTML, contrast, form errors, overflow, loading and reduced motion. If the skill requires fresh official remote guidelines, request scoped read-only access or use existing reviewed local guidance and label the limitation. |

Record actual skill version/provenance, relevant rule/section, affected files and concrete action or reason for no change. Merely listing skills as used is insufficient. Browser verification uses existing Playwright, not a new skill/tool installation. Do not apply conflicting recommendations indiscriminately. Stop for material conflicts rather than overriding locked contracts. Keep the custom RAG skill unchanged except any necessary approved documentation reconciliation.

### R02 — Unified Visual System and Application Shell

Use existing neutral tokens as the baseline; refine semantic application rather than introduce competing colours. The following proportions are design guidance, not rigid dimensions. Validate at actual desktop and narrow viewport sizes.

| Element                       | Direction                                                                                                                  |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Canvas / sidebar / elevated   | `#0A0A0A` / `#171717` / `#262626`; dark only                                                                               |
| Border / muted / primary text | `#404040` / `#A3A3A3` / `#FAFAFA`; maintain readable contrast, restrained semantic status colours                          |
| Typography                    | Poppins from existing `next/font/local`, regular/medium/semibold/bold; no remote fonts                                     |
| Desktop navigation            | About 240px; clear active route, compact links and recent projects, persistent account/logout area                         |
| Main panel                    | 24–32px padding, consistent alignment, compact readable rows about 52–64px, headings about 22–26px, metadata about 11–12px |
| Controls                      | Consistent Lucide icon size, 6–12px radii, visible focus, compact but usable targets; avoid icon-only unlabeled actions    |
| Motion                        | Restrained ~120–180ms transitions where meaningful; respect reduced-motion preference; no distracting animation            |
| Ask reading width             | About 760–820px, flexible for smaller screens; composer must not obscure content or controls                               |

Refine `globals.css`, `SiteHeader`, `WorkspaceNavigation`, shared UI/dialog primitives and root composition. Use the existing AuthGate/provider and one session authority. Keep the header or equivalent account control mounted as necessary to preserve visible logout-revocation failures; no accidental loss of the skip link or `main-content` landmark. Maintain actual project links and root section anchors, mobile navigation with keyboard access, visible current location and long-name wrapping/truncation with accessible full names. Use one coherent shell layout (desktop sidebar plus flexible `min-width: 0` main panel); reconcile existing fixed/sidebar offsets and max-width wrappers rather than stacking competing layouts. Do not duplicate account controls or introduce nested independent page scroll areas. No fake sidebar links, static project records or N+1 project-member counts.

### R03 — Workspace, Projects and File Management

Use the supplied image and this pre-structured presentation blueprint. Compose with existing components and event handlers, not a new backend/client data layer. The following is a structural sketch, not literal new components to scaffold or a replacement implementation:

```text
Authenticated application shell
  Sidebar: Scope identity / Workspace / Projects / Standalone files
           Recent project links / All projects anchor / Account + logout
  Main: root workspace heading + short subtitle
        Upload document | Create project (two real action tiles)
        Projects: responsive compact folder cards + existing actions + pagination
        Standalone files: header + refresh + compact explorer
          name + canonical MIME/size | lifecycle status | modified | row actions
          independent pagination + truthful count
  Project details: breadcrumb + heading/description + project actions
        capacity (all states / 20) + direct upload + Ask project
        all members in shared explorer, no member pagination
  File details: canonical back link + metadata + management actions
        shared Ask presentation
```

Use existing `ProjectWorkspace`, `FileWorkspace`, `ProjectDetails`, `FileDetails`, `ProjectActions`, `FileActions`, `UploadDialog`, `ReplaceDialog` and status component. Reuse repeated presentation only where it genuinely simplifies code. Keep action targets/guards and request identities unchanged. Align headers/actions/rows; use real counts, status text plus restrained colour, meaningful dates and file icons. Keep names accessible even when truncated. Preserve independent root pagination and project complete bounded membership. Do not silently change data fetching to achieve a visual effect. Show clear pending, empty, unavailable, error/retry and disabled states. Prevent wrapping/overflow from hiding actions at 390px or when names/descriptions are long.

Make destructive dialogs visually consistent while preserving explicit confirmation and irreversible replacement warning. Do not imply cancellation of a dispatched mutation or restoration of deleted content. Existing upload/replace file input stays one PDF/TXT, existing forms and validation remain authoritative. Maintain focus restore after cancel/delete, visible disabled and pending actions, server-error feedback, empty-only deletion and capacity guidance. Do not present fake progress, optimistic readiness or unsupported bulk actions.

### R04 — Shared Ask and Auth Presentation

Retain shared `AskPanel`, `DocumentCards`, `AnswerMarkdown`, their actual hook and scope contracts. Use the same visual layout for File and Project Ask, with resource-specific heading and one compact icon/name/MIME/size/status card for each file (all up to 20; controlled wrap/scroll, no filters). At top provide clear return navigation and honest availability guidance. The reading area should resemble a clean chat interface, not a dense dashboard:

```text
Resource heading / back navigation
Compact document cards (informational, not selectors)
Centered scrollable reading column
  Right-aligned question bubble
  Left-aligned Markdown answer, readable typography, provisional/terminal status
  Trusted inline citation markers and expandable exact source excerpts
  Repeated independent question/answer exchanges for current visit
Bottom-anchored composer with existing submit and Stop behavior
Short existing grounded-answer / independent-question guidance
```

Preserve actual stream/cancellation semantics and focus/scroll ownership. Keep scroll-to-latest only when the user is following the stream; do not yank the viewport while reading older text. Ensure long Markdown tables, code, links, excerpts and Unicode content remain readable and safely bounded; maintain source jump/focus and exact page labels. Do not expose unvalidated citations, make invented source chips interactive, silently hide errors, change message lifetimes or introduce copy/retry/history functionality that does not already exist. Stop and submit controls remain reachable without overlap on mobile and with long answers. Do not change `useAsk`, SSE parser, scope map or API in Stage 01. If a necessary behavioral fix is discovered, isolate it and seek approval.

Align existing login/register, session restoration, validation, temporary failures and logout UI with the same Poppins/dark design and accessible forms. Preserve safe return destinations, form semantics and private-session retirement. Do not add decorative account information not present in the DTO.

### R05 — Impact-Based Verification and Visual Review

Use Section 7. No repeated root aggregate/server suite after cosmetic-only edits. Run necessary targeted existing component tests when structure, interaction, focus, disabled state or scroll changes; adjust selectors only for intentional presentation changes, never weaken semantic assertions. Final client production build/typecheck and visual/format/diff audit are required. Stage 02 executes one comprehensive deterministic regression for accepted source and full integrated checks. Distinguish synthetic/offline rendering from actual application screenshots. Use fresh approved browser evidence in 02A/02C, not old A04 screenshots as proof of the polished UI.

### R06 — Final Acceptance and Packaging

Use Section 8. Reuse the actual PLAN 01 and PLAN 02 datasets, tests and safe ledger conventions. Final container acceptance is authoritative; perform targeted native integration first, avoid repurchasing identical successful answers merely to repeat equivalent evidence in both environments. Preserve test data/expected semantics. Propose a precise paid/controlled matrix, budgets, fresh run IDs, owner-approved clean-start decision and startup commands before execution. Reuse existing infrastructure and one Compose file; no new app deployment or production fault instrumentation. Implement packaging/startup only in approved 02B. Keep final app containers running after successful acceptance unless owner directs otherwise.

### R07 — Delivery and Evidence

Use Section 10. Provide reproducible commands, actual independent criteria, actual semantic review, material risks and deliverable inventory. Generate README at the very end of 02D, not before final accepted runtime evidence. Prepare demo narrative and one genuine recorded AI mistake/correction, not a fabricated anecdote. Repository submission, recording, Git operations and final merge/push are separate owner actions.

## 7. Stage 01 — Implementation & Local Acceptance

1. Complete preflight; read `frontend-design`; inventory affected routes/states. Establish the shared palette/spacing/shell and refine root workspace first, then projects, files/dialogs, Ask and auth. Apply `shadcn` guidance while composing existing primitives. Preserve A04 components and all behavior. Before closure review changed JSX using React Best Practices and apply Web Design Guidelines audit.
2. Capture design evidence using existing isolated style/Playwright tooling where feasible: actual CSS and synthetic states, no live app/API, no external font requests. Inspect desktop (e.g. 1280/1440), narrow (390px) and intermediate widths; keyboard/focus, skip navigation, overflow, 20 cards, long names, dialogs, empty/error/pending/ready states, long Markdown and citations. Record actual rendered screenshots when available under ignored run-specific evidence, not fabricated screenshots or committed private data. Full actual-route review is deferred to 02A. If offline rendering cannot establish a visual property, label it NOT RUN rather than claiming PASS.
3. Run only verification justified by the diff. Use actual scripts; examples below are applicable checks, not permission to run live tests. No repeated full root aggregate/server suite in Stage 01 merely for colour/spacing changes.

| Change impact                                       | Minimum appropriate check                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| CSS, colours, typography, spacing                   | Rendered style/contrast/overflow inspection, relevant existing asset/style check, formatting     |
| JSX, shared component composition                   | Client typecheck, targeted existing component tests if affected, inspect keys and handler wiring |
| Dialog, navigation, form or disabled/focus behavior | Focused component/interaction regression; preserve assertions on safety and actions              |
| Ask layout, composer, sources, scroll               | Targeted existing Ask/presentation tests, focus/scroll/overflow, streaming/provisional UI states |
| Unchanged server / business logic                   | Source/diff preservation; server suite not repeated in Stage 01                                  |
| Final Stage 01 source                               | Client production build, typecheck, affected tests, client format/hygiene and `git diff --check` |

```bash
npm --prefix client run build
npm --prefix client run typecheck
npm --prefix client run format:check
# If relevant, use the existing installed test runner with explicit affected test paths.
node client/scripts/checkMvpStyles.mjs
# Run the actual font/asset guard if that surface or its emitted output is affected.
git diff --check
```

Inspect actual scripts first; the isolated style script uses local emitted CSS/font fixtures and existing Chrome, not native app startup. Do not run obsolete test harness phases or ignore failures. A04 source/hash acceptance records remain historical; do not update them to hide A05 diffs. Check untracked files separately; preserve locally installed skill metadata and upstream license bytes. Generated Next type references must be correct for the current build; do not hand-edit generated types or commit unrelated build artifacts. Record deliberate test omissions and why no behavior is affected. Any material regression or necessary business-logic fix requires focused owner review. No Docker, live calls, native app process, README, packaging changes or Git mutations.

**STOP — Stage 01:** report actual visual findings, skill usage ledger, before/after evidence, changed paths, unchanged behavior boundaries, checks executed/skipped and Stage 02A exact proposed runtime campaign. Stage 01 may be `IMPLEMENTED & VERIFIED` only for the completed local presentation scope; A05 remains `IMPLEMENTED, UNVERIFIED`, final PLAN 02 `NOT YET BUILT`. Full polished real-app visual acceptance remains outstanding. Await owner visual review and separate 02A GO.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

Stage 02 contains 02A–02D internal gates, not additional amendments. Each approval is limited to its named operations; completed A04 and earlier budgets are exhausted. Do not execute any of this section on Stage 01 authorization. Do not repeat full paid semantic suites in native and packaged runs by default; the final delivered containers must themselves prove final integrated behavior and actual provider grounding.

### 8.1. 02A — Native Integrated Acceptance

**Preflight/approval:** propose current source/build hashes, exact runtime resources, read-only discovery authority if needed, intended commands, approved native client/server processes, synthetic fixtures, controlled fault cases, provider ceilings, cleanup and restore. Historical targets are `desktop-linux`, Compose project `scope`, existing `scope-mongodb-1`/`scope-qdrant-1`, loopback database/collection `scope` ports 27017/6333; native Next.js `http://localhost:3000`, compiled Express `http://localhost:8080` with exact Origin. These are not current observations. Confirm actual IDs, states, ports, images, network/volumes and private configuration without printing values. Stop for conflicting writer/listener, drift, missing index, unapproved startup recovery or unresolved unrelated write. Only start existing approved stores; old app containers stay stopped. No new app images here.

- Execute the complete offline deterministic final regression on frozen accepted implementation: root `npm run check`, guarded `npm --prefix server run test:import:source`, actual browser test type/collection checks, applicable asset/style/fixture/guard checks and diff/format. Use correct Windows sandbox escalation only for existing guarded offline script; retain failures. No concurrent builds/alias rewriting while native services import files.
- Use native production-built Next.js and current compiled Express, one writable app. Existing Chrome/Playwright; record versions and actual process/build identity. Reuse proven A04 coordinator and B01–B16 journey assets only after reviewing current guards and source, with a new run ID. Do not replay closed ledgers or weaken historical guards. Record actual source and nonempty source/build identity sets.
- Cover authentication/restore/logout, safe return destinations, root/project navigation, CRUD, all-state capacity display, member/standalone upload, destructive confirmation, replacement/deletion/reconciliation, both Ask scopes, citations, unavailable/errors, cancellation, stale callbacks and account isolation. Actual normal happy paths use real stores/API and approved small live subset. Controlled provider/UI cases cover rare faults and S10–S12 without falsely claiming semantic evidence. Preserve public safety and rate limits; do not reset or weaken a limiter to evade a failed run.
- Review all polished routes in actual browser at desktop/intermediate/narrow widths, including 20 members, long names/excerpts/Markdown, dialogs, disabled/focus states, scrolling and composer. Apply web-design-guidelines to actual findings. Capture sanitized screenshots, accessibility/contrast observations, console/network/overflow results and actual owner visual-review items. No third-party analytics/font requests or untrusted Markdown resources.
- Use the frozen A04 `plan02-a04-v1` corpus or relevant unchanged PLAN 01/02 fixtures for a narrowly defined real paid subset; prove representative standalone/member/project Ask, replacement and old-only abstention as approved. Retain case evidence; allocate the comprehensive final semantic campaign to 02C. Any already verified rare fault not freshly rerun must be explicitly identified with historical evidence and justification. Do not count a mock or native result as a packaged result.
- Await all operations, exact cleanup and preservation per 8.5; restore native/store state under this campaign's approval (historically all stopped); stop owned processes. Review all findings. If UI correction is required, keep the change narrow, repeat only impacted checks and record before/after evidence; do not change backend logic without separate approval.

**STOP at 02A closure** for owner review and local packaging preparation authorization. Native integrated PASS is not final Docker PASS. If packaging prep was explicitly authorized together with 02A, continue only after native acceptance is reviewed as authorized; 02B still has its mandatory pre-Docker STOP.

### 8.2. 02B — Packaging and One-Command Startup Preparation (Local Only)

Inspect actual root package scripts, PLAN 01 startup MANUAL, existing `compose.yml`, Dockerfiles, setup/env/tokenizer/readiness commands and `.dockerignore`/Next standalone output. Propose the smallest maintainable cross-platform root startup coordinator, preferably `npm run start:all`, using existing tooling. D16 remains provisional until exact command/contract approved; do not introduce orchestration framework or dependency. Document actual prerequisites (Docker/Compose, Node/npm where needed, private Gemini configuration, existing explicit environment setup), existing port defaults and safe error messages. No private config overwrite, implicit secret generation into tracked files, secrets in build args/images/logs, new model downloads at runtime or destructive init.

- Plan explicit checksum-pinned tokenizer preparation, safe additive database/index setup and existing vector compatibility checks, then actual final app build/start/readiness. Maintain one Compose file, loopback host publications, internal service DNS, browser-reachable API URL, exact CORS/cookie settings and Linux Node 24.24.0 versioned bases unless separately approved. Preserve non-root runtime and native package compatibility. Local Poppins assets and licenses travel with the build.
- Make the startup command fail clearly on unmet prerequisites, incompatible stores, failed setup/build/start or unresolved startup recovery; do not mask errors or silently change ports/config. Define idempotent subsequent startup preserving data and healthy resources; avoid needless recreation where unchanged. Explicit initial fresh build/recreation is mandatory for final A05 images, not every subsequent start. Distinguish existing-resource startup vs clean evaluator prerequisites. Review any platform limits.
- No Docker CLI (even config/inspect), actual setup/store/provider calls, application container operations or live verification at this local gate. Test startup orchestration deterministically with stubbed commands if changed; verify necessary local source/format/build/import checks only if impacted. Do not rewrite verified app behavior or add setup inside normal server startup.
- Prepare 02C proposal: exact Docker context/service names/image tags/commands and allowed pulls/builds/recreation, old image identities for recovery, datastore preservation, startup/restart steps, exact semantic/structural/browser matrix, run-owned fixture journal, hard provider budget, failure handling, clean-start D17 decision and final disposition. Request a separately scoped read-only runtime preflight if actual targets need discovery. Do not invent current observations.

**STOP before any Docker command or live call.** Owner explicitly approves D16 command, exact 02C targets/resources/operations/provider ceilings/faults/cleanup and D17 clean-environment plan or limitation. No blanket Docker approval follows from local preparation.

### 8.3. 02C — Final Docker Build, Startup and Packaged Acceptance

Only after exact owner GO. Freeze reviewed source/config/build inputs. Reinspect live resources/ports/private fingerprints and unrelated canonical/vector/index state before writes or initializer. Preserve existing MongoDB/Qdrant containers, Scope network and four volumes (`scope_mongodb_data`, `scope_mongodb_search`, `scope_mongodb_config`, `scope_qdrant_data`). Record actual old app image IDs and container IDs, retaining recoverable predecessor images where possible; no prune/remove/force or separate deployment. Stop for incompatible unrelated state or unapproved migration/setup. Existing ready stores may be started only as approved. No native app process or second writable server during packaged verification.

- Exercise the actual reviewed one-command startup and its documented prerequisites. Build fresh `scope-server:latest` and `scope-client:latest`; recreate only final server/client containers using those actual images. Use existing Compose resources and versioned bases; verify immutable IDs, exact effective runtime/build inputs, health/readiness, non-root/Linux Node 24 compatibility, native dependencies, offline font/tokenizer, service DNS, browser API URL, CORS/cookies and no embedded secrets. Retain raw sanitized identity evidence. Do not use temporary app/acceptance containers or replace the candidate after successful checks merely to relabel it.
- Run actual browser/API/store/provider acceptance directly against the same final application containers. No host substitute, source overlay, debug/fault production route or provider mock for live claims. Run existing deterministic suites on exact source/build inputs as needed; prior 02A aggregate remains applicable only when production inputs unchanged. If packaging preparation changed scripts/tests/config, run affected checks. Recheck build identities before declaring final success.
- Comprehensive acceptance covers original PLAN 01 P01–P09 and PLAN 02 P01–P10. Use Section 9 crosswalk. Exercise actual auth/session, standalone PDF/TXT, project CRUD/members/capacity, exact owner/pair isolation, File and Project Ask, trusted provenance, conflict/partial/abstention/injection, destructive replacement in both MIME directions, stale exclusion, cancellation, safe lifecycle/delete, browser accessibility, normal restart and actual startup command. Reuse previous evidence for rare controlled fault branches only when source/contract unchanged and justified; never label historical controlled evidence a fresh packaged pass. If a required actual proof is unavailable on the final containers, report the gap for owner decision, not an invented PASS.
- Proposed full final semantic regression: original unchanged PLAN 01 twenty-case corpus plus PLAN 02 frozen project Q01–Q12 and replacement Q13–Q16, including live applicable grounded/conflict/partial/abstention/exclusion cases and appropriate structural cases (Q09/Q10/Q12/Q16, rare faults). Include A04 browser before/after and citation integration outcomes via shared fixtures/cases where their exact support matches; identify separately any distinct A04 facts not covered. The 02B proposal must map every case to a fresh paid/structural check or an explicitly justified retained evidence row; use one paid question for overlapping requirements where possible. Do not change frozen questions/facts/expected supports or silently shrink comprehensive coverage. Exact paid count and budget are OPEN until approved. Do not pay for 20 uploads merely to prove capacity; use safe controlled real-store fixtures under approval. Test physical stale/foreign/cross-pair exclusion with ledgered positive controls where feasible; no uncontrolled unknown writes or production fault injection. Observe actual final-container retrieval/identity evidence through safe supported instrumentation/read-only checks; distinguish direct observations, black-box proof and historical internal branch evidence.
- For each live answer independently review exact question, current scope/pairs, actual supporting chunks/context where safely observable, necessary evidence, cited excerpts/page/current revision, semantic correctness, conflict/partial/abstention, exclusion, valid SSE completion and latency/usage. Valid markers alone are not entailment. Retain all failed results, stop paid work on genuine semantic failure, diagnose and seek approval before extra purchases or material changes. No repeat-until-pass, ranking/prompt/model tuning, changed corpus or false success. Record instrumentation gaps instead of pretending to observe ranked hits unavailable from final normal process.
- Exercise actual restart/persistence at settled ready fixture state and idempotent documented startup. Verify same canonical identity/membership/current revision and vector content after restart; no unrelated recovery. Confirm normal shutdown/readiness as approved. Rerun the affected checks if a fix requires rebuilding; verify the actual corrected final images/containers again. Do not claim Linux compatibility from native Windows tests.
- Clean-start requirement: PLAN 01 did not exercise fresh empty-volume startup. Only use a separately approved clean evaluator environment as its own final deployment, if available; never reset existing volumes or create disposable app containers to simulate it. If unavailable, report D17 gap and seek explicit owner acceptance of limitation before marking A05.09/P09 PASS. Document verified environment(s), exact command and prerequisites; no universal reproducibility claim.
- Complete exact cleanup/preservation per 8.5 and keep the accepted final containers healthy/running unless owner has approved another disposition. No automatic restore to older app images after success. On failure, stop safely and propose recovery; no destructive rollback or deletion. Record actual final images/container IDs and whether they differ from original as expected. Final normal app health after cleanup is mandatory.

**STOP at 02C closure** for final runtime review and submission preparation authorization. No README until actual final runtime evidence reviewed and remaining deliverables prepared.

### 8.4. 02D — Assessment Deliverables and Final README (Last)

- Prepare actual repository/commit history inventory, AI setup (AGENTS, RAG skill, four installed frontend skills with provenance, main implementation prompts), concise architecture narrative, genuine documented AI mistake and correction. Prefer an evidenced case such as combined A01/A02 acceptance-journal omission discovered by preservation checks, or A04 path-label issue corrected with nonempty 203-source hash verification. Accurately distinguish harness defects from product defects; cite actual retained failure/correction and effect. Do not invent a failure or claim an earlier issue was a model accuracy failure.
- Prepare demo walkthrough: register/login → standalone upload/Ask → create project and upload PDF/TXT → project synthesis with sources → individual member Ask → replace content and show current-only answer → delete members then empty project → logout. Recommend one defended decision: canonical authorization and exact active file/revision filtering before global ranking; Qdrant is derived evidence. Explain delete-first availability trade-off, cross-store recovery boundaries and limitations. Prepare actual recording plan/script and coordinate owner recording; do not claim a video exists or was submitted without evidence. Any live demo data/provider use needs its own permission or explicit included budget/ledger.
- Generate README.md only after all earlier authorized work and final review of acceptance/deliverables; last authored deliverable (apart from factual closure/documentation hygiene). Include actual exercised startup, prerequisites, environment-safe setup, architecture/RAG flow, key decisions/trade-offs, what is intentionally excluded, greatest risks, extraction limitations (including known table/negative sign limitation), privacy/data sent to provider, no original bytes/download, irreversible replacement, local single-server guarantees, known snapshot/stream/recovery limits, measured evaluation with exact evidence and remaining reproducibility gaps. No secrets, inflated claims, hypothetical commands presented as tested, demo/submission claim without owner proof. Preserve PLAN 01 historical README removal.
- Record actual demo artifact/owner confirmation and deliverable inventory; if pending, P10/A05.10 remains incomplete until owner supplies evidence or explicitly revises acceptance. Do not confuse engineering verification with submission sent. Final Git commit, push, PR/merge, branch changes and assessment submission are separately authorized. STOP at Checkpoint 06 with status based on actual evidence.

### 8.5. Shared Runtime Safety, Budget and Preservation (02A / 02C)

Fresh approval for each runtime boundary includes current official Gemini model availability/pricing/terms, Paid Standard/privacy/account attestation, public synthetic documents/questions only, conservative hard caps (USD, total HTTP dispatch, document counts/embed attempts, chunks, query counts/embed attempts, logical questions, context counts, generation attempts, aggregate input and output/thinking tokens). Reserve durably before every dispatch including retries, counts, failed/ambiguous requests; no refund for uncertainty. Preserve existing bounded embedding retries and no automatic generation/count replay. Derive ceilings from exact frozen cases and current pricing; no arbitrary cap in this specification. Record actual usage vs estimated cost vs conservative reserved budget; not an invoice. No paid calls until guard verified and approved. For final packaged normal server, propose how to enforce hard bounds without production behavior changes (e.g. reviewed externally controlled dispatch/account boundary with reliable pre-dispatch enforcement); a browser assertion or post-hoc token estimate alone is insufficient. If no safe enforcement exists, STOP for an approved solution; do not start unbounded provider work or silently substitute a native worker.

- Create fresh ignored run-specific append-only journal; refuse reuse of closed ledgers. Track write-ahead exact fixture user/session/project/file/revision/point intents including every retry and adversarial point, plus provider reservation and owned process/resource transitions. Do not rely solely on returned DTO or initial revision. If normal packaged API cannot expose pre-write IDs, propose an exact synthetic owner-scoped discovery/intent/reconciliation mechanism with owner review before writes; prove absence-before and exact ownership, preserve unresolved identities, no broad cleanup. No production fault endpoints or observer patches to final source. Distinguish approved acceptance helpers and actual app behavior.
- Before application startup/writes record sanitized resource IDs, actual source/build identity, private file fingerprints, unrelated typed canonical/index and vector/config/index snapshots, including other collections. Stop on unrelated interrupted/quarantined records or unapproved index changes. Preserve private config and unrelated data; expected point cardinalities/transient Docker metadata not definition drift. Record actual allowed additions and changes, not literal equality of intentionally recreated app containers.
- Await all owned HTTP/browser/provider/native work and response readers. Use normal authenticated deletion for safely settled fixtures where possible; exact approved fixture-only cleanup removes every associated point/all revisions before files, then empty projects, sessions and users. Never clear unresolved recovery markers from zero count or remove canonical ownership to hide delayed writes. Report unresolved cleanup and block closure. No broad deletion, volume/reset/prune/drop or unrelated repair.
- Compare unrelated canonical/vector/config/index/private snapshots and resource identities; prove fixture absence and health. Stop only owned processes; restore approved native service state in 02A, retain final approved apps/stores in 02C. Retain sanitized ledgers, failures/corrections and actual screenshots in ignored evidence, not raw auth headers, private document content or credentials. Report explicit PASS/FAIL/BLOCKED/NOT RUN.

## 9. Acceptance Criteria & Evidence Matrix

Retain PLAN's A05.01–A05.11 identifiers. A05.04 mandatory polish supersedes the historical optional/DEFERRED wording. All new results initially NOT RUN. Each criterion requires named evidence, actual scope and status; local and native results do not substitute for required final packaged evidence. Previous A01–A04 verification remains independent, subject to discovered regressions.

| ID     | Required result                                                                                      | Stage / proof                                                                    | Initial |
| ------ | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ------- |
| A05.01 | Polished complete existing MVP workflows, no removed or fake actions                                 | 01 local design/diff; 02A and 02C actual browser                                 | NOT RUN |
| A05.02 | Project/member/standalone management, both Ask scopes and replacement still work                     | 02A native; 02C actual HTTP/store/provider/browser                               | NOT RUN |
| A05.03 | Responsive, accessible, account-isolated UI; safe stream/destructive failures                        | 01 targeted; 02A/02C actual and labeled controlled cases                         | NOT RUN |
| A05.04 | Mandatory coherent reference-inspired dark/Poppins polish, four skills applied purposefully          | 01 skill ledger and visual review; actual screenshot and owner review in 02A/02C | NOT RUN |
| A05.05 | Reviewed startup/packaging, full regression and no unapproved changes                                | 02A deterministic, 02B local prep and exact GO, affected final checks            | NOT RUN |
| A05.06 | New final server/client images and actual final containers, Linux readiness                          | 02C actual IDs, configuration, package/runtime health                            | NOT RUN |
| A05.07 | Packaged full workflows, grounded answers and exact stale/foreign exclusion                          | 02C real stores/provider/browser, frozen semantic crosswalk                      | NOT RUN |
| A05.08 | Restart/persistence, relevant lifecycle/fault regression, fixture cleanup/preservation               | 02C actual restart, controlled/historical proof separated, exact ledger          | NOT RUN |
| A05.09 | Verified single startup command and idempotence; clean-start proof or explicitly accepted limitation | 02B proposal, 02C exercised command/D17 disposition                              | NOT RUN |
| A05.10 | Repository history, AI setup, genuine correction, actual demo deliverable                            | 02D inventory/evidence and owner confirmation                                    | NOT RUN |
| A05.11 | Accurate final README and reconciled current instructions/PLAN/CONTEXT/MANUAL                        | 02D last documentation and hygiene review                                        | NOT RUN |

### PLAN 01 final integration crosswalk

| PLAN 01 | Required retained contract and final evidence                                                                                               |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| P01     | Foundation, replica-set, indexes, setup and readiness: actual final stores and 02C startup                                                  |
| P02     | Auth/session rotation/expiry/logout: real browser/API, inherited auth negatives and session isolation                                       |
| P03     | PDF/TXT parsing/pages/tables/vectors/limits: original corpus, actual ingestion and deterministic limits; retain known extraction limitation |
| P04     | Safe standalone lifecycle, cleanup/isolation: actual file CRUD, replacement/deletion and exact ledger                                       |
| P05     | Shared exact paired filters and global K: File scope, project extension, positive controls and inherited internal checks                    |
| P06     | Grounding/citations/abstention/injection/SSE: actual original semantic corpus and strict transport regression                               |
| P07     | Authenticated browser workflow and session isolation: final polished UI and account checks                                                  |
| P08     | Packaged startup and real-provider E2E/regressions: actual final images/containers and aggregate                                            |
| P09     | Reproducible evidence and README baseline: final startup/documentation, historical PLAN 01 preserved                                        |

### PLAN 02 final acceptance crosswalk

| PLAN 02 | Required closure evidence                                                                                      |
| ------- | -------------------------------------------------------------------------------------------------------------- |
| P01     | Project CRUD/ownership/all-state capacity/empty-only deletion; A01 retained + A05.02/.07/.08 actual regression |
| P02     | Direct member ingestion/lifecycle/setup/preservation; A01 retained + A05.06/.07/.08                            |
| P03     | Project/individual File Ask, exact authorized scope; A02 retained + A05.02/.07                                 |
| P04     | Multi-document grounding/citations/partial/abstention; A02 retained + A05.07                                   |
| P05     | Delete-first stable identity/current revision; A03 retained + A05.02/.07                                       |
| P06     | Stale exclusion/recovery/concurrency/cleanup; A03 retained + A05.07/.08                                        |
| P07     | A04 native verified functional MVP + A05.01–.04 final polished packaged regression                             |
| P08     | A05.05–.08 final app images/containers, actual packaged acceptance                                             |
| P09     | A05.09/.11 exercised startup and accurate final documentation                                                  |
| P10     | A05.10 actual repository/AI correction/setup/demo evidence                                                     |

Produce separate matrices for A05, PLAN 01 re-verification and PLAN 02 final acceptance. Reference exact historical evidence when applicable, with current change impact and proof boundary; do not replace a failed actual test with historical PASS. Mark missing actual evidence BLOCKED/NOT RUN, seek owner review for material acceptance revisions. Do not aggregate away a security/grounding/cleanup failure. PLAN 02 full closure requires P01–P10 mandatory acceptance, including owner-dependent deliverables or explicitly approved revised criteria.

## 10. Documentation Reconciliation

Append actual dated execution to PLAN 02 CONTEXT and repeatable commands/expected observations/safety to MANUAL at each authorized boundary. Do not rewrite earlier implementation/verification history. Record actual failed commands, correction/reruns and unrun checks; only promote status on relevant proof. Reconcile owner-approved current stage supersession in PLAN and active instructions; historical optional polish remains historical. Explicit edit-or-proved-no-op ledger for each surface:

| Surface              | Required reconciliation                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS          | Current A05 stage authority, STOP, skill subordination, packaging/closure                                                             |
| Client AGENTS        | Actual visual tokens/components, approved presentation-only work, preserved contracts and browser evidence                            |
| Server AGENTS        | Verified backend invariants and actual integrated/packaged boundary; no product change unless separately approved                     |
| RAG skill            | Preserve exact pipeline/scope/citation policy; update only actual acceptance/current stage if needed                                  |
| External skills/lock | Record actual provenance and usage; no modifications/upgrades/extra skills                                                            |
| PLAN_02 and A05      | Current two stages/02A–D, mandatory polish, A05 and P01–P10 evidence, D15/D16/D17 dispositions                                        |
| CONTEXT              | Actual commands, skill decisions, changes, failures, screenshots/evidence IDs, semantic outcomes, budgets, preservation and approvals |
| MANUAL               | Actual reproducible native/packaged/startup/cleanup commands and limits; distinguish proposals from exercised commands                |
| PLAN 01 artifacts    | Preserve historical evidence; reference final crosswalk from PLAN 02 rather than rewriting past results                               |
| README               | Absent until final 02D; truthful exercised startup, design/architecture/risks and deliverable context                                 |

Verify current links/anchors and authored LF/EOF/whitespace, Markdown structure, ignored/private evidence boundaries and source diff. Preserve upstream licenses exactly (do not normalize checksum-pinned assets or strip existing upstream license whitespace merely for diff checks); account explicitly for known exceptions. No staging to check files, no unauthorized Git operations.

## 11. Approval, STOP/GO & Completion Rules

| Boundary                    | Authority / expected disposition                                                                    |
| --------------------------- | --------------------------------------------------------------------------------------------------- |
| Pre-amendment skills        | Owner reports FINISHED; actual installed resources checked; no execution authority inherited        |
| Stage 01                    | Owner separately approves implementation; UI-only, selective checks; STOP for visual review and 02A |
| 02A                         | New exact native/live approval; native final integration; STOP for review                           |
| 02B                         | Approved local packaging only; STOP before Docker, approve D16/D17/02C exact plan                   |
| 02C                         | Separate Docker/live approval; actual final packaged acceptance and preservation; STOP for review   |
| 02D                         | Owner approves final deliverables; README last; Checkpoint 06 STOP                                  |
| Final repository/submission | Separate explicit commit/push/PR/merge/recording/submission authorization                           |

At every gate report actual FINISHED or STOPPED — INCOMPLETE/BLOCKED. Do not proceed from a successful check automatically. Report material blockers, unsafe state, failed mandatory evidence, unresolved cleanup, missing skill resources, new dependencies, architectural conflicts, unavailable clean-start or owner deliverables. Narrow repairs require scope-specific approval if they touch verified behavior; preserve failures and rerun affected checks. No broad resets, no unsafe provider replay, no changed expectations to manufacture PASS. Scope of current authorization never follows from this specification alone.

Stage 01 successful local status does not imply A05 verified. A05 becomes `IMPLEMENTED & VERIFIED` only after independent mandatory criteria pass (or explicitly owner-approved revisions), actual final packaged evidence, cleanup/preservation, startup and deliverables. PLAN 02 remains `NOT YET BUILT` under its existing aggregate status convention until all mandatory P01–P10 pass. PLAN 01 remains historically verified; report final regression status independently. If engineering acceptance passes but demo recording/submission deliverables remain, distinguish that evidence and leave required P10/A05.10 outstanding. Do not claim submission sent. No successor product feature in this amendment.

## 12. Required Explain-Back

At every checkpoint provide a concise but complete report with exact paths and actual results:

1. Branch/HEAD, prerequisite verification, owner-approved boundary, pre-existing changes preserved and exact authored diff inventory.
2. Design rationale and reference-image availability; actual four-skill usage table (path/revision, rule, action, no-op reason), visual changes by route/state, screenshots or explicit unavailable evidence. Explain preserved handler/state/route identity and scope.
3. Actual commands, exit codes, tests/counts, type/build/format/diff results, skipped checks with reasons, failures/corrections and outstanding work. Distinguish historical vs fresh, synthetic vs actual provider/store/native vs packaged evidence.
4. Independent A05 and PLAN crosswalk statuses; each criterion links to actual evidence. For Stage 01 include proposed native 02A targets/commands/fixture/budget/fault/cleanup and visual review request. For 02B include exact startup command, final Docker plan and D16/D17 decisions needed.
5. For runtime: exact source/build/asset/container/image IDs, actual services/ports, ledger paths, fixture/case results, semantic/source review, provider attempts/tokens/reservations/cost estimates, restart/persistence, cleanup/preservation/restoration and remaining gaps. For 02D include actual startup/deliverable inventory, README and demo status. No private values or raw secrets.
6. Documentation edit/no-op matrix, preserved history and explicit next approval. No unapproved commit or successor.

Use the following declaration with actual values, not prefilled PASS claims:

```text
Amendment 05 <stage/substage>: FINISHED or STOPPED — INCOMPLETE/BLOCKED
Stage status: NOT YET BUILT / IMPLEMENTED, UNVERIFIED / IMPLEMENTED & VERIFIED
Stage acceptance: <actual PASS/FAIL/BLOCKED/NOT RUN; evidence>
A01–A04: <independent retained or affected status>
Amendment 05: <independent current status>
Application-wide polish: <actual local/native/packaged outcome>
PLAN 01: <historical status and final regression outcome separately>
PLAN 02 P01–P10: <actual independent results>
PLAN 02: <actual aggregate status>
Final images / startup / preservation: <actual outcomes or NOT RUN>
Assessment deliverables / demo / README: <actual outcomes>
Git mutations: NONE unless separately authorized and recorded
Checkpoint: <actual reached or pending>
Next authorized action: NONE — STOP
Awaiting explicit owner approval for <next specific gate or final Git/submission workflow>.
```

On successful Stage 01, STOP for visual review and native approval. On successful 02A, STOP for review/02B; on 02B, STOP for exact Docker/live authorization; on 02C, STOP for actual packaged review/02D; on final closure, STOP at Checkpoint 06. Do not execute the next action without explicit permission. No claim in this authoring document establishes implementation or verification.

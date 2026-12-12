# PLAN 01 — AMENDMENT 04: Frontend, Containerization & Acceptance

## 1. Amendment Control

| Field            | Contract                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Project          | Scope                                                                                                                          |
| PLAN / AMENDMENT | PLAN_01 / 04 — final amendment of PLAN 01                                                                                      |
| Expected Branch  | `plan-01`                                                                                                                      |
| Work Type        | Client application foundation, functional UI, browser integration and final packaging                                          |
| Entry Status     | `NOT YET BUILT` (historical entry; see current disposition below)                                                              |
| Prerequisite     | A01, A02 and A03 independently `IMPLEMENTED & VERIFIED` within approved native server scope                                    |
| Execution Mode   | Stage 01 only on initial implementation instruction; separate explicit GO for every subsequent stage                           |
| Stage 01         | Frontend foundation and application logic; deterministic acceptance; no product UI                                             |
| Stage 02         | Functional MVP and native browser E2E; separately approved                                                                     |
| Stage 02B        | DEFERRED until the owner decision after Stage 03B; not a packaging prerequisite                                                |
| Stage 03A        | Packaging implementation and non-Docker local verification; authorized                                                         |
| Stage 03B        | Explicitly owner-approved; FINISHED / IMPLEMENTED & VERIFIED; see final disposition and evidence below                         |
| Completion       | A04 and PLAN 01 independently `IMPLEMENTED & VERIFIED` only after all applicable acceptance and preservation requirements pass |
| Successor        | PLAN 02 — separate planning/authorization after review and approved Git workflow                                               |

- **Authority:** [PLAN](../PLAN_01.md), [CONTEXT](../CONTEXT.md), [MANUAL](../MANUAL.md), [A02](02_DOCUMENT_MANAGEMENT_AND_INGESTION.md), [A03](03_SHARED_RAG_PIPELINE_AND_FILE_ASK.md), [Root AGENTS](../../../AGENTS.md), [Client AGENTS](../../../client/AGENTS.md), [Server AGENTS](../../../server/AGENTS.md), [RAG Skill](../../../.agents/skills/rag/SKILL.md).
- **Approved supersessions:** Three mandatory stages instead of the general two-stage workflow; optional 02B; `/` is the workspace, no standalone `/files` listing page; domain services called by hooks through native authenticated `useFetch`; final application containers are the acceptance deployment, not temporary copies.
- **Cosmetic authority:** User-approved Scope `client/AGENTS.md` Section 5, adapted from Atlas. Section 13 owns frontend tool usage. Apply both from the first edit; no external repository inspection for cosmetic guidance.
- This artifact defines requirements and approval boundaries. It is not execution evidence or blanket authority to run later stages, spend provider quota, modify private configuration or mutate Git.

## Current Stage 03 Policy — 2026-12-13

- Owner-approved supersession: optional Stage 02B is DEFERRED until the post-Stage-03B owner decision; it is not a prerequisite for Stage 03.
- Stage 03A covers packaging implementation, configuration and non-Docker local verification only. Docker commands (including config validation), containers, live datastore setup/writes and provider calls are prohibited.
- Stage 03B required and received explicit approval after Stage 03A review. Its final-container Docker/browser/live-provider, restart, regression and exact cleanup acceptance passed; final disposition below supersedes historical pending statuses.
- Use final `scope-server:latest` / `scope-client:latest` images and containers with existing Scope infrastructure, network and persistent volumes. No temporary acceptance deployment/containers, reset or unrelated-data removal.
- Selected bootstrap: explicit host Node/npm readiness and additive setup through development loopback datastore ports, then the same single Compose file starts the final application services while retaining loopback-only datastore publications. Existing private configuration is preserved; a separate ignored packaged server environment is operator-prepared.
- No Git mutations, Stage 02B or PLAN 02 work is authorized. Each substage ends at its mandatory STOP.

## 2. Required Reading & Preflight

- Read this amendment completely. Read the current PLAN, latest CONTEXT/MANUAL closure and the approved hybrid retrieval supersession in A03.
- Read root, client and server AGENTS and the RAG skill for the cross-boundary API/SSE/citation contracts. Confirm the approved expanded frontend cosmetic and MCP sections are present in the actual client AGENTS. The owner is supplying those replacements; do not copy Atlas's unrelated runtime, token storage or routing contracts. If absent, report the missing instruction and obtain the owner's supplied version before applying conflicting naming/style rules.
- Confirm actual checkout using `git branch --show-current`, `git rev-parse HEAD`, `git status --short --untracked-files=all`, latest commit and relevant staged/unstaged diffs. STOP on branch mismatch or unsafe overlapping edits; preserve all pre-existing changes.
- Remote reference at authoring: [391986acf59f42346d468c4e85c6f6098b822b40](https://github.com/RyxnDmello/scope/commit/391986acf59f42346d468c4e85c6f6098b822b40), verified ingestion and hybrid File Ask. A newer compatible owner checkpoint is acceptable; do not reset to this reference. Remote inspection does not establish local state.
- Recorded backend baseline: 386 tests / 21 files; typecheck, build, import, formatting and diff checks passed; actual native stores/provider/SSE, all 20 original semantic cases and cleanup passed. Preserve historical failures and limitations. Node 26.9.0 local exception remains; Node 24 LTS Linux packaging remains unverified.

| Surface                                                                                                | Inspect & Preserve                                                                                                               |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `client/package.json`, lockfile, `tsconfig.json`, `next.config.ts`, `components.json`, Prettier config | Existing Next/React/Tailwind/Lucide scaffold, framework aliases, scripts; install approved missing dependencies only when needed |
| `client/src/app/{layout,page}.tsx`, `globals.css`, `lib/utils.ts`, `client/.env.example`               | Neutral scaffold, system fonts, shadcn utility/configuration, `NEXT_PUBLIC_API_URL`                                              |
| Server auth/file/health routers, controllers, validators, DTO serializers and error middleware         | Exact method/body/status/response contracts, lifecycle, credential/origin behavior and safe error codes                          |
| Server authorization/session/token utilities and tests                                                 | Expiry vs invalid/revoked session; cookie rotation, logout, rate limits and actual auth-before-handler ordering                  |
| RAG types, stream transport, final prompt and Ask tests                                                | Existing event order, eight-field citation DTO, partial/abstained outcomes, cancellation and completion validation               |
| Root `package.json`, setup scripts, `compose.yml`, server build/runtime and tokenizer setup            | Stage 03 reproducibility; no packaging code in Stage 01                                                                          |
| Existing acceptance runners and MANUAL                                                                 | Reuse scoped fixture ownership, safe cleanup and baseline evidence; do not rerun obsolete or unapproved live harnesses           |

- Inspect installed package APIs/engines and authoritative documentation when version-sensitive. Confirm Codex MCP availability: `playwright`, `chrome-devtools`, `context7`. Prefer installed declarations and project scripts; consult Context7 where needed. No external tools are assumed connected merely because documented.
- Keep `.env` values, credentials, uploaded text, browser storage and provider results private. Use examples and synthetic configuration for deterministic tests. Do not rerun environment generation over existing files.
- Reconcile the approved route/stage/naming/deployment supersessions in active docs at their relevant stage; leave unrelated verified contracts and chronological history unchanged.

## 3. Objective & Observable End State

- Deliver a complete authenticated Next.js client using the existing Express API; no duplicate Next.js backend.
- Establish tested reusable services, auth coordination, hooks and streaming before product pages.
- Display an accessible, minimal single-column file workspace at `/`; open a file at `/files/[fileId]` for metadata and independent document-grounded question exchanges.
- Complete register/login/restore/logout, PDF/TXT upload, list/pagination, metadata edit, deletion, ready-only Ask, streamed text, trusted citations, abstention, cancellation and explicit retry.
- Package server and client for reproducible evaluator startup using the existing Scope datastore services. Verify the final containers with actual production browser and approved real provider operations.
- Preserve all verified backend behavior and record exact evidence, failures, limitations and reproduction instructions. No PLAN 02 implementation.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart LR
    S1["01 — Client foundation"] --> G1{"Owner GO"}
    G1 --> S2["02 — MVP + native browser"]
    S2 --> G2{"Owner decision"}
    G2 -->|Optional| P["02B — Polish"]
    P --> G3{"Owner GO"}
    G2 -->|Skip polish + explicit GO| S3["03 — Package + accept"]
    G3 --> S3
    S3 --> G4{"Final owner review"}
    G4 --> F["Verified PLAN 01 / separate Git authorization"]
    class S1,S2,S3,P planned;
    class G1,G2,G3,G4 caution;
    class F verified;
    classDef planned fill:#30323f,stroke:#b4befe,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,color:#cdd6f4;
```

## 4. Authorized Scope & Explicit Exclusions

| Stage | Authorized only upon explicit instruction                                                                                 | Excluded                                                                                  |
| ----- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 01    | Client dependencies/config, validators/types, services, auth, hooks/providers, pure SSE parser, deterministic tests, docs | Product pages, visual polish, real stores/provider, Docker actions, live browser workflow |
| 02    | Minimal functional pages/components, local native browser acceptance, focused test coverage and corrections               | Application images, project UI/API, optional visual redesign                              |
| 02B   | Only separately requested visual/interaction refinements and targeted regressions                                         | New features, transport/state/API changes, unrequested packaging                          |
| 03    | Server/client Dockerfiles, Compose extension, setup/startup, final-container E2E, regression, README and evidence         | Parallel temporary deployment, unrelated infrastructure changes, PLAN 02 or Git writes    |

- Stage 01 may use test-only components/providers and controlled synthetic HTTP fixtures, not product UI or actual Scope data.
- Preserve existing backend source and all 12 endpoints. Client-only issues are fixed in the client. Material server defects or packaging incompatibilities require a focused proposal and approval before changing established contracts. Routine packaging adaptations must not alter application behavior.
- No project routes, project membership, file replacement/movement, nested folders, sharing, bulk operations, search/filter APIs, persistent chats, model memory, original view/download, OCR or new document types.
- No Axios, EventSource, additional SSE/framework/state libraries, Next.js Route Handler/Server Action business API or BFF/proxy. No speculative generalized SDK or provider abstraction.
- No embedding model, tokenizer, chunking, fusion, Top-K, prompt, lifecycle or API changes. No BGE-M3 migration.
- No destructive resource operation, normal-data reset, unapproved provider spending, Git staging/commit/push/branch/merge or unrelated cosmetic sweep.

## 5. Inherited Contracts, Decisions & Invariants

### 5.1. Decisions

| Area                   | State                     | Selection                                                                                                                                        |
| ---------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Client architecture    | LOCKED                    | Next.js App Router, TypeScript, native Fetch, TanStack Query, Zustand, RHF/Zod, Tailwind/shadcn, Lucide                                          |
| HTTP                   | LOCKED                    | `useFetch` hook over one independently testable native transport; token attachment, auth handling and one eligible retry maximum                 |
| Services/hooks         | LOCKED                    | Domain services mirror server; hooks invoke named service actions and expose required query/mutation/local state                                 |
| Routes/UI              | LOCKED                    | `/`, `/login`, `/register`, `/files/[fileId]`; single-column workspace and simple chat; no `/files` page                                         |
| Browser state          | LOCKED                    | Memory-only JWT/private caches/exchanges; HttpOnly refresh cookie; no durable state                                                              |
| Generation/rendering   | LOCKED                    | Existing POST-SSE, trusted eight-field citations, safe Markdown, independent questions, partial answers and abstention                           |
| Deployment             | LOCKED                    | Node 24 LTS baseline, server/client final containers, existing Scope stores; no disposable acceptance deployment                                 |
| Polish                 | DEFERRED                  | Optional 02B deferred until after Stage 03B; no prerequisite                                                                                     |
| Implementation details | PROVISIONAL               | Minimal helper boundaries, approved retry eligibility below, query freshness/pagination UI and exact service signatures; document actual choices |
| Live targets/budget    | OPEN until stage approval | Confirm exact resource ownership, fixture limits, provider budget, privacy/billing, cleanup and container end-state                              |

- User approved the updated frontend cosmetic rules and MCP policy; use the actual installed client AGENTS sections. Routine local implementation decisions within this contract may proceed without repeated questions. Material contradictions or changes to LOCKED choices require owner approval.

### 5.2. Public API Consumption

- Use the current actual server response and validator contract as authority. All paths below are relative to validated `/api` base; never append `/api` twice.

| Domain Operation       | HTTP                      | Success / Authentication                     |
| ---------------------- | ------------------------- | -------------------------------------------- |
| Health (when needed)   | GET `/health`             | Public 200 / safe 503; no AI call            |
| `authService.register` | POST `/auth/register`     | 201 `{user,accessToken}` + cookie            |
| `authService.login`    | POST `/auth/login`        | 200 `{user,accessToken}` + cookie            |
| `authService.auth`     | GET `/auth`               | Bearer, 200 public user                      |
| `authService.refresh`  | POST `/auth/refresh`      | Cookie, 200 auth response + rotated cookie   |
| `authService.logout`   | POST `/auth/logout`       | Cookie, 204 empty; no body/query needed      |
| `fileService.list`     | GET `/files`              | Bearer, `{files,total,limit,offset}`         |
| `fileService.upload`   | POST `/files`             | Bearer multipart, 201 ready file             |
| `fileService.get`      | GET `/files/:fileId`      | Bearer, 200 file DTO                         |
| `fileService.update`   | PATCH `/files/:fileId`    | Bearer, 200 file DTO                         |
| `fileService.remove`   | DELETE `/files/:fileId`   | Bearer, 204 empty after confirmed deletion   |
| `fileService.ask`      | POST `/files/:fileId/ask` | Bearer, `{question}` only; JSON error or SSE |

- Validate user `{id,name,email}`, auth response and File DTO `{id,projectId,name,description,status,revisionId,mimeType,sizeBytes,createdAt,updatedAt}`; `projectId` explicit null in PLAN 01. IDs are lowercase serialized ObjectIds, chunk IDs UUIDs. Do not expose internal `recoveryRequired` or add BSON/Mongoose to client.
- Preserve server validation: names/email/password code-point semantics, exact passwords (never trim), PDF/TXT only, one multipart file up to 20 MiB, name max 255/description max 1000, list limit 1–100/default 50, offset nonnegative, question max 2000 characters as implemented. Inspect validators for exact behavior. Server remains authority for file signatures, extraction and permission checks.
- Handle 204 without JSON parsing. Missing/foreign files use the same safe `FILE_NOT_FOUND`; do not infer ownership. Distinguish actual safe `{error,code}` from malformed responses, network failure, aborted request and protocol failure. Do not surface raw HTML/provider exceptions.
- Preserve all `processing`, `ready`, `failed`, `deleting` statuses. Only ready files are Ask-eligible. Edits affect metadata only. Deletion removes all indexed revisions before canonical removal; retry cleanup via explicit action where permitted.

### 5.3. Verified Backend Boundary

- Preserve PDF extraction and 512/64 token targets, pinned tokenizer, Gemini `gemini-embedding-001` 768 dimensions, native dense/BM25 equal-weight RRF, paired scope filters on each branch/fusion, K=8 file and K=12 future project, Gemini `gemini-3.8-flash` MEDIUM file / HIGH future project.
- Keep native synchronous upload with server-owned work after completed multipart transfer; disconnect does not guarantee rollback. No durable ingestion queue or fake progress percentage.
- Keep request-start scope snapshot and canonical rechecks; deletion cannot retract previously disclosed evidence. Abort Ask on page/session retirement; local cancellation cannot guarantee remote compute/billing termination.
- Do not claim universal correctness, complete PDF table fidelity, local-only processing or zero retention. Qdrant holds extracted text; original bytes are not persisted. Cite actual server-returned evidence only.

## 6. Implementation Requirements

### R01 — Client Configuration, Dependencies & Layout (Stage 01)

- Retain existing scaffold and npm lockfile; install approved dependencies when needed: `@tanstack/react-query`, `zustand`, `react-hook-form`, `zod`, RHF resolver integration as required, Vitest and React Testing Library with compatible DOM test environment. Add approved `react-markdown`/`remark-gfm`, shadcn primitives and Playwright when needed by Stage 02. Inspect versions/engines, preserve existing stack, no opportunistic upgrades. Use devDependencies for test-only tooling.
- Validate `NEXT_PUBLIC_API_URL` once through centralized public environment/configuration. Require supported absolute HTTP(S) base, no embedded credentials/query/fragment; normalize path/trailing slash consistently. Preserve existing `http://localhost:8080/api` example. Do not expose provider/store secrets or read private server env in the client.
- Use `client/AGENTS.md` Section 5 throughout. Use PascalCase component domains, lowercase hook/service domains, normal function declarations for hooks/components/providers, arrow actions/helpers, named return fields, responsibility-grouped imports and explicit braced guards. Preserve generated shadcn and framework files. Dedicated aliases only as needed; preserve `@/*` and singular `@type/*`, bundler resolution, test compatibility.
- Keep Next server/client boundaries; public configuration available at build time; no real network I/O at module import or static build.

```text
client/src/
├── app/                         # Neutral scaffold in Stage 01; product pages in 02
├── components/                  # Domain UI only in 02; shadcn ui/ exception
├── config/
├── constants/
├── errors/
├── hooks/
│   ├── useFetch.ts
│   ├── auth/
│   ├── files/
│   └── rag/
├── providers/
├── services/
│   ├── auth.service.ts / auth/
│   ├── file.service.ts / file/
│   ├── rag.service.ts
│   └── http/
├── stores/auth.store.ts
├── types/
├── validators/
├── utils/
└── lib/
```

- Illustrative organization, not a requirement to create empty files or directories. Use minimal modules required by the authorized stage.

### R02 — Public Types, Validation & Error Handling (Stage 01)

- Use Zod at trust boundaries: public auth/user/file/list DTOs, safe error envelope, Ask event payloads, citations and form inputs. Infer types from schemas where they own the contract. Avoid duplicate DTO definitions and unsafe assertions.
- Mirror server field constraints; do not reject valid server data through arbitrary extra client restrictions. Strictly allowlisted request bodies. Validate file/revision identity and PDF/null page semantics at citation completion.
- Normalize errors into one typed safe client boundary. Keep invalid credentials, expired/invalid auth, rate limit, validation, file busy/not ready, cleanup/provider/service/timeout and malformed response distinct. Abort is not successful completion; avoid noisy errors for intentionally retired operations.

### R03 — Shared Native HTTP & `useFetch` (Stage 01)

- Implement `hooks/useFetch.ts` as the React entry point for shared authenticated request behavior. It exposes a stable request operation to domain hooks; the actual native transport and refresh coordination are pure/non-React functions under `services/http/` or equivalent. One session authority and one transport; services never invoke React hooks.
- Attach current Bearer token only to protected calls at the configured trusted API origin/base path. Use explicit protected/public/cookie-only request policy; no token leakage to arbitrary URLs, alternate origins or redirects (reject unexpected redirects for authenticated API requests). Cookie credentials independent of Bearer; use `credentials: "include"` for auth cookie issuance/rotation/logout. Do not manually set Origin or Cookie.
- Support JSON, multipart with browser-generated boundary, and raw SSE `Response`; preserve caller `AbortSignal`. Do not consume streaming body in generic JSON handling. Check status/content type before processing; safe 204 handling.
- Read latest token at dispatch, not a stale React closure. Associate every protected operation with active session generation; check retirement before replay and before publishing results. Abort and suppress stale responses.

| Condition                                                          | Required Behavior                                                                                                                                                            |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Protected `ACCESS_TOKEN_EXPIRED`                                   | Coalesce one eligible refresh; replay safe GET at most once with new token. For mutation/Ask, no automatic replay; recover session if appropriate and expose explicit retry. |
| Invalid/revoked session `UNAUTHORIZED` or terminal refresh invalid | Retire invalid session; no refresh loops or protected access. Distinguish transient failures from definitive rejection.                                                      |
| Transient network/5xx failure on safe GET                          | At most one bounded retry while same session/route and signal remain active; no retry after auth retirement or exhausted attempt.                                            |
| Validation/403/404/409/413/415/422/429 or invalid credentials      | No automatic replay; surface safe actionable error.                                                                                                                          |
| Upload, PATCH, DELETE, register/login, refresh/logout              | Never blindly replay ambiguous mutations; no generic retry for cookie rotation or credential actions.                                                                        |
| Ask                                                                | No automatic replay/reconnect/resume, including post-header errors; explicit user retry only.                                                                                |

- A single shared retry allowance per original request (not one per failure class). Refresh is a separate single-flight cookie operation, not recursion through protected retry logic. Do not add independent retry layers; explicitly disable automatic React Query retries where transport owns them. Preserve bounded deadlines and cancellation, including while waiting on shared refresh. No speculative general retry framework.
- Transport checks must distinguish actual error codes from arbitrary 401s and verify current server behavior before implementing. Do not treat network failure as proof logout/revocation or mutate the backend to accommodate retry.

### R04 — Authentication, Session Coordination & Cache Ownership (Stage 01)

- Zustand is sole in-memory user/access-token/session-generation authority; synchronous store actions only. Auth provider coordinates bootstrap and lifetime; no localStorage/sessionStorage/IndexedDB, persistence middleware, token devtools or duplicate auth cache.
- Model restoring, authenticated, unauthenticated and temporary-error states explicitly. Bootstrap through cookie refresh before private reads; coalesce concurrent restoration/refresh even under React StrictMode. Never flash previous account's workspace while restoring.
- Serialize cookie-changing operations sufficiently to prevent a late refresh response from overwriting a subsequent login/logout cookie within the active client. Do not assume AbortController reverses a server-side cookie mutation; wait for owned operations to settle before conflicting credential actions where necessary. Guard all publications by captured session generation; never let old callbacks clear newer auth.
- Logout retires local session, cancels private requests/readers, removes private query data and clears route-local exchanges. Invoke actual cookie logout; surface failure honestly, not a false revocation success. Support explicit recovery from transient failure without exposing protected state. No cross-tab synchronization guarantee; server session authority remains binding.
- TanStack Query owns remote file list/detail/mutation state; key by session generation/identity plus resource/pagination. Stable provider/client per mounted app, no shared SSR singleton containing private cache. Cancel/remove retired private queries and ignore late publications; targeted invalidation on mutations (lists and affected detail). Do not duplicate canonical file state in Zustand.
- Forms use React Hook Form and Zod. Ephemeral question/answer/stream state belongs to current page visit, not Query cache. No persistent conversation or history sent to server.

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    C["Page / Component"] --> H["Domain hooks"]
    H --> Q["TanStack Query — remote state"]
    H --> F["useFetch — shared request handle"]
    H --> S["Domain services"]
    Q --> S
    S --> T["Native HTTP / SSE transport"]
    F --> T
    T <--> A["Zustand — active session"]
    T --> E["Express API"]
    class C,H,F,Q,A client;
    class S,T,E service;
    classDef client fill:#2b3046,stroke:#89b4fa,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,color:#cdd6f4;
```

### R05 — Domain Services & Hooks (Stage 01)

- Group auth operations under `services/auth/` and aggregate as `auth.service.ts`; file operations under `services/file/` and aggregate as `file.service.ts`. Match actual server domains: register/login/auth/refresh/logout, list/get/upload/update/remove/ask. `fileService.ask` delegates to reusable `rag.service.ts` streaming transport. No project operation stubs.
- Services own serialization, transport invocation, response validation and protocol adaptation; no React hooks, JSX, router state, toast or Query integration. Pure transport can be invoked by non-React bootstrap/refresh without hook recursion.
- Hooks call `useFetch` and directly invoke corresponding `authService.x()` / `fileService.x()` inside named domain operations. Attach to Query/mutation when applicable, destructure required fields, return explicit named actions/state. Do not pass entire Query objects or create generic factories. Use local state/hooks for Ask lifecycle and cancellation.
- Example organization (illustrative signatures; implement actual validated contract):

```ts
export default function useFile(fileId: string) {
  const { request } = useFetch();
  const sessionGeneration = useAuthStore((state) => state.sessionGeneration);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const getFile = async (signal: AbortSignal) => {
    return fileService.get(request, fileId, signal);
  };

  const {
    data: file,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["files", sessionGeneration, fileId],
    queryFn: ({ signal }) => getFile(signal),
    enabled: isAuthenticated && isValidFileId(fileId),
    retry: false,
  });

  return {
    file,
    error,
    isPending,
    refetch,
  };
}
```

- Prevent duplicate submission during active mutation/Ask. Upload form sends exact multipart fields. On failure/ambiguous response, invalidate/refetch relevant list/detail to discover canonical status; do not silently re-upload. Keep UI error distinct from canonical `failed` record. Confirm deletion before removing canonical UI state; invalidate affected caches and retire associated Ask.

### R06 — SSE Parser, Ask Lifecycle & Citations (Stage 01)

- Use native Fetch POST and ReadableStream with incremental UTF-8 decoding and pure SSE framing. Handle fragmented multibyte characters, CRLF/LF, events split/coalesced across chunks, multiline data, comments/blank separators and EOF. Validate event names and parsed JSON before state updates; bound pending frame and accumulated response sizes consistently with actual server limits. No EventSource, extra dependency or reconnection.

| Event       | Payload / Contract                                                                     |
| ----------- | -------------------------------------------------------------------------------------- |
| `delta`     | `{text: string}` — provisional text only                                               |
| `citations` | `{citations: Citation[]}` — exactly once on success, stage until valid completion      |
| `done`      | `{status: "answered" \| "abstained"}` — exactly once after citations; terminal success |
| `error`     | `{error,code}` — terminal failure, no done; staged citations discarded                 |

- Successful sequence: zero or more deltas, one citations, one done, close. Validate order, duplicates, unexpected events, malformed/unknown markers and missing terminal success. EOF before completion is failure; no success from arbitrary prose or partial stream. Treat invalid data after terminal events as protocol failure if observed; establish bounded terminal/reader cleanup and do not hang on a nonclosing stream.
- Citation schema exactly `sourceId,fileId,fileName,revisionId,chunkId,pageStart,pageEnd,excerpt`. Validate request-local `S1`-style identifiers, unique first-use mapping, canonical file and active request revision, UUID chunk ID, inclusive physical pages or both null for TXT, bounded nonempty excerpt. Match marker membership to final answer, reject malformed or duplicate/inconsistent metadata. No model-authored filename/page/quote as provenance. Preserve server request-time file name; metadata rename does not rewrite citations.
- Answered and partial answers require supported valid citations; abstained success requires empty citations and valid terminal sequence. No new status for partial answers. Client validates protocol/provenance membership, not semantic entailment; do not claim it independently proves factual support. Render provisional text clearly, commit final answer/citations only after validated success; show failed/canceled incomplete output distinctly or discard it. Never promote it to a completed answer.
- Bind reader/AbortController and exchange identity to session generation, file/revision and page visit. Retire on logout, account change, file change, unmount/navigation and explicit Stop; abort and release reader in finally, suppress late updates. Prevent auto-Ask on reload, deep link, Back/Forward or restoration. Explicit retry creates a new independent exchange. No history, client topK, owner or fileIds in body.
- Use representative malformed-event, error/EOF, cancellation, late-response and cross-session tests. Support server deadline without an arbitrary shorter browser timeout; bounded transport cleanup must accommodate actual operation limits.

### R07 — Functional MVP Pages & Presentation (Stage 02 Only)

| Route             | Behavior                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| `/`               | Protected home workspace containing top-level files; session restoration gate, no projects yet |
| `/login`          | Public credential form, authenticated redirect to `/`                                          |
| `/register`       | Public registration form, authenticated redirect to `/`                                        |
| `/files/[fileId]` | Protected file detail and minimal chatbot, direct URL/reload supported                         |

- No standalone `/files` page or project route. Use Next.js segment directories and thin page composition. Auth redirects occur after restoration, preserve safe internal destination for deep links if needed; no open redirect or server-side bypass. Unknown/invalid/missing/foreign file routes display safe not-found/error; do not use client route guard as authorization.
- Reference image supplied by owner: dark minimalist file-manager table/list (main content area only), not a ready-made template. Ignore sidebar, pinned items, creation cards and unsupported collaboration/folder controls. Use supplied image if available; the following textual contract is sufficient if not. No need to retrieve or copy external design assets.
- Home: one full-width vertical file list with compact row icon, filename, size/type, lifecycle status, modified date and accessible row actions. Header with Scope, upload and account/logout. Clicking a file opens its route; action controls must not accidentally navigate. Offset pagination using actual server total/limit; adjust after deletion. No misleading search over one page, fake filtering/sorting, bulk selection or pinned files. Basic responsive layout and clear empty/loading/error states.
- Upload dialog: one PDF/TXT, optional name/description, file constraints and safe errors; waiting/processing explanation, no invented byte/index progress. Edit dialog for actual metadata only. Permanent delete confirmation with clear irreversibility, pending and cleanup-failure feedback. Prevent duplicate submissions. Failed/deleting items remain unavailable for Ask; retry deletion where allowed. Show status from server and refresh at appropriate points, not a fake local ready state.
- File page: back to `/`, file name/type/size/status, metadata/actions and chat-style question/answer sequence. Composer only for ready owned file; non-ready states actionable and clear. Immediately show question, incremental answer, Stop control, explicit retry, abstention/error and final source display. Route-local exchanges; independent requests. Use actual page/file ownership checks via API, not mock data.
- Render Markdown through approved `react-markdown` and `remark-gfm`, no raw HTML/rehype-raw or dangerous HTML insertion. Block unsafe/generated external links and remote image loads from untrusted text; citation markers map only to validated local citation display. Render filenames and excerpts as text, page ranges only from trusted DTO (TXT no page). No original preview/download links. Accessible source disclosure and clear provisional versus final states.
- Functional visual minimum: consistent typography/spacing, keyboard and focus behavior, semantic buttons/labels, visible status/error text, dialogs with focus restoration, mobile/desktop usability and no unnecessary animation. Use Tailwind/shadcn and Lucide only; no visual-polish dependency or design system expansion.

### R08 — Optional Refinement (Stage 02B Only)

- Deferred by default; user may supply targeted real-time visual instructions. Use reference image as direction, not authorization to copy unavailable assets or add features. Polish existing components only; preserve routes, semantics, transport, cache/session and all accessibility behavior.
- Rerun focused unit/component/browser checks for changed surfaces; no repeated paid campaign merely for CSS. If behavior changes, obtain appropriate approval and revalidate affected live cases. Stage 02B remains deferred through Stage 03B by the 2026-12-13 owner decision.

### R09 — Packaging & Final Delivery (Stage 03 Only)

- Add `server/Dockerfile`, `client/Dockerfile`, appropriate `.dockerignore`, one `compose.yml` including existing infrastructure and minimal startup/setup commands. Use Node 24 LTS Linux, pinned lockfiles (`npm ci`), reproducible multi-stage builds and least-privilege practical runtime. Keep dev scripts/local bind behavior intact; container applications listen on `0.0.0.0` with correct ports. Use Next production build/start or supported standalone output if already justified; no custom server.
- Server compiled Node entry point, native Argon2/PDF/tokenizer dependencies and actual pinned tokenizer artifact available in runtime; explicitly acquire public artifact using existing revision/checksum setup during build or documented setup (no implicit private ingestion download). Verify Linux actual package execution. Ensure setup scripts and required dependencies available in the final server image for approved initialization; do not ship dev tools unnecessarily or rely on nonexistent TS runner in production.
- Preserve root Compose MongoDB Atlas Local 8.0 replica-set, Qdrant v1.20.2, Scope named data/search/config/vector volumes and existing network ownership. Use container service DNS for server datastore URLs, correct replica-set connection settings, bounded health/readiness. Retain only loopback-bound datastore host-port publications for the owner-approved single-file workflow; inspect the actual effective Compose configuration in Stage 03B. Browser-reachable public API URL (`localhost`/approved host, not internal `server` DNS) injected at Next build; exact allowed browser Origin, appropriate cookie secure mode for HTTP/HTTPS. No backend secrets in client build args/bundles, Docker image layers, build context or output.
- Make evaluator startup reproducible: explicit non-destructive DB and vector setup using approved configured targets, existing model indexes and additive BM25 text index; fail closed on incompatibility. Normal startup remains read-only for schema/index compatibility; no automatic destructive setup. Provide a simple command sequence or root script with clear readiness, initialization, launch and stop steps; verify actual sequence, including fresh compatible configuration logic without resetting normal data.
- **Use final Scope containers, not temporary acceptance containers.** Build/start actual final `server` and `client` services with existing approved MongoDB/Qdrant. Test the same image/container identities intended for delivery. Do not create a parallel Compose project or separate app deployment solely for verification. Prefer `docker compose exec` for approved setup/checks where supported by final image; no extra setup container solely for acceptance. If setup must precede server readiness, choose a simple explicitly approved initialization path that does not weaken startup safety. Do not rebuild/recreate merely to retag or rerun identical tests.
- Use exact absent-before synthetic test account/file IDs in final configured datastores, ledgered cleanup and preservation checks. No need to create extra databases/collections solely for packaged acceptance if final namespaces are safe and explicitly approved. Do not change normal data/revision/index definitions except the authorized missing additive index/setup. Snapshot stable invariants and protect existing volumes/private configuration; if safe isolation cannot be established, report blocker rather than testing destructively.
- Actual final browser acceptance and regression in Section 8; retain final accepted containers in owner-approved end state. Do not assume host OS/build parity or claim packaged acceptance from local build alone.

## 7. Stage 01 — Implementation & Local Acceptance

- **Initial execution only.** Implement R01–R06, including reusable application logic and deterministic tests. Do not implement R07–R09, product routes/components, Dockerfiles, Compose changes or live acceptance harnesses requiring real credentials.
- Use actual client package scripts, adding minimal test scripts/configuration for approved Vitest/RTL. Mock external HTTP/stream boundaries using synthetic responses or controlled loopback fixtures. Test actual store, service, query/hook and parser behavior; no provider/real store operations. Test React StrictMode restoration, token refresh races, cancellation and cache retirement, not only happy-path mocks.
- Verify alias resolution and import/build purity. Use existing client scaffold; provider wiring/minimal test components may be introduced only as needed. No visible product UI changes beyond necessary neutral-shell integration.

```powershell
# Repository root — run actual configured scripts, fail on each nonzero exit.
npm --prefix client run typecheck
npm --prefix client test
npm --prefix client run build
npm --prefix client run format:check
npm --prefix server run typecheck
npm --prefix server test
npm --prefix server run build
npm --prefix server run test:import
npm --prefix server run test:import:source
npm --prefix server run format:check
git diff --check
```

- Preserve documented Windows source-runner restriction and approved reviewed rerun; no application workaround. Run any configured relevant lint checks, dependency/lockfile replay and import/no-network checks. No blanket install scripts, no global package changes. Inspect new/untracked files and secrets/formatting; test builds with synthetic public env where necessary, never provider secrets.
- Record all A01–A10 results in Section 9 ledger; reconcile docs and actual Stage 01 state. A04 remains `NOT YET BUILT` overall because later mandatory deliverables are missing. Stage 01 itself may be `IMPLEMENTED & VERIFIED` for its local-only scope if every applicable Stage 01 criterion passes; this does not verify live client integration.
- **STOP after Stage 01.** Explicitly state completion, stage status, A04/PLAN status, blockers and next approval request. Provide Stage 02 proposed native runtime/ports, fixture ledger, live provider budget, tool selection and cleanup plan. Do not begin Stage 02 without fresh owner GO.

## 8. Stage 02 — Integrated/Runtime Acceptance (Requires Separate Approval)

- This heading retains the standard amendment structure. For this amendment, Section 8 includes Stage 02A native MVP, deferred optional 02B, and separately gated mandatory Stage 03A/03B. No part is authorized by Stage 01 success or by merely reading this file.

### 8.1. Stage 02 — Functional MVP & Native Browser Acceptance

- Require explicit owner approval after Stage 01 review. Implement R07 only, with small necessary client corrections supported by evidence. Run deterministic component/hook/transport tests and actual production build. No application images yet.
- Before live operations, obtain one consolidated GO covering exact existing Scope service identities, native API/client loopback ports (normally 8080/3000, verify free), isolated approved acceptance namespace or ledgered fixtures, explicit index setup, approved model/account privacy and provider budget, fault injection and cleanup. Reuse prior safe harness patterns; previous A02/A03 paid campaign is closed. Do not use private evaluator content.
- Prefer Playwright MCP for quick reproducible browser journeys. Confirm availability in active Codex session. Use focused committed/repeatable Playwright tests for important regression paths; do not write disposable automation for everything already available via MCP. Use Chrome DevTools only for targeted console/network/CORS/cookie/hydration/SSE diagnosis; Context7 only for unresolved version-specific API facts. If MCP unavailable, use approved local Playwright and record substitution. Never claim unavailable tools ran.
- Exercise actual native Next.js and Express against real approved MongoDB/Qdrant. Verify development StrictMode behavior and built production Next runtime as appropriate. Use deterministic controlled transport fixtures for malformed SSE, network/fault cases and races; use actual Gemini for representative valid PDF/TXT ingestion, grounded answer/citation and abstention workflows. No need to rerun all 20 semantic cases merely for UI wiring; preserve earlier evidence and rerun affected cases if behavior changes. Use a small representative fixture set; propose bounded calls/tokens/spend for approval.

| Browser Journey              | Observable Outcome                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register/login/reload/logout | Actual auth cookie, restored private route, invalid credentials/expired/revoked handling, logout and no old private state                           |
| Workspace                    | Empty/list/pagination, valid PDF/TXT upload and ready state, metadata edit without revision change, delete confirmation and canonical disappearance |
| Failures/lifecycle           | Invalid/oversize/unsupported upload, processing/failed/deleting UI, network error and safe retry/refresh; no fabricated ready state                 |
| File navigation              | Row selection, direct link, malformed/foreign/missing ID, Back/Forward and reload; no automatic Ask                                                 |
| Ask                          | Incremental answer before completion, trusted citations and correct physical/null page display; partial answer and abstention; explicit retry       |
| Stream safety                | Stop, route change, account switch, fragmented/malformed/EOF/error; no late publication or successful incomplete stream                             |
| UI safety/accessibility      | Escaped untrusted filename/excerpt, no executable Markdown/remote images, keyboard/focus/labels, basic mobile and desktop layouts                   |

- Use semantic Playwright locators, state-based waits, bounded timeouts appropriate to real ingestion/Ask, no arbitrary sleep or weakened assertions. Use isolated browser contexts/two synthetic owners. Redact traces/screenshots/network evidence; no tokens, cookies, private data or sensitive browser profiles in reports.
- Prove unauthorized file ID cannot expose data via actual API and browser; distinguish mocked race tests from actual native browser observations. Confirm fixture vector/document/session/user absence and normal content/index/private-file preservation; stop only owned native processes and restore authorized service state.
- Re-run relevant full client/server local checks after corrections. Record A11–A17 and applicable PLAN criteria; update documentation. Stage 02 may be `IMPLEMENTED & VERIFIED` within native client scope if all applicable checks pass. A04 remains incomplete while packaging is absent (`NOT YET BUILT`); describe functional client as implemented/verified, not full amendment.
- **STOP after Stage 02.** Explicitly report stage completion/status and request owner choice: approve optional Stage 02B or skip it and separately authorize Stage 03. Do not automatically polish or package.

### 8.2. Stage 02B — Optional UI Polish

- Default deferred; no execution without explicit owner request. If skipped, record `NOT APPLICABLE — explicitly skipped` for optional acceptance criterion and preserve prior verified evidence. A Stage 03 instruction may explicitly defer 02B beyond packaging, as approved on 2026-12-13; silence never authorizes polish.
- Follow owner-supplied targeted refinements within R08. Run applicable deterministic, responsive/accessibility and focused browser regression. Separate approval for any live side effects outside already authorized bounds.
- **STOP after Stage 02B if executed.** Explicitly report completion/status, changed surfaces and regression evidence; await owner approval for Stage 03. Do not begin packaging automatically.

### 8.3. Stage 03 — Final Containerization & Packaged Acceptance

- Stage 03 is split by the current policy above: implement R09 and non-Docker local checks in Stage 03A, then STOP; all Docker/runtime requirements in this subsection belong to separately approved Stage 03B. Stage 02B is deferred and not a prerequisite. Before Docker build/start or real writes/provider calls, confirm exact final Compose project, service/volume/network identity, existing port ownership, actual environment and final data targets, permitted setup, test accounts/files, provider budget, cleanup and desired final running/stopped state. No temporary application/datastore containers or parallel deployment. Owner approval to package is not permission to erase or migrate normal data.
- Capture protected baseline: existing stable service/volume/index/data identity and private-file digests; redact secrets. Preserve MongoDB transactions/replica-set and existing Qdrant collection/index; normal BM25 additive setup is outstanding from verified A03. Authorize and record missing index creation explicitly, not as unchanged index metadata. Never rebuild incompatible index or delete/drop/prune/`down -v`.
- Build actual final server/client images; record IDs, build versions, resolved dependency/lockfile parity and effective Compose config. Inspect safe output only. Verify Linux Node 24 runtime and native dependency/tokenizer loading. Use final application services for setup/readiness/acceptance, not a second temporary server or provider mock for required live success.
- Confirm private datastore network (only 127.0.0.1-bound DB/vector ports), correct persistent mounts, browser public API origin, production server Origin/cookie config, health, explicit setup, startup and restart persistence. Local HTTP cookie-secure false only in approved local evaluator configuration; HTTPS secure true when deployed. No false HTTPS deployment claim.
- Run Playwright against final packaged Next.js + Express, actual native HTTP, real MongoDB/Qdrant and approved Gemini calls. At minimum repeat complete register/login/restore → PDF/TXT upload → ready → Ask → trusted citations (physical page/null) → abstention → metadata edit → delete → logout. Include direct link, invalid/foreign scope, account isolation, cancellation/EOF behavior, responsive/focus sanity and persistence across approved restart. Use deterministic fault fixtures for protocol/race negatives; label their boundary. Do not replace actual provider success with mocked results.
- Exercise final container health and production entry points, verify exact fixture deletion and inability to Ask deleted content. Capture final image/container identity; no redundant recreation for promotion. Preserve unrelated records, indexes/volumes/private settings and other projects. Compare stable invariants rather than declaring transient Docker metadata exact equality; record expected approved changes. Retain final accepted containers in expressly approved end state. Report unsafe retained uncertainty instead of forcing cleanup.
- Run all applicable regression commands from Section 7 and browser suites, plus actual Compose config/build/start/setup/restart checks. Run existing document qualification if needed to establish Linux parser/tokenizer compatibility without unnecessary paid calls. Keep backend verification baseline and semantic dataset unchanged unless a material change is approved; any affected evidence must be rerun.
- Record all A19–A23 and PLAN acceptance, README setup baseline and MANUAL reproduction. Promote A04 and PLAN 01 independently only when required acceptance is complete. Do not begin PLAN 02 or Git mutations.
- **STOP after Stage 03.** Explicitly state completion/status, A04 and PLAN disposition, final container identity/state, evidence and outstanding limitations. Await owner approval for final review, separate verification commit and subsequent PLAN workflow. Never infer permission to branch or implement PLAN 02.

## 9. Acceptance Criteria & Evidence Matrix

- Amendment-local IDs below are distinct from PLAN A04.01–A04.09. Record actual test/command, evidence type, result and remaining limitation in CONTEXT. All initial results are `NOT RUN`.
- Results: `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`, `NOT APPLICABLE` with justification. A skipped optional visual stage does not waive mandatory accessibility, responsiveness or runtime acceptance. Preserve failures and corrected reruns; no pass by inference.

| ID  | Stage | Observable Acceptance / Evidence                                                                                                                                                                    | Initial Result |
| --- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| A01 | 01    | Correct checkout, verified baseline, approved scoped style, compatible dependencies/lockfile/aliases, validated public config and no private I/O on import/build; preflight and build/test evidence | NOT RUN        |
| A02 | 01    | Actual auth/file/list/error/citation schemas accept exact valid DTOs and reject malformed/foreign-shaped inputs; exact form/body/204 contracts; runtime-validation tests                            | NOT RUN        |
| A03 | 01    | Native request attaches current token only to trusted protected target, correct credentials and multipart, raw SSE ownership, cancellation and safe errors; transport wire fixtures                 | NOT RUN        |
| A04 | 01    | Concurrent expiry/StrictMode bootstrap coalesces refresh; at most one eligible retry; no mutation/Ask replay or recursion; invalid vs temporary failure distinct; deterministic request-count tests | NOT RUN        |
| A05 | 01    | Session retirement/logout/account change cannot publish late auth/cookie coordination/private Query state; cancel/remove scoped caches and prove late-result guards; store/provider/hook tests      | NOT RUN        |
| A06 | 01    | Domain services invoked by named hook actions; actual Query gating, pagination/invalidation, form validation and mutation duplicate suppression; service/hook tests, no duplicate auth/cache        | NOT RUN        |
| A07 | 01    | Fragmented UTF-8/events, coalesced events, content type, malformed/EOF/order/duplicates and bounded buffers; parser tests require valid terminal protocol                                           | NOT RUN        |
| A08 | 01    | Eight-field trusted citations, file/revision/page/marker membership, answered/partial/abstained outcomes; invalid sequence never completes; deterministic tests                                     | NOT RUN        |
| A09 | 01    | Ask abort/retire/reader cleanup on stop/unmount/scope/session change, no implicit replay or stale publication; actual hook and transport lifecycle tests                                            | NOT RUN        |
| A10 | 01    | Full client deterministic suite, server regressions, strict type/build/format/import/diff/lockfile hygiene; no product UI/live/Docker effects; observed results                                     | NOT RUN        |
| A11 | 02    | Native browser registration/login/restoration/logout, expired/invalid session and actual cookie/CORS behavior; no private reads before restoration                                                  | NOT RUN        |
| A12 | 02    | Root workspace lists/paginates actual owned PDF/TXT; upload ready, metadata edit revision invariance, deletion, empty/loading/failure states and duplicate prevention; browser/native evidence      | NOT RUN        |
| A13 | 02    | Actual File Ask streams supported answer and trusted citations, partial answer and abstention; physical page/null rendering; approved live Gemini and real stores                                   | NOT RUN        |
| A14 | 02    | Stop, navigation, logout/account switch and delayed responses cannot publish stale exchanges/cache; malformed/EOF/error never success; native browser + controlled fault evidence                   | NOT RUN        |
| A15 | 02    | Correct routes including deep link/reload/history and foreign/missing/invalid handling; no `/files` listing or implicit Ask; two-owner native browser isolation                                     | NOT RUN        |
| A16 | 02    | Minimal reference-aligned single-column UI, keyboard/focus/forms/dialogs, safe Markdown and source text, mobile/desktop checks; actual browser evidence                                             | NOT RUN        |
| A17 | 02    | Full relevant local regression + native browser workflow; ledgered fixture cleanup, normal-state preservation, actual tool evidence, docs reconciled                                                | NOT RUN        |
| A18 | 02B   | Only approved optional presentation refinements, affected regression/accessibility checks; or explicitly skipped with reason                                                                        | NOT RUN        |
| A19 | 03    | Actual final Linux Node 24 images, compatible lockfiles/native libraries/tokenizer, correct entrypoints, no secrets in images/client and validated resolved Compose; build/runtime evidence         | NOT RUN        |
| A20 | 03    | Final services start reproducibly using documented non-destructive setup, actual MongoDB/Qdrant readiness/BM25, private networking, correct API origin/cookies/volumes and restart persistence      | NOT RUN        |
| A21 | 03    | Same final server/client containers pass actual packaged browser + HTTP + stores + live provider complete PDF/TXT workflow with trusted citations/abstention, delete/logout                         | NOT RUN        |
| A22 | 03    | Packaged security/isolation, stream negative cases and prior regressions pass; exact ledger cleanup, unrelated-state preservation and final container identity/state recorded                       | NOT RUN        |
| A23 | All   | Accurate stage STOPs/approvals, complete independent A04/PLAN ledgers, reproducible README/MANUAL and chronological CONTEXT; final disposition based on actual applicable evidence                  | NOT RUN        |

### PLAN Acceptance Crosswalk

| PLAN ID | Amendment Evidence     | Required Boundary                                                                        |
| ------- | ---------------------- | ---------------------------------------------------------------------------------------- |
| A04.01  | A03–A05, A11           | Actual local browser auth and restoration/logout                                         |
| A04.02  | A02, A06, A12          | Real PDF/TXT management and lifecycle presentation                                       |
| A04.03  | A07–A09, A13–A14       | Live streamed answers, trusted citations, abstention and invalid stream failure          |
| A04.04  | A04–A05, A09, A14–A15  | Session/cache/stream retirement and no implicit replay                                   |
| A04.05  | A02, A07, A11, A14–A16 | Direct routes, expired sessions, malformed SSE, keyboard/responsive                      |
| A04.06  | A19–A20                | Final production images, resolved Compose, browser API and isolated fixture-safe startup |
| A04.07  | A21–A22                | Actual final-container browser/HTTP/stores/live provider full workflow                   |
| A04.08  | A10, A17, A22          | Prior backend and client regressions, cleanup and preservation                           |
| A04.09  | A23                    | Actual evidence, limitations, setup and repeatability                                    |

- P01–P06 retain prior independently verified evidence unless a change invalidates it. P07 = A04.01–A04.05; P08 = A04.06–A04.08; P09 = A04.09. Assess each, not merely green aggregate tests.

## 10. Documentation Reconciliation

| Document      | Required Treatment                                                                                                                                             |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root AGENTS   | Current amendment/PLAN status, approved stage/substage gates and final-container acceptance exception; preserve backend/hybrid decisions                       |
| Client AGENTS | Verify owner-supplied Section 5/13; align route table, PascalCase domains, useFetch/service/hook policy and stage gates; no external cosmetic inspection       |
| Server AGENTS | Targeted final packaging/runtime command and current-state changes only; preserve verified public contracts                                                    |
| RAG SKILL     | Review client SSE/provenance and final packaging evidence; no change to retrieval/generation policy; no-op if already accurate                                 |
| PLAN 01       | Supersede old `/` redirect and `/files` listing, older two-stage workflow and temporary deployment requirement; retain all nine A04 and P01–P09 acceptance IDs |
| Amendment 04  | Record stage dispositions, approvals and actual per-criterion results; preserve original requirements and any explicit supersession                            |
| CONTEXT.md    | Append dated actual checkout, versions, commands/results, tool evidence, failures/corrections, decisions, cleanup, independent ledgers and STOP reports        |
| MANUAL.md     | Repeatable local client checks, approved browser/fixture procedures, setup and final container commands, expected results, troubleshooting and safe cleanup    |
| README.md     | Evaluator-ready PLAN 01 startup baseline, environment/architecture/limits, no unsupported capability claims; final submission/demo remains PLAN 02             |

- Apply approved current-stage contract changes at their owning boundary; no broad historical rewrite. Reconcile active conflicting route and gate wording early, mark future implementation as planned. Record no-op reason where no modification needed. Update status only after actual evidence.
- Preserve accepted extraction shortcomings, external processing/retention and billing caveats, finite K/context, snapshot cancellation limitations and corpus-specific evaluation. Record any real AI mistake/correction if encountered; do not manufacture one.
- Review changed/untracked file list, format/encoding, relative documentation links, lockfile, ignored evidence, secrets and generated artifacts before each STOP. Do not commit private env, traces, fixture credentials, `.next`, `dist`, caches, dependency trees or test output.

## 11. Approval, STOP/GO & Completion Rules

- **Mandatory explicit STOP at the end of every authorized stage, successful or not.** No stage automatically authorizes its successor. Passing tests, a completed checkpoint commit, tool access or a prior approval do not constitute new GO. Do not start successor work while awaiting review.
- Stage 01 approval covers client foundation and local tests only. Stage 02 and Stage 03 each require separate approval of implementation and applicable runtime effects. Optional 02B requires explicit user decision; no polish by default. Consolidate live targets/budget/faults/cleanup approval for each relevant stage, avoid repeated routine confirmations within approved limits.
- Verification-first corrections within approved scope may proceed: establish root cause, smallest fix, meaningful regression, affected rerun, preserve failure evidence. Stop on material architecture/API/dependency decision, unknown ownership, unsafe state, unresolved provider/cleanup issue or missing mandatory evidence. Do not change existing backend behavior to force UI success.
- Use root status vocabulary for each stage's own scope and overall Amendment/PLAN separately. A completed local foundation or native MVP can be `IMPLEMENTED & VERIFIED` for that stage alone; overall A04 remains `NOT YET BUILT` while mandatory deliverables are absent, or `IMPLEMENTED, UNVERIFIED` when all required implementation exists but acceptance remains incomplete. A blocked/incomplete stage must not be described as successfully finished. Record optional skip as explicit acceptance `NOT APPLICABLE`, not fabricated implementation/verification.

| Stage STOP        | Required Next Approval                                                              |
| ----------------- | ----------------------------------------------------------------------------------- |
| 01                | Explicit Stage 02 GO, including approved native browser/runtime targets and budget  |
| 02                | Owner may defer 02B beyond Stage 03B; 03A and 03B require separate GO               |
| 02B (if executed) | Explicit Stage 03 GO, including final-container scope and live acceptance budget    |
| 03A               | Explicit Stage 03B GO after packaging/local-check review                            |
| 03B               | Final owner review and separate Git/next-PLAN authorization; no automatic successor |

- Every stage's final report MUST end with the following explicit declaration, completed with actual values (not placeholders):

```text
Stage <01 | 02 | 02B | 03>: FINISHED (or STOPPED — INCOMPLETE/BLOCKED)
Stage status: <root status vocabulary for the authorized stage scope>
Stage acceptance: <passed / failed / blocked / not run counts and evidence>
Amendment 04 status: <root status vocabulary>
PLAN 01 status: <root status vocabulary>
Next authorized action: NONE — STOP
Awaiting your explicit approval for <next stage or final review / separate Git workflow>.
```

- If optional 02B is explicitly skipped, state `Stage 02B: SKIPPED — NOT APPLICABLE (owner-approved)` and record decision; do not pretend it was executed. If Stage 03 finishes all acceptance, explicitly state `Stage 03: FINISHED` and whether A04 and PLAN 01 are verified. Await final review; PLAN 02 is not authorized.
- No Git stage/commit/push/merge/branch operation in this amendment. Checkpoint/verification commits and PLAN PR workflow remain separate user instructions. No automatic container teardown or destructive cleanup beyond approved ledger and final state.

## 12. Required Explain-Back

At every STOP, report the following, proportionate to the executed stage:

- Stage number, scope actually executed, owner approval and exact checkout before/after; unchanged user work and changed/new paths.
- Application responsibilities and decisions: auth/session ownership, useFetch/retry, services/hooks, Query/cache, validation, SSE/citations, route/component boundaries or packaging as applicable.
- Observed negative cases, failed checks and focused corrections; distinguish deterministic mocks, controlled browser faults, native HTTP/real stores, live provider and final-container evidence.
- Actual commands, test counts, browser tools/scenarios/targets, measured latency and approved provider usage/spend estimate (not audited invoice), if applicable; unrun checks and why.
- Runtime ownership, fixture cleanup, unrelated-state preservation and final container identities/end state when applicable. Do not disclose secrets or private content.
- Updated documentation, Amendment-local acceptance ledger, PLAN crosswalk and outstanding risks. Report status of stage, A04 and PLAN independently.
- Concrete next-stage proposal with remaining approvals, or final review/commit proposal after Stage 03. Do not implement ahead.
- **End with the mandatory explicit STOP declaration in Section 11. State that you have finished the stage if complete and are awaiting the user's approval for the next stage (or final review). Do not proceed until the user grants that approval.**

## Historical Stage 01 Disposition — 2026-12-12

- Stage 01: FINISHED — `IMPLEMENTED & VERIFIED` for the approved deterministic foundation scope; 10/10 Stage 01 acceptance criteria passed.
- Actual checks: 167 client tests / 8 files and 386 server tests / 21 files; type/build/format/import/lockfile/diff checks passed. Earlier failures and successful reruns are preserved in [CONTEXT](../CONTEXT.md#2026-12-12--amendment-04-stage-01-foundation-and-documentation-closure).
- Pending documentation was deferred at the user's request, then explicitly authorized and completed. No product UI or live client/provider/datastore acceptance is claimed.
- Stage 02 approach was reviewed and initially approved; the latest user instruction supersedes execution approval: complete Stage 01 writeup, then STOP. Stage 02 is NOT STARTED / ON HOLD pending renewed GO.
- Optional 02B remains deferred, not skipped; Stage 03 remains unstarted and separately gated.
- Overall Amendment 04 and PLAN 01 remain `NOT YET BUILT` because mandatory UI, native browser and final-container deliverables are absent.

| Acceptance ID | Current Result | Evidence Boundary                                                                |
| ------------- | -------------- | -------------------------------------------------------------------------------- |
| A01           | PASS           | Checkout/style/config/dependency/import/build checks                             |
| A02           | PASS           | Runtime DTO/form/error/citation and service contract tests                       |
| A03           | PASS           | Native transport wire, credential/target, cancellation and safe-error fixtures   |
| A04           | PASS           | Refresh/StrictMode/retry-count tests; no mutation or Ask replay                  |
| A05           | PASS           | Cookie ordering, generation guards, retirement and late Query publication tests  |
| A06           | PASS           | Named services/hooks, forms, Query gating/invalidation and duplicate suppression |
| A07           | PASS           | UTF-8/SSE framing, bounded parsing, malformed/order/EOF/terminal tests           |
| A08           | PASS           | Trusted citation scope/pages/markers and answered/partial/abstained protocol     |
| A09           | PASS           | Actual Ask hook/transport retirement, reader release and explicit retry          |
| A10           | PASS           | Full deterministic client and backend regression with required hygiene           |
| A11–A17       | NOT RUN        | Stage 02 native browser/runtime evidence pending                                 |
| A18           | NOT RUN        | Optional 02B deferred; no owner skip decision                                    |
| A19–A22       | NOT RUN        | Stage 03 final-container evidence pending                                        |
| A23           | NOT RUN        | Stage 01 documentation complete; all-stage closure remains pending               |

- Current amendment totals: 10 PASS, 13 NOT RUN; 0 final FAIL or BLOCKED. Initial results in Section 9 remain unchanged as history.
- PLAN A04.01–A04.09 and P07–P09 remain NOT RUN for their full required boundaries; deterministic contributions and retained P01–P06 evidence are recorded independently in CONTEXT.
- Next authorized action: NONE — STOP. Awaiting your explicit approval for Stage 02.

## Historical Stage 02 Disposition — 2026-12-12

- Renewed owner GO superseded the historical Stage 01 hold above. Stage 01 remains FINISHED / `IMPLEMENTED & VERIFIED`.
- Stage 02: FINISHED / `IMPLEMENTED & VERIFIED` for R07 functional MVP and native-browser scope. Root/auth/file routes, document dialogs and safe File Ask presentation preserve the service–hook–component architecture and one auth authority.
- Native development and production Next.js passed against the actual Express backend, approved isolated MongoDB/Qdrant and live Gemini. Controlled browser fixtures prove faults/races separately. No application image or packaged acceptance is claimed.
- Fresh final checks: 180 client tests / 9 files; 386 server tests / 21 files; 15 controlled browser tests; native development/production/deletion journeys; type/build/import/format/lockfile/hygiene checks. Historical failed checks and corrections remain in [CONTEXT](../CONTEXT.md#2026-12-12--amendment-04-stage-02-functional-mvp-and-native-browser-acceptance).
- Closed campaign `mxkojmek`: 47 paid HTTP dispatches, eight generations, eight ingested chunks, 4841 counted input and 1027 output/thinking tokens; conservative estimated USD 0.00820815, not an invoice. All approved ceilings respected.
- Final users/sessions/files/points: 0/0/0/0. Normal data, indexes/config and private files preserved. Owned native processes stopped; both original infrastructure containers/mounts retained and restored stopped.

| Acceptance ID | Current Result | Actual Boundary                                                                                 |
| ------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| A01–A10       | PASS           | Retained Stage 01 foundation with fresh complete client/server regression                       |
| A11           | PASS           | Actual auth/cookies/CORS, restoration, signed-expiry wire fixture and revoked session           |
| A12           | PASS           | Actual file pages/upload/edit invariance/delete; controlled pending/error/lifecycle states      |
| A13           | PASS           | Live PDF/TXT incremental answer, partial/abstention and trusted physical/null sources           |
| A14           | PASS           | Browser Stop/navigation/logout/account-switch/late-list/protocol faults; native fragmented HTTP |
| A15           | PASS           | Actual routes/history/deep links and two-owner API/browser isolation; no implicit Ask           |
| A16           | PASS           | Minimal list UI, desktop/mobile, keyboard/dialog/focus and safe Markdown/literal sources        |
| A17           | PASS           | Full local checks, native browser evidence, exact cleanup/preservation and documentation        |
| A18           | NOT RUN        | Optional 02B deferred; no owner skip or execution decision                                      |
| A19–A22       | NOT RUN        | Mandatory Stage 03 implementation and packaged evidence absent                                  |
| A23           | NOT RUN        | Native-stage documentation complete; all-stage closure remains pending                          |

- Stage 02 acceptance: 7 PASS / 0 final FAIL / 0 BLOCKED / 0 NOT RUN. Whole amendment: 17 PASS / 6 NOT RUN. Section 9's initial matrix and the Stage 01 disposition are preserved history; this table is the current result.
- Independent PLAN result: A04.01–A04.05 and P07 PASS; P01–P06 retained PASS. A04.06–A04.09 and P08–P09 remain NOT RUN for their complete mandatory delivery boundaries; native contributions are recorded separately.
- Amendment 04 and PLAN 01 remain `NOT YET BUILT` overall because final packaging/acceptance is absent. Normal configured BM25 setup and Node 24/Linux final runtime remain unverified; accepted backend limitations are unchanged.
- Next authorized action: NONE — STOP. Awaiting your explicit choice to approve Stage 02B or skip it, and separate approval for Stage 03. No Git mutation, packaging or PLAN 02 is authorized.

### Stage 03A Implementation Detail

- Server/client Dockerfiles use full Node 24.24.0 Bookworm build/dependency stages and Bookworm Slim non-root runtime stages; install from unchanged lockfiles. Server uses emitted JavaScript and production dependencies only.
- Next standalone output is Docker-build-only through SCOPE_STANDALONE=true, preserving native next start. The runtime contains traced dependencies, static assets and the public directory; no frontend secrets are supplied.
- Existing operator setup bodies now compile under server/src/commands; native scripts are thin imports. Normal initialization/graceful shutdown is unchanged. The new deps:ready command probes transport/replica readiness with a hard 120-second deadline and no schema/provider writes.
- Docker contexts use allowlists excluding private environments, caches, historical evidence and documents. Public tokenizer bytes are fetched and checksum-verified in their own build stage and copied to the exact offline runtime cache path.
- Production Compose uses final image names, internal datastore DNS, inherited protected mounts/network, loopback-only datastore publications, MongoDB health, bounded server retries, API/client health and direct Node signal handling.
- Local host setup, packaged environment requirements and safe persistent restart are documented in the README/MANUAL. Docker config resolution, all Linux/container execution and final browser acceptance are NOT RUN until Stage 03B approval.

## Current Stage 03A Disposition — 2026-12-13

- Stage 03A: FINISHED / IMPLEMENTED, UNVERIFIED. Eight local implementation/preparation criteria PASS; no final FAIL/BLOCKED/NOT RUN within that local boundary. Docker-dependent checks remain NOT RUN for 03B.
- Actual final checks: 396 server tests / 23 files, 180 client tests / 9 files; both typechecks/builds/formats, source/compiled server imports, compiled offline parser/tokenizer, native and standalone client output, static packaging/configuration and documentation checks.
- Server/client Dockerfiles and ignore files, production Compose, explicit compiled setup commands, transport-readiness command, safe examples and complete evaluator README/MANUAL are implemented. Both npm lockfiles and existing private files are preserved.
- Stage 02B: DEFERRED, not skipped. Stage 03B: NOT YET BUILT, awaiting explicit approval. Amendment 04 and PLAN 01: IMPLEMENTED, UNVERIFIED; complete packaged acceptance remains outstanding.
- A01–A17 retain prior PASS; A18 DEFERRED; A19–A23 remain NOT RUN for their complete runtime/all-stage boundaries. Local contributions do not substitute for Linux, image, resolved Compose, setup, browser, restart or cleanup evidence.
- The original Stage 02 browser harness starts a native backend and cannot establish final-container success unchanged. Stage 03B must reuse/adapt its Playwright journeys against final containers, with separate budget/fixture accounting.
- Proposed 03B sequence and cumulative ceilings are in MANUAL: USD 1 / 80 paid dispatches / 12 generations / 12 chunks / 100000 input / 25000 output-thinking tokens; revalidate targets/privacy/pricing and stop at first ceiling.
- No Docker commands, datastore/provider operations or Git mutations occurred. Public tokenizer download/checksum only. No temporary deployment or Stage 02B/PLAN 02 work.
- Next authorized action: NONE — STOP. Stage 03A is finished; awaiting owner review and explicit approval for Stage 03B.

## Current Stage 03B Final Disposition — 2026-12-13

- Stage 03B and mandatory Stage 03 are FINISHED / IMPLEMENTED & VERIFIED. The owner separately approved the reviewed final-container plan and its bounded provider use, then instructed implementation. Stage 03A's Docker/live prohibition was preserved within that substage.
- A04 and PLAN 01 are independently IMPLEMENTED & VERIFIED for all mandatory criteria. Optional A18/Stage 02B remains DEFERRED until the owner's post-03B decision; it was neither skipped nor executed. PLAN 02 and Git mutations remain unauthorized.
- Owner-approved README removal is preserved. The [MANUAL evaluator startup](../MANUAL.md#evaluator-startup--packaged-scope) and [acceptance reproduction](../MANUAL.md#amendment-04-stage-03b--packaged-acceptance-reproduction) replace README delivery wording in A23/A04.09/P09. All prior evidence/failures/accepted limitations remain chronological history.

| Acceptance ID | Final Result  | Evidence Boundary                                                                                                                                  |
| ------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| A01–A17       | PASS retained | Verified foundation/native evidence plus applicable current regressions                                                                            |
| A18           | DEFERRED      | Optional polish remains for owner choice after Stage 03B                                                                                           |
| A19           | PASS          | Final Linux/amd64 Node 24.24.0 images, native libraries/tokenizer, entrypoints, secret-exclusion checks and resolved single Compose                |
| A20           | PASS          | Explicit additive setup, readiness, internal DNS/loopback ports, exact HTTP origin/cookies, unchanged volumes and exact restart persistence        |
| A21           | PASS          | Actual final-container Playwright/MCP/HTTP/stores/live Gemini PDF/TXT workflow, citations/partial/abstention, deletion/logout                      |
| A22           | PASS          | Security/isolation, 15 controlled browser cases, 404 server/180 client regression tests, ledger-only cleanup/preservation, final running resources |
| A23           | PASS          | Current evaluator/manual, complete independent ledgers, actual commands/failures/limitations and final STOP                                        |

| PLAN Acceptance     | Final Result  | Basis                                                                      |
| ------------------- | ------------- | -------------------------------------------------------------------------- |
| A04.01–A04.05 / P07 | PASS retained | Native functional-browser acceptance and current regressions               |
| A04.06              | PASS          | A19/A20 final production packaging/setup/runtime                           |
| A04.07              | PASS          | A21/A22 actual final-container workflow                                    |
| A04.08              | PASS          | Prior regressions, exact synthetic cleanup and unrelated-data preservation |
| A04.09              | PASS          | Accurate CONTEXT and current MANUAL replacing owner-removed README         |
| P01–P06             | PASS retained | Independently verified A01–A03; no affected contract change                |
| P08 / P09           | PASS          | Packaged startup/workflow/regressions and reconciled reproduction/evidence |

- Final images scope-server:latest and scope-client:latest remain available; all four final services run on the existing Scope network/volumes. No temporary application deployment or acceptance container was used. Runtime compatibility was exercised on Linux/amd64 only; HTTPS, alternate host-port execution and other architectures remain outside this campaign.
- Three live generations; conservative total reservation USD 0.1768896, <=37 dispatches, 4 chunks, 94144 input and 24576 output/thinking tokens. These are upper reservations, not exact billed usage. The fourth-generation reservation was blocked before dispatch. Ledgered fixtures/accounts/sessions/points were cleaned; unrelated data and original private environment fingerprints matched.
- Full actual commands, container/platform image identities, corrected test failures and residual limits are in [CONTEXT](../CONTEXT.md#2026-12-13--amendment-04-stage-03b-final-container-acceptance). No Git staging/commit/push/branch/merge was performed.
- Next authorized action: NONE — STOP. Stage 03B is finished; await owner review. Stage 02B and PLAN 02 are not authorized.

# Scope — Client Engineering Standards

- Scoped engineering instructions for `client/**`.
- Inherit [Root AGENTS](../AGENTS.md); these instructions specialize its contracts.
- Own browser presentation, authenticated request consumption, remote state and route-local chat lifecycle.
- Current state: Amendment 01 Stage 01 neutral Next.js/Tailwind/shadcn scaffold builds and typechecks; auth UI remains future work, and native runtime checks were explicitly excluded from Amendment 01 Stage 02.
- Scaffold commands: `npm run typecheck` (includes `next typegen`), `npm run build`, `npm run format:check`; local `dev`/`start` runtime acceptance was explicitly excluded from Amendment 01 Stage 02 by the user; no auth UI/runtime verification is claimed.

---

## 0. Document Role & Instruction Hierarchy

### Authority

| Task                | Required Reading Order                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------- |
| Client              | Root AGENTS → Client AGENTS                                                               |
| Cross-Boundary      | Root AGENTS → [Server AGENTS](../server/AGENTS.md) → Client AGENTS                        |
| RAG Contract Change | Root AGENTS → Server AGENTS → Client AGENTS → [RAG Skill](../.agents/skills/rag/SKILL.md) |

- Read the approved [PLAN 01](../prompts/PLAN_01/PLAN_01.md) and current AMENDMENT before implementation.
- Inspect relevant components, hooks, services, validators, tests and available CONTEXT/MANUAL evidence.
- Use the server contract as the source of API semantics; never infer backend behavior from a mock or UI assumption.
- Read the RAG skill for changes affecting grounding, source metadata or streaming contracts; do not duplicate pipeline rules in the client.
- Follow root source-of-truth, decision states and verification rules.

---

## 1. Purpose & Engineering Objectives

### Client Objective

| Capability     | Client Responsibility                                          |
| -------------- | -------------------------------------------------------------- |
| Authentication | Register, log in, restore session and log out                  |
| Workspace      | Present owned top-level files and document management actions  |
| Upload         | PDF/TXT selection, validation, processing and failure feedback |
| File Details   | Metadata, lifecycle state, authorized original download        |
| File Ask       | Question composer, streamed answer, cancellation and retry     |
| Citations      | Server-provided source references and faithful excerpts        |
| Projects       | Future direct project uploads and project-scoped chat          |

### Engineering Priorities

- Prioritize a complete, usable authenticated document workflow over UI decoration.
- Keep Next.js responsible for presentation and request consumption, not domain authority.
- Reuse the same HTTP, authentication and streaming infrastructure across features.
- Maintain one owner for each state category; avoid duplicate caches and request paths.
- Keep route entries thin, components accessible and service functions independently testable.
- Treat security checks in UI as convenience only; Express authorizes every protected operation.

---

## 2. Current State & Development Destination

### PLAN Roadmap

| PLAN    | Client Destination                               | Initial Status  |
| ------- | ------------------------------------------------ | --------------- |
| PLAN 01 | Authenticated File Workspace & File Chat         | `NOT YET BUILT` |
| PLAN 02 | Projects, Project Chat, Replacement & Submission | `NOT YET BUILT` |

### PLAN 01 Integration Gates

| AMENDMENT | Client Boundary                                                            |
| --------- | -------------------------------------------------------------------------- |
| 01        | Next.js scaffold, Tailwind, shadcn/ui and local development configuration  |
| 02        | Consume no speculative ingestion API; server owns lifecycle delivery       |
| 03        | Confirm public Ask/SSE/citation contracts before frontend integration      |
| 04        | Complete UI, local browser, production packaging and integrated acceptance |

- Use root status vocabulary; record actual maturity in CONTEXT.
- Verify backend contracts before dependent UI integration.
- Do not build project pages, replacement or file movement during PLAN 01.
- Do not implement persistent conversation history, implicit model memory, sharing or additional formats.
- Application Dockerfile and packaged client acceptance belong to A04.

---

## 3. Architecture & Data Flow

### Technology Stack

| Area           | Approved Selection                        | Role                                 |
| -------------- | ----------------------------------------- | ------------------------------------ |
| Framework      | Next.js App Router, React                 | Routing, layouts and rendering       |
| Language       | Strict TypeScript                         | Application and contract types       |
| Toolchain      | npm, Prettier                             | Dependencies and formatting          |
| Styling        | Tailwind CSS, shadcn/ui                   | Accessible component composition     |
| Icons          | Lucide React                              | Consistent interface symbols         |
| Remote State   | TanStack Query                            | Queries, mutations and invalidation  |
| Authentication | Zustand                                   | Memory-only user/session state       |
| Forms          | React Hook Form, Zod                      | Form state and validation            |
| Transport      | Native Fetch, ReadableStream              | JSON, multipart, binary and POST-SSE |
| Markdown       | `react-markdown`, `remark-gfm`            | Safe answer rendering                |
| Testing        | Vitest, React Testing Library, Playwright | Focused tests and browser acceptance |

- Use approved dependencies when needed; commit the npm lockfile.
- Confirm version-specific Next.js/React APIs before implementation.
- Keep default framework/build settings unless an actual requirement warrants a change.
- No second HTTP client, state-management framework, design system or backend proxy by default.

### Client Ownership & Data Flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    R["App Router / Layouts"] --> UI["Domain Components"]
    UI --> H["Domain Hooks"]
    H --> Q["TanStack Query — Remote State"]
    H --> A["Zustand — Auth State"]
    H --> CHAT["Route-Local Chat State"]
    Q --> S["File / Auth Services"]
    A --> S
    CHAT --> SSE["RAG Transport / SSE Parser"]
    S --> F["Shared Native Fetch Layer"]
    SSE --> F
    F --> API["Express API — Authority"]
    API --> DB[("Canonical State / Retrieval Index")]
    class R,UI,H,Q,A,CHAT client;
    class S,SSE,F,API service;
    class DB storage;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

| Layer             | Owns                                                    | Does Not Own                     |
| ----------------- | ------------------------------------------------------- | -------------------------------- |
| App Router        | Route parameters, layouts and navigation                | API or business authority        |
| Components        | Presentation and user interactions                      | Raw HTTP calls / canonical cache |
| Hooks             | React lifecycle, queries, forms and stream coordination | Duplicate server contracts       |
| Services          | Requests, transport, serialization and SSE handling     | JSX or navigation state          |
| Validators        | Form, route, response and event boundary checks         | Server-side permissions          |
| Zustand           | Authenticated identity and access JWT                   | File cache or chat history       |
| TanStack Query    | Remote document data and mutations                      | Access JWT or refresh cookie     |
| Local React State | Current question, answer and stream lifecycle           | Durable history                  |
| Express           | Authentication, ownership, readiness and provenance     | Client presentation              |

### Rendering & Runtime Boundaries

- Prefer Server Components for static layout/presentation where appropriate.
- Add `'use client'` only at interactive boundaries requiring hooks, browser APIs or local state.
- Keep browser-owned authentication and private requests in deliberate Client Component boundaries.
- Do not serialize tokens or private remote data through public/static HTML or hydration payloads.
- Do not duplicate Express through Next.js route handlers, Server Actions or middleware-based authorization.
- Keep API origin configuration browser-reachable; do not rely on internal Compose DNS in browser code.

---

## 4. Repository Structure & Ownership

### Intended Client Structure

```text
client/
├── AGENTS.md
├── .env.example
├── Dockerfile                         # A04
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   └── (workspace)/
│   │       ├── layout.tsx
│   │       └── files/
│   │           ├── page.tsx
│   │           ├── loading.tsx
│   │           └── [fileId]/page.tsx
│   ├── components/
│   │   ├── ui/
│   │   ├── auth/
│   │   ├── layout/
│   │   ├── files/
│   │   └── chat/
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── file.service.ts
│   │   ├── rag.service.ts
│   │   └── http/
│   ├── hooks/
│   ├── stores/auth.store.ts
│   ├── providers/
│   ├── validators/
│   ├── constants/
│   ├── types/
│   ├── utils/
│   └── lib/
└── tests/
```

- Illustrative end-of-PLAN structure; do not create unused folders or empty modules.
- `app/` owns Next.js route conventions and thin page composition.
- `components/ui/` retains generated shadcn primitives and their conventions.
- Domain components live outside generated UI primitives.
- `services/http/` owns shared request and refresh coordination; `services/rag.service.ts` owns Ask transport.
- `hooks/` owns React lifecycle; pure stream parsing belongs in a service or utility.
- `validators/` owns Zod trust-boundary schemas; `types/` holds shared domain contracts where needed.

### Route Ownership

| URL               | Next.js Entry                         | Responsibility                        |
| ----------------- | ------------------------------------- | ------------------------------------- |
| `/`               | `app/page.tsx`                        | Auth-aware redirect after restoration |
| `/login`          | `(auth)/login/page.tsx`               | Login form                            |
| `/register`       | `(auth)/register/page.tsx`            | Account registration                  |
| `/files`          | `(workspace)/files/page.tsx`          | File workspace                        |
| `/files/[fileId]` | `(workspace)/files/[fileId]/page.tsx` | File details and Ask                  |

- Group authentication and workspace layouts using App Router route groups.
- Keep parent page content in `page.tsx`, not in shared layouts.
- Follow `[fileId]` dynamic segment conventions; validate params before private requests.
- Preserve deep links, refresh and Back/Forward navigation without automatic Ask replay.
- PLAN 02 introduces project routes only after approved backend contracts.

---

## 5. Engineering & Documentation Conventions

### Naming & Files

| Category             | Convention                                        | Example                               |
| -------------------- | ------------------------------------------------- | ------------------------------------- |
| Routes / Layouts     | Next.js-required names                            | `page.tsx`, `layout.tsx`, `[fileId]/` |
| Domain Directories   | Lowercase                                         | `components/files/`, `hooks/chat/`    |
| Component / Provider | PascalCase file and symbol                        | `FileWorkspace.tsx`                   |
| Hook                 | `use<Name>.ts`, no JSX                            | `useFile.ts`, `useAsk.ts`             |
| Service              | Domain + `.service.ts`                            | `rag.service.ts`                      |
| Store                | Domain + `.store.ts`                              | `auth.store.ts`                       |
| Validator            | Domain / operation + `.validator.ts` where useful | `file.validator.ts`                   |
| Helpers / Variables  | camelCase                                         | `parseSse`, `fileId`                  |
| Types / Interfaces   | PascalCase                                        | `FileDto`, `Citation`                 |
| Tests                | camelCase + `.test.ts` / `.test.tsx`              | `parseSse.test.ts`                    |

- Preserve Next.js, shadcn and tooling-required filenames as exceptions.
- Prefer readable names and established neighboring conventions over mechanical renaming.
- Use normal function declarations for components, providers and hooks; prefer small arrow functions for helpers/actions.
- Prefer default exports for page and component entry functions; follow generated shadcn exports unchanged.
- Return named actions from domain hooks; expose only needed query state and mutations.

### Source-Root Aliases

| Alias           | Intended Target                                             |
| --------------- | ----------------------------------------------------------- |
| `@/*`           | `src/*` (framework / shadcn-compatible fallback)            |
| `@components/*` | `src/components/*`                                          |
| `@hooks/*`      | `src/hooks/*`                                               |
| `@services/*`   | `src/services/*`                                            |
| `@stores/*`     | `src/stores/*`                                              |
| `@validators/*` | `src/validators/*`                                          |
| Other Aliases   | `constants`, `types`, `utils`, `providers`, `lib` as needed |

- Use existing aliases; introduce dedicated aliases only when they improve cross-root imports.
- Use short relative imports within the same domain.
- Verify resolution in Next.js development, tests and production builds.
- Do not alter generated aliases merely to conform to a preferred pattern.

### TypeScript & Validation

- Use strict `.ts` and `.tsx`; do not weaken compiler strictness to bypass errors.
- Use named interfaces for component props and domain objects; named unions for status/action variants.
- Use Zod-inferred types where schemas own external contracts; avoid parallel handwritten DTO definitions.
- Keep hook-specific types beside their owner; export/extract types only when consumers need them.
- Use `unknown` and narrowing for external JSON and exceptions.
- Do not use assertions to bypass API or SSE validation; document unavoidable library-boundary exceptions.

### Imports & Readability

- Apply root Lightning import, formatting and JSDoc conventions while retaining idiomatic React/Next.js components, hooks and exports.
- Preserve supported client aliases and keep stylesheet imports in a distinct logical group.
- Document significant component/hook lifecycle and utility contracts without narrating JSX or adding backend-style layers to presentation code.
- Place directives first; group external imports, then internal imports by category.
- Keep one blank line between logical import groups.
- Prefer explicit, braced conditionals and early returns for invalid or loading states.
- Avoid redundant `else` after a branch that returns or throws.
- Use multiline meaningful object literals, props and query options for readability.
- Leave logical spacing between functions and JSX sections.
- Use concise comments/JSDoc for non-obvious state, lifecycle or security invariants.
- Use Prettier; keep generated/build output and unrelated files out of formatting sweeps.
- Do not introduce cosmetic abstractions or restructure working components without a relevant need.

### Documentation Ownership

- Follow root Title Case, concise points/tables and Catppuccin Mocha Mermaid conventions.
- Keep exact API/event contracts in the PLAN and RAG skill.
- Record actual implementation/verification in CONTEXT and repeatable procedures in MANUAL.
- Preserve failures, limitations and subsequent corrections; avoid duplicating root status history.

---

## 6. HTTP, Authentication & Session Lifecycle

### API Consumption

| Method | Endpoint                      | Client Use                       |
| ------ | ----------------------------- | -------------------------------- |
| POST   | `/api/auth/register`          | Register and receive session     |
| POST   | `/api/auth/login`             | Establish authenticated session  |
| GET    | `/api/auth`                   | Current user                     |
| POST   | `/api/auth/refresh`           | Restore / rotate refresh session |
| POST   | `/api/auth/logout`            | Revoke session                   |
| GET    | `/api/files`                  | Paginated workspace list         |
| POST   | `/api/files`                  | Multipart upload                 |
| GET    | `/api/files/:fileId`          | Metadata                         |
| PATCH  | `/api/files/:fileId`          | Edit name / description          |
| GET    | `/api/files/:fileId/download` | Private binary download          |
| DELETE | `/api/files/:fileId`          | Permanent deletion               |
| POST   | `/api/files/:fileId/ask`      | Native POST-SSE                  |

- Server health endpoint exists; no mandatory UI polling or extra health workflow.
- Consume the approved PLAN's exact DTOs, limits and error codes.
- Use one shared native Fetch layer; do not use Axios or EventSource in parallel.
- Attach Bearer authentication only to the configured trusted API origin; avoid credentialed redirects to untrusted hosts.
- Include credentials for session-cookie endpoints; preserve explicit CORS configuration.
- Set JSON headers only where required; let the browser set multipart boundaries for FormData.
- Handle binary responses separately; no unconditional JSON parsing of 204, download or SSE responses.
- Validate successful response bodies and structured errors before updating state.

### Session Ownership

| Value              | Storage / Owner                                 |
| ------------------ | ----------------------------------------------- |
| User / Access JWT  | Zustand, memory only                            |
| Refresh Token      | Browser-managed HttpOnly cookie                 |
| Restoration State  | Auth coordination, not remote file cache        |
| Session Generation | In-memory lifecycle identity / retirement guard |
| Remote Documents   | TanStack Query, memory only                     |

- Do not persist JWTs, refresh tokens, private documents or chat content in browser storage.
- Do not attempt to read the HttpOnly cookie from JavaScript.
- Coalesce concurrent refresh attempts into a single in-flight operation per active client session.
- Allow at most one eligible retry after refresh; do not automatically replay unsafe mutations or started streams.
- Avoid infinite refresh loops; refresh/logout transport must not recursively refresh itself.
- Distinguish restoration in progress, authenticated, unauthenticated and temporary service failures.
- Gate private requests and redirects until restoration resolves.

### Authentication Flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    BOOT["Page Load / Auth Bootstrap"] --> REF["Single Refresh Request"]
    REF --> OK{"Valid Session Response?"}
    OK -->|Yes| AUTH["Publish User + JWT In Memory"]
    OK -->|Invalid| PUBLIC["Unauthenticated / Login"]
    OK -->|Transient Failure| ERR["Restore Error / Retry"]
    AUTH --> REQ["Private Query / Mutation"]
    REQ --> EX{"Eligible Expired Access Token?"}
    EX -->|Yes| ROT["Coalesced Refresh / Safe Retry Once"]
    EX -->|No| RESP["Consume Response / Handle Error"]
    ROT --> RESP
    AUTH --> OUT["Logout / Account Change"]
    OUT --> CLEAR["Abort / Retire Requests / Clear Private State"]
    CLEAR --> PUBLIC
    class BOOT,AUTH,PUBLIC,REQ,RESP client;
    class REF,ROT,OUT,CLEAR service;
    class OK,EX caution;
    class ERR denied;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

### Logout & Account Isolation

- Retire the current session before publishing a new account's data.
- Cancel private queries, streams and other active request consumers.
- Clear private query caches, access tokens and route-local conversations.
- Prevent late refresh or request completion from restoring a retired session or repopulating cleared caches.
- Treat failed server logout as a revocation failure; clear local state and communicate the limitation without claiming server success.
- Do not let an obsolete callback clear or overwrite the state of a newer session.
- Browser route guards and disabled controls remain UX only; Express owns authorization.

---

## 7. Forms, State & Document Workspace

### State Ownership

| State                       | Owner                   | Lifecycle                                     |
| --------------------------- | ----------------------- | --------------------------------------------- |
| Auth Identity / JWT         | Zustand                 | Until logout / account retirement             |
| File List / Metadata        | TanStack Query          | Current authenticated session                 |
| Remote Mutations            | TanStack Query          | Operation lifecycle and relevant invalidation |
| Form Values / Errors        | React Hook Form + Zod   | Current form                                  |
| Selected Route              | Next.js App Router      | Current URL                                   |
| Chat Exchanges / Composer   | Local React state/hooks | Current file/page visit                       |
| Stream Reader / Abort       | Dedicated hook/service  | Current exchange                              |
| Dialog / Presentation State | Local React state       | Current view                                  |

- Use stable query keys identifying resource, pagination and authenticated scope as appropriate.
- Centralize query key conventions; avoid parallel copies of canonical file state.
- Invalidate or update only relevant cached data after mutations.
- Do not persist private caches or mirror TanStack Query data into Zustand.
- Pass cancellation signals where supported; suppress stale publications even when abort cannot stop a request.
- Prefer minimal provider and hook composition; avoid unnecessary global state.

### Public Identity & DTO Validation

| Value                              | Browser Representation                               |
| ---------------------------------- | ---------------------------------------------------- |
| User / Session / File / Project ID | Serialized 24-character hexadecimal ObjectId         |
| Content Revision                   | Serialized ObjectId                                  |
| Qdrant Chunk ID                    | UUID string                                          |
| Membership                         | `projectId` ObjectId string or `null`                |
| Dates                              | Valid API timestamp strings; format for presentation |

- Keep canonical IDs as opaque strings; validate their format and normalize case consistently with the server.
- Do not import Mongoose or BSON or infer permissions from ID shape.
- Never send user ownership, revision, readiness or Top-K values as client-authoritative fields.
- Consume only the public DTO; internal storage keys, credential hashes and MongoDB model internals are not UI inputs.

### Forms & Uploads

| Form          | Required Behavior                                                |
| ------------- | ---------------------------------------------------------------- |
| Register      | Name, email and password; Unicode names; preserve exact password |
| Login         | Email and password; generic server error feedback                |
| Upload        | One PDF/TXT; optional name and description; FormData             |
| Edit Metadata | Name and/or description; at least one changed field              |
| Ask           | Non-empty question, maximum 2000 characters                      |

- Use React Hook Form + Zod for validation and accessible field-level errors.
- Follow approved limits: 20 MiB file, name 255, description 1000, PDF 300 pages enforced server-side.
- Treat browser MIME/extension checks as early feedback, not a replacement for server validation.
- Do not trim passwords or silently transform user document content.
- Prevent duplicate submissions while a mutation is active; avoid speculative optimistic success for uploads/deletes.
- Upload is synchronous ingestion: show waiting/processing feedback until response; do not claim ready early or fabricate percentage progress.
- On failed ingestion, refresh relevant list state; display the safe backend error and available failed record.

### File Lifecycle Presentation

| Status       | UI Behavior                                                                    |
| ------------ | ------------------------------------------------------------------------------ |
| `processing` | Show processing; no Ask/download; block conflicting operations                 |
| `ready`      | Allow chat, metadata editing, download and deletion                            |
| `failed`     | Show ingestion failure and permitted cleanup; no Ask/download                  |
| `deleting`   | Show unavailable/retryable cleanup state; no Ask/download or conflicting edits |

- Render loading, empty, error and paginated list states distinctly.
- Display safe metadata including name, type, size and status.
- Use confirmation for permanent deletion; explain cleanup failures without claiming deletion succeeded.
- Download through authenticated binary endpoint; use safe attachment filenames and release temporary object URLs.
- Metadata edits must not imply that content has been replaced or reindexed.
- After deletion, remove/invalidate affected queries and retire the active chat if applicable.
- No client-side indexing, original-file caching or unsupported file movement controls.

### UI & Accessibility

- Use Tailwind utility classes and shadcn primitives; compose a consistent workspace layout.
- Favor responsive forms, document actions and readable chat output over decorative complexity.
- Preserve accessible names, labels, keyboard interaction, focus and dialog behavior.
- Provide meaningful loading/error messages; avoid relying only on color for status.
- Keep question composer and cancellation controls usable with keyboard and narrow viewports.
- Use semantic buttons and links; do not use click-only generic containers for primary actions.
- Respect reduced-motion preferences when adding animation; avoid unnecessary motion or large UI dependencies.

---

## 8. File Ask, Streaming & Citations

### Ask Transport Contract

| Area             | Approved Contract                         |
| ---------------- | ----------------------------------------- |
| Route            | `POST /api/files/:fileId/ask`             |
| Auth             | Bearer access JWT                         |
| Body             | `{ question }` only                       |
| Response         | `text/event-stream`                       |
| Client Transport | Native Fetch + ReadableStream             |
| Scope            | Server-authorized selected ready file     |
| Retrieval        | Server-owned Top-K 8; future project K=12 |
| Conversation     | Independent questions, no history sent    |

- Use one shared RAG transport and exchange lifecycle for file Ask and later Project Ask.
- Never accept UI-selected owner/file arrays, revision overrides or Top-K parameters as public Ask inputs.
- Check status and Content-Type before treating a response as SSE.
- Handle pre-stream JSON errors through the common error contract.
- Do not auto-submit on route load, reload, browser history or session restoration.
- Keep multiple exchanges in memory only during a page visit; communicate lack of conversational model memory.

### Event Contract

| Event       | Data / Required Handling                                                         |
| ----------- | -------------------------------------------------------------------------------- |
| `delta`     | `{ text: string }`; append provisional text                                      |
| `citations` | `{ citations: Citation[] }`; validate and stage once                             |
| `done`      | `{ status: "answered" }` or `{ status: "abstained" }`; validate terminal success |
| `error`     | `{ error: string, code: string }`; terminal failure                              |

- Decode UTF-8 incrementally and parse SSE independently of network chunk boundaries.
- Handle fragmented frames, line endings, multiple events per read and split source markers.
- Validate event JSON, schema, order and terminal semantics.
- Successful sequence: zero or more deltas, one citations event, one done, then close.
- Reject missing/duplicate terminal events, malformed data and invalid citation completion; never promote truncated output to completed.
- Treat EOF without valid done as incomplete; error must not be followed by successful completion.
- Publish final citations only after validated completion; abstention has an empty citation array.
- Keep already-received partial text distinguishable from completed answers when a stream fails.

### Exchange Lifecycle

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#1e1e2e","primaryColor":"#45475a","primaryTextColor":"#cdd6f4","primaryBorderColor":"#89b4fa","lineColor":"#a6adc8","secondaryColor":"#313244","tertiaryColor":"#181825","fontFamily":"Inter, sans-serif"}}}%%
flowchart TD
    Q["Explicit Question Submission"] --> S["Start POST / SSE Exchange"]
    S --> D["Provisional Deltas"]
    D --> C["Stage Validated Citations"]
    C --> T{"Valid Done / Completion?"}
    T -->|Answered| A["Completed Answer + Sources"]
    T -->|Abstained| B["Completed Abstention"]
    T -->|Invalid / EOF| E["Incomplete / Error"]
    S -->|Transport Failure| E
    D -->|Terminal Error| E
    S -->|Cancel / Navigation / Logout| X["Abort + Retire Exchange"]
    D -->|Cancel / Navigation / Logout| X
    C -->|Cancel / Navigation / Logout| X
    class Q,A,B client;
    class S,D,C,X service;
    class T caution;
    class E denied;
    classDef client fill:#2b3046,stroke:#89b4fa,stroke-width:1px,color:#cdd6f4;
    classDef service fill:#2c3642,stroke:#94e2d5,stroke-width:1px,color:#cdd6f4;
    classDef storage fill:#332e46,stroke:#cba6f7,stroke-width:1px,color:#cdd6f4;
    classDef verified fill:#2e363c,stroke:#a6e3a1,stroke-width:1px,color:#cdd6f4;
    classDef planned fill:#30323f,stroke:#b4befe,stroke-width:1px,color:#cdd6f4;
    classDef caution fill:#38362e,stroke:#f9e2af,stroke-width:1px,color:#cdd6f4;
    classDef denied fill:#39303d,stroke:#f38ba8,stroke-width:1px,color:#cdd6f4;
```

- Use AbortController for explicit cancellation and lifecycle retirement.
- Scope exchange ownership to current authenticated session, selected file and page visit.
- On navigation, file change, logout or account change, retire stale exchange callbacks and cancel reader/requests.
- Guard async completion against obsolete exchange IDs; handle React StrictMode without duplicate submissions.
- Permit explicit user retry after an error; do not replay a partially completed Ask automatically.
- Release readers and abort listeners when no longer needed; do not claim provider-side cancellation beyond server guarantees.

### Trusted Citation DTO

| Field        | Validation / Presentation                          |
| ------------ | -------------------------------------------------- |
| `sourceId`   | Request-local `S1`, `S2`, ...; match answer marker |
| `fileId`     | Serialized canonical ObjectId                      |
| `fileName`   | Server-provided file name; render as text          |
| `revisionId` | Serialized content revision ObjectId               |
| `chunkId`    | Qdrant UUID string                                 |
| `pageStart`  | Positive one-based physical PDF page or null       |
| `pageEnd`    | Valid inclusive page range or null                 |
| `excerpt`    | Faithful server-provided evidence text             |

- Validate all eight fields, consistent page nullability/ranges and source ID uniqueness.
- For file Ask, verify citations refer to the selected file; this is defense in depth, not authorization.
- Render source ID, file name, page range and excerpt; TXT has no page number.
- Associate answer markers with validated citations, never with invented model metadata.
- Provide access to the authorized original through download; do not imply a stale revision is the current original after replacement is introduced.
- Invalid or unknown source markers must not become clickable trusted citations or completed answered exchanges.
- Citation membership is not proof of factual correctness; do not label all completed model answers as factually verified.

### Safe Answer Rendering

- Use `react-markdown` and `remark-gfm` for formatting.
- Do not enable raw HTML or unsafe Markdown plugins.
- Render filenames, excerpts and errors as untrusted text; validate generated link protocols and prevent unsafe navigation.
- Do not load untrusted external images/resources automatically from generated Markdown.
- Distinguish answered, abstained, incomplete and canceled exchanges.
- Make citation cards inspectable and readable; do not display unsupported numerical confidence scores.

---

## 9. Configuration, Development & Packaging

| Area             | Development                  | Packaged (A04)                                       |
| ---------------- | ---------------------------- | ---------------------------------------------------- |
| Client           | Native `npm run dev`         | Production Next.js image                             |
| Client Port      | 3000                         | Configured published port                            |
| API Base         | `http://localhost:8080/api`  | Browser-reachable configured API origin              |
| Express          | Local Node process           | Compiled server container                            |
| Infrastructure   | Docker MongoDB/Qdrant        | Private Compose network                              |
| Cookie Transport | Explicit local HTTP settings | Secure under HTTPS; verify evaluator HTTP separately |

- Use `NEXT_PUBLIC_API_URL` as validated public build-time configuration; normalize base URL construction.
- Supply public variables at the correct Next.js build stage; rebuild when baked configuration changes.
- Never expose MongoDB/Qdrant credentials, JWT signing keys or Gemini credentials through `NEXT_PUBLIC_*` or frontend bundles.
- No application images before A04 merely for development or backend amendment testing.
- Verify packaged startup, client direct-route loads and browser access to the actual API URL in A04.
- Keep public environment examples safe; follow root isolated Compose project/volume rules.
- Do not use `http://server:8080` as a browser-side API address.

---

## 10. Security, Scope Governance & Git Safety

### Browser Trust Boundaries

| Boundary                | Required Protection                                               |
| ----------------------- | ----------------------------------------------------------------- |
| Session                 | Memory-only access JWT; browser-managed refresh cookie            |
| HTTP                    | Trusted API origin, validated inputs/responses, bounded retries   |
| Private State           | Session-aware caches, cancellation and stale-publication guards   |
| Document / Model Output | Safe Markdown, text rendering and validated links                 |
| Citations               | Validated server-provided provenance; no model-generated metadata |
| Client Bundle           | Public configuration only                                         |
| Logs / Tests            | No passwords, JWTs, cookies or private excerpts in evidence       |

- Never bypass backend owner/readiness checks for a convenient UI workflow.
- Handle foreign and missing resources consistently; do not infer existence from client cache state.
- Treat `FILE_NOT_READY`, `FILE_BUSY`, invalid session, rate limits and cleanup/provider errors as distinct actionable states.
- Avoid leaking previous-account file names, chat output or citations during restoration/navigation.

### Practical Governance

| Situation                                | Action                                            |
| ---------------------------------------- | ------------------------------------------------- |
| Routine component/hook decision          | Proceed using established conventions             |
| Minor reversible UI decision             | Choose a reasonable default; prioritize usability |
| Relevant UI/transport defect             | Diagnose, fix and verify                          |
| Material API/auth/state/framework change | Seek approval for the affected decision           |
| Blocked browser/runtime check            | Run safe independent checks and report gap        |
| Unrelated defect                         | Record separately; avoid expanding the task       |

- Inherit root decision states, review gates and approved scope.
- Inspect working tree, branch and relevant diff; preserve unrelated user edits.
- No unauthorized branch/commit/push/merge/reset or destructive operations.
- Do not request repeated approval for routine operations already covered by the current stage.
- Do not weaken session isolation, validation or citation handling to satisfy a demo deadline.

---

## 11. Verification & Acceptance

### Proportional Client Checks

| Change                   | Appropriate Checks                                                              |
| ------------------------ | ------------------------------------------------------------------------------- |
| Documentation            | Formatting, consistency and contract review                                     |
| Pure Utility / Validator | Focused deterministic tests, types and affected regression                      |
| Component / Hook         | React Testing Library / Vitest; relevant interaction and lifecycle tests        |
| HTTP / Auth              | Transport, refresh, errors, account switching and request retirement            |
| SSE / Citations          | Fragmentation, validation, terminal states, cancellation and stale updates      |
| Product Workflow         | Approved local Playwright browser acceptance                                    |
| Packaging                | Next.js production build, resolved Compose config and packaged browser workflow |

### Required PLAN 01 Acceptance

- Authentication:
  - Register/login, restoration, invalid/expired session, logout and safe error feedback.
  - Coalesced refresh and no unsafe mutation/stream replay.
- Workspace:
  - PDF/TXT upload, processing/failure states, pagination, metadata edit, download and confirmed deletion.
  - Non-ready and unavailable file behavior; direct route load and reload.
- Ask:
  - Incremental text, validated citations, correct page display, abstention and explicit retry.
  - Fragmented UTF-8/SSE, invalid completion, terminal errors and cancellation.
- Isolation:
  - Account switch and logout clear private data; obsolete requests cannot publish.
  - File navigation retires streams; React StrictMode does not duplicate explicit questions.
- Integrated Acceptance:
  - Local browser workflow before packaging.
  - Production browser with real stores, native API and approved live provider.
  - Basic responsive layout, keyboard, focus and accessible feedback.

### Verification Gates & Evidence

- Stage 01: implement approved scope; run focused deterministic tests, type checks, build and diff checks; stop for review.
- Stage 02: run approved real runtime/browser checks against isolated fixtures.
- A01 is scaffold-only on the client; A04 owns the complete local and packaged browser acceptance.
- Use actual installed package scripts and approved provider budget; do not infer real behavior from mocks.
- Record exact commands, results, failures and unrun checks in CONTEXT; update MANUAL for reproduction.
- Distinguish component mocks, native API, local browser, live provider and packaged runtime evidence.
- Report remaining acceptance gaps without claiming the PLAN is complete.

---

## 12. Standard Engineering Workflow

- Before implementation:
  - Read scoped instructions, approved PLAN/AMENDMENT and relevant backend contracts.
  - Inspect Git state, affected routes/components/hooks/services and relevant tests.
- During implementation:
  - Keep route composition thin; reuse state owners, shared transport and validators.
  - Verify request/response assumptions against the backend; diagnose relevant failures independently.
  - Preserve obsolete-request guards and error handling across state changes.
- At completion:
  - Run applicable checks for the authorized stage and record actual outcomes.
  - Update evidence/reproduction documents and follow the review gate.
  - Continue safe independent checks when one boundary is blocked; report outstanding verification.

---

## 13. Commands, Tooling & MCP Usage

| Purpose                | Command / Tool                                                           |
| ---------------------- | ------------------------------------------------------------------------ |
| Dependencies           | `npm ci` in `client/` after lockfile exists                              |
| Native Development     | `npm run dev` in `client/`                                               |
| Unit / Component Tests | Actual Vitest / React Testing Library scripts                            |
| Static Checks          | Actual typecheck, format, lint and build scripts                         |
| Browser Acceptance     | Playwright, after applicable approval                                    |
| Browser Diagnosis      | Chrome DevTools, focused runtime/network issue                           |
| Version-Specific Docs  | Context7, if available and needed                                        |
| Packaged Startup       | Root `docker compose -f compose.yml -f compose.prod.yml up --build`, A04 |

- Inspect actual scripts and MANUAL; intended commands are not verified evidence.
- Prefer Playwright for reproducible journeys; use DevTools for focused console, CORS, cookies, hydration or SSE diagnosis.
- Avoid duplicate browser tool runs without a concrete reason.
- Confirm MCP availability; use safe alternatives when unavailable.
- Use approved test accounts/documents and protect credentials/private content in screenshots, traces and logs.

---

## 14. Explain-Back Requirement

- Summarize:
  - Affected route, component, hook, service and validator boundaries.
  - State ownership and HTTP/auth/stream lifecycle changes.
  - Validation, error handling, accessibility and session isolation behavior.
  - Exact checks executed and their results; local vs packaged browser boundary.
  - Remaining risks, unverified scope and evidence/documentation updates.
- Do not claim backend, provider or production verification unless actually exercised.

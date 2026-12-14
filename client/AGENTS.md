# Scope — Client Engineering Standards

## Current PLAN 02 A05 Presentation Boundary — 2026-12-14

- Owner approved [A05](../prompts/PLAN_02/AMENDMENTS/05_UI_REFINEMENT_FINAL_ACCEPTANCE_AND_SUBMISSION.md) Stage 01 only. Existing functional MVP and A01–A04 verification remain independent. Application-wide refinement is mandatory; earlier optional/deferred wording is historical.
- Use the shared neutral-black tokens and existing local Poppins 400/500/600/700. The shell owns one 240px desktop sidebar and main offset; narrower navigation stays in flow. Root action tiles reuse existing upload/project dialogs. Folder cards, file explorers, auth forms and viewport-bounded dialogs share the same controls and focus styling.
- Shared File/Project Ask retains all scope cards, one keyboard-focusable exchange reader and a separate bottom composer within a bounded conversation region. Preserve the existing follow ref/effect, handlers, keys, File revision identity, trusted EOF boundary, source focus and exact excerpt/page rendering. No hooks, services, validators, caches or auth changes for presentation.
- Read and purposefully apply the four installed frontend skills under Scope's rules; no registry, dependency, font, CLI upgrade or integration follows from their recommendations. Keep the custom RAG skill unchanged.
- [Local evidence](../prompts/PLAN_02/CONTEXT.md#a05-stage-01--2026-12-14) distinguishes synthetic component/browser proof from actual routes. STOP for visual review and explicit native 02A approval. No Stage 01 native service, Docker, live stores/provider, packaging, README or Git mutation; later 02A–02D gates remain separate.

## Current PLAN 02 A04 Client Contract — 2026-12-13

- Owner-approved [A04](../prompts/PLAN_02/AMENDMENTS/04_FRONTEND_INTEGRATION_AND_MVP_COMPLETION.md) supersedes foundation-only client work. Stage 01 implements the complete functional MVP; Stage 02 owns separately approved native integrated browser/store/provider acceptance. Stages 01/02 FINISHED. Functional MVP UI and A04: IMPLEMENTED & VERIFIED for all mandatory native acceptance; P07 PASS. P08–P10 NOT RUN, PLAN 02 NOT YET BUILT. Checkpoint 05 reached; STOP for owner review and separate commit/A05 approval.
- Routes: combined projects/standalone `/`, `/projects/[projectId]`, `/projects/[projectId]/ask`, existing `/files/[fileId]`, login/register. No separate index routes.
- Use neutral-black dark-only tokens and locally bundled licensed Poppins 400/500/600/700, including forms/portals/Markdown/code. Sidebar, compact document cards and shared Ask are functional MVP; application-wide polish is planned in A05.
- Strict File DTO has explicit nullable canonical membership. Root list/upload remains null-only; project lists/uploads require exact project ID. Complete members use one `limit=20&offset=0` GET, distinct IDs, total <=20 and exact length/membership; all states count.
- Project keys: `private/generation/projects/list/limit/offset`, `detail/id`, `members/id`; existing File keys retained. Current-generation invalidation, old-read cancellation, safe GET retry only, no mutation/Ask replay.
- Destructive mutations retire File and affected Project exchanges before dispatch. Client-lifetime pending/uncertain state survives route remount; only a fresh post-settlement metadata read reconciles Ask. No rollback claim; an explicit cleanup-delete retry remains allowed.
- D14 LOCKED: every Project Ask freshly fetches complete members, freezes ready file/revision/MIME descriptors, sends question-only JSON. Public readiness is not recovery-safe eligibility. Exact-pair/MIME citation matching is consistency checking, not authorization.
- Shared strict SSE: File S1–S8, Project S1–S12; Unicode code-point deltas; retained 256 KiB answer/64 KiB excerpt/4 MiB frame/8 MiB stream limits; valid EOF before trusted sources. Safe Markdown, no remote model links/images, route/session/revision retirement and page-local independent questions.
- A01–A03 remain independently verified; no new integrated-browser claim from local tests. Stage 01 has no Docker/live-store/Gemini/native-service/Git/README operation. Stage 02 and A05 require separate approvals.
- Actual native Chrome workflows, frozen paid semantic review, controlled S12/races/EOF, accessibility/fonts, persistence and exact cleanup/preservation/restoration PASS. All owned native services stopped and original containers restored stopped. Earlier PLAN 01 and A01–A03 evidence below remains historical; [current evidence](../prompts/PLAN_02/CONTEXT.md#a04-stage-02--2026-12-13). Runtime authority is exhausted; no A05/Git/README action.

## A03 Backend Replacement Consumer Contract

- A03 backend Stage 01/02 FINISHED / IMPLEMENTED & VERIFIED; eight full acceptance PASS at Checkpoint 04. Actual native server/store/provider evidence is independent of deferred client integration.
- Backend replacement API: `PATCH /api/files/:fileId/replace`, exactly one multipart file, no metadata fields; HTTP 200 existing File DTO after ready. Canonical file ID/name/description/membership persist; revision/MIME/size change.
- Replacement is destructive and may leave unavailable failed metadata after old content is removed. Failure/ambiguous completion requires canonical refetch; never automatically replay replacement or assume rollback/ready.
- A03 changes no client source, validators, hooks, pages or transport. Standalone/null membership and S1–S8 assumptions remain until A04/A05. Future UI must confirm irreversible loss and invalidate affected chat/query state on revision change.
- Backend local/runtime/full evidence is in [CONTEXT](../prompts/PLAN_02/CONTEXT.md#a03-stage-02--2026-12-13). No new client/browser acceptance is claimed. P01–P06 PASS; PLAN 02 NOT YET BUILT. Fixtures absent, infrastructure restored stopped, no current runtime/Git/A04 authority; STOP at Checkpoint 04.

## Inherited PLAN 02 Consumer Boundary

- A01/A02 backend acceptance is independently IMPLEMENTED & VERIFIED after combined native Stage 02. PLAN 02 client features remain NOT YET BUILT; client source/tests and browser integration were outside this campaign.
- Server supports member File Ask and Project Ask. Root server list/upload remains explicit null. Client `projectId: z.null()`, standalone navigation and single-file Ask scope intentionally remain until A04/A05.
- Deferred assumptions: `validators/rag.validator.ts` accepts S1–S8 and at most eight citations; `services/rag.service.ts` requires one captured file/revision/MIME and S1–S8 markers. Future Project validation needs complete bounded metadata (D14 remains provisional/open), S1–S12 and multi-file provenance.
- Existing frame/stream caps are 4 MiB/8 MiB. A02 preserves server input/output caps; its serialization audit is in MANUAL. Review future Project consumption under A04 rather than changing client validators now.
- No member/project browser workflow or replacement is accepted at Checkpoint 03. Existing PLAN 01 acceptance is historical; new deterministic client regressions are recorded separately. No client source edits, Git mutation or further runtime operation is authorized. See [PLAN 02 evidence](../prompts/PLAN_02/CONTEXT.md).

## Historical PLAN 01 Packaging Policy — 2026-12-13

- Follow the [root Stage 03 policy](../AGENTS.md#historical-plan-01-stage-03-policy--2026-12-13): 03A preserved its local-only restriction; separately owner-approved 03B is FINISHED / IMPLEMENTED & VERIFIED. Final-container browser/live-provider workflows, controlled regressions, persistence and cleanup passed. Only the completed native server A01/A02 scope above supersedes that closure; Git actions remain unauthorized.
- Stage 02B remains DEFERRED until after 03B, not a prerequisite. Reuse final application containers and existing protected Scope infrastructure/volumes with ledgered fixtures.
- Dockerfile cosmetics follow the [root Dockerfile conventions](../AGENTS.md#dockerfile-cosmetic-conventions).
- Environment templates/private layout follow the [root environment conventions](../AGENTS.md#environment-file-conventions); client examples contain empty assignments only.
- Host initialization is explicit. Packaging retains existing public contracts and private environments; see [PLAN 01 MANUAL](../prompts/PLAN_01/MANUAL.md#amendment-04-stage-03a--packaging-and-local-reproduction) for commands.

- Scoped engineering instructions for `client/**`.
- Inherit [Root AGENTS](../AGENTS.md); these instructions specialize its contracts.
- Own browser presentation, authenticated request consumption, remote state and route-local chat lifecycle.
- Amendment 04 and PLAN 01 are IMPLEMENTED & VERIFIED for mandatory acceptance. Native foundation/functional scope and final Linux Node 24 standalone packaging, real-store/provider browser journeys, controlled faults, restart and cleanup passed. Existing service–hook architecture and public API are unchanged. Stage 02B remains DEFERRED for owner choice after 03B; PLAN 02 is stopped at Checkpoint 03 above.
- Foundation commands: `npm run typecheck` (includes `next typegen`), `npm test`, `npm run build`, `npm run format:check`; actual outcomes and reproduction are in PLAN 01 CONTEXT/MANUAL. A01's client runtime exclusion remains historical; A04 Stage 01 establishes deterministic checks only.

---

## 0. Document Role & Instruction Hierarchy

### Authority

| Task                | Required Reading Order                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------- |
| Client              | Root AGENTS → Client AGENTS                                                               |
| Cross-Boundary      | Root AGENTS → [Server AGENTS](../server/AGENTS.md) → Client AGENTS                        |
| RAG Contract Change | Root AGENTS → Server AGENTS → Client AGENTS → [RAG Skill](../.agents/skills/rag/SKILL.md) |

- Read the approved [PLAN 02](../prompts/PLAN_02/PLAN_02.md) and current AMENDMENT before implementation.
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
| File Details   | Metadata, lifecycle state and citation excerpts                |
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

| PLAN    | Client Destination                               | Initial Status           |
| ------- | ------------------------------------------------ | ------------------------ |
| PLAN 01 | Authenticated File Workspace & File Chat         | `IMPLEMENTED & VERIFIED` |
| PLAN 02 | Projects, Project Chat, Replacement & Submission | `NOT YET BUILT`          |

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
│   │   ├── login/page.tsx             # Stage 02
│   │   ├── register/page.tsx          # Stage 02
│   │   └── files/[fileId]/page.tsx    # Stage 02
│   ├── components/
│   │   ├── ui/
│   │   ├── Auth/
│   │   ├── Layout/
│   │   ├── File/
│   │   └── Ask/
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

| URL               | Next.js Entry                 | Responsibility                      |
| ----------------- | ----------------------------- | ----------------------------------- |
| `/`               | `app/page.tsx`                | Protected file workspace (Stage 02) |
| `/login`          | `app/login/page.tsx`          | Login form                          |
| `/register`       | `app/register/page.tsx`       | Account registration                |
| `/files/[fileId]` | `app/files/[fileId]/page.tsx` | File details and Ask                |

- The approved A04 route contract uses `/` as the workspace; no standalone `/files` page. Product routes remain Stage 02 work.
- Keep parent page content in `page.tsx`, not in shared layouts.
- Follow `[fileId]` dynamic segment conventions; validate params before private requests.
- Preserve deep links, refresh and Back/Forward navigation without automatic Ask replay.
- PLAN 02 introduces project routes only after approved backend contracts.

---

## 5. Engineering & Documentation Conventions

### 5.1. General Engineering Principles

- Write clean, readable, explicit and consistently organized TypeScript.
- Prioritize correctness, maintainability and simplicity over brevity or clever abstractions.
- Preserve the approved Next.js App Router architecture and service–hook–component separation.
- Treat this section as the authoritative reference for frontend cosmetic coding conventions.
  - The examples provided here are sufficient for understanding and applying the required style.
  - Do not inspect external repositories solely to determine cosmetic coding conventions.
  - Examples illustrate organization and coding style; they do not supersede approved technical contracts.
- Apply these conventions from the beginning of implementation.
- Apply these conventions to newly introduced and modified handwritten source and tests.
- Preserve existing user modifications.
- Do not perform unrelated formatting sweeps or introduce cosmetic abstractions.
- Prettier handles mechanical formatting; this section governs semantic organization and readability.

### 5.2. Naming & File Organization

| Category                   | Convention                         | Example                  |
| -------------------------- | ---------------------------------- | ------------------------ |
| Component Domain Directory | PascalCase                         | `components/File/`       |
| Component                  | PascalCase                         | `FileWorkspace.tsx`      |
| Provider                   | PascalCase                         | `AuthProvider.tsx`       |
| Hook Domain Directory      | Lowercase                          | `hooks/auth/`            |
| Hook                       | `use<Name>.ts`                     | `useFile.ts`             |
| Service Domain Directory   | Lowercase                          | `services/file/`         |
| Service Aggregator         | Domain + `.service.ts`             | `file.service.ts`        |
| Service Operation          | camelCase                          | `getFile.ts`             |
| Configuration              | Domain + `.config.ts`              | `query.config.ts`        |
| Store                      | Domain + `.store.ts`               | `auth.store.ts`          |
| Validator                  | Domain/operation + `.validator.ts` | `login.validator.ts`     |
| Utility                    | camelCase                          | `parseSse.ts`            |
| Error Class                | PascalCase                         | `ApiError.ts`            |
| Variables / Functions      | camelCase                          | `accessToken`, `getFile` |
| Types / Interfaces         | PascalCase                         | `FileDto`, `FileStatus`  |
| Constants                  | UPPER_SNAKE_CASE                   | `API_BASE_URL`           |
| Tests                      | camelCase + `.test.ts`             | `parseSse.test.ts`       |

- User-controlled multiword filenames and directories use lowerCamelCase unless a specific convention above applies.
- Single-word names may remain lowercase.
- Do not use hyphenated user-controlled TypeScript or TSX filenames.
- Use `.test.tsx` only when JSX is actually required.
- Prefer descriptive names that communicate responsibility.
- Use predicate names beginning with `is`, `has`, `can` or `should` where appropriate.

Exceptions:

- Preserve Next.js-required filenames and route segment conventions.
- Preserve generated shadcn/ui lowercase filenames and exports under `components/ui/`.
- Preserve framework/tool-required names such as `next.config.ts`, `next-env.d.ts` and test-runner configuration files.
- Do not rename established files solely for cosmetic consistency unless explicitly authorized.

### 5.3. Folder-Based Routing

- Use Next.js App Router directory conventions.
- New routes must use directories corresponding to URL segments.
- Dynamic parameters must use Next.js bracketed directories, such as `[fileId]/`.
- Use `page.tsx` for page entry points.
- Use `layout.tsx` only for presentation or providers genuinely shared by descendant routes.
- Parent-page content belongs in the parent `page.tsx`, not its shared layout.
- Keep route entries thin.
  - Route entries own page composition and framework-specific routing.
  - Hooks own React lifecycle and application coordination.
  - Services own non-React API and transport operations.
  - Components own presentation.
- Do not place HTTP requests, session rotation, SSE parsing or backend business rules directly inside route entries.
- Do not manually edit Next.js-generated route types.
- Do not introduce route groups, parallel routes, intercepted routes or additional layouts without a concrete requirement.

Illustrative PLAN 01 structure:

```text
app/
├── layout.tsx
├── page.tsx
├── globals.css
├── login/
│   └── page.tsx
├── register/
│   └── page.tsx
└── files/
    └── [fileId]/
        └── page.tsx
```

- This illustrates route conventions, not authorization to create routes before their approved implementation stage.

### 5.4. Components & Providers

Component domain directories and reusable component files use PascalCase.

```text
components/
├── Auth/
│   ├── LoginForm.tsx
│   └── RegisterForm.tsx
├── File/
│   ├── FileWorkspace.tsx
│   └── FileList.tsx
├── Ask/
│   ├── AskPanel.tsx
│   └── AskComposer.tsx
├── Common/
└── ui/
```

- Keep `components/ui/` reserved for shadcn primitives.
- Preserve generated primitive APIs and export conventions.
- Organize domain components according to their responsibility.
- Do not create one directory or component per trivial JSX element.
- Extract components when reuse, complexity or ownership justifies extraction.
- Keep providers focused on shared application context.
- Do not introduce a provider for state that belongs to one component or route.

#### Component & Provider Exports

React components and providers must use normal function declarations.

```tsx
interface FileWorkspaceProps {
  fileId: string;
}

export default function FileWorkspace({ fileId }: FileWorkspaceProps) {
  // Implementation.
}
```

- Prefer default exports for primary component and provider entry points.
- Use named interfaces for component props.
- Destructure props in the function parameters where readable.
- Keep component-specific interfaces beside their owning component.
- Export prop interfaces only when another module genuinely requires them.
- Preserve framework-required and generated export conventions.

### 5.5. Hooks

- Hook domain directories remain lowercase.
- Hook filenames use `use<Name>.ts`.
- Hook files contain no JSX.
- Hook entry functions must use normal function declarations.
- Prefer default exports for primary domain hooks.
- Hooks own React lifecycle, form coordination, domain actions and query/mutation integration.
- Hooks must directly invoke the applicable domain service.
- Hooks must not duplicate endpoint implementation or transport authentication logic.
- Do not introduce unnecessary intermediate hooks or coordination layers.

Organize domain hooks in the following order:

1. Imports.
2. Hook-specific types or interfaces.
3. Hook declaration.
4. Required store, transport and React hooks.
5. Derived values.
6. Named operation implementations.
7. Applicable TanStack Query queries/mutations and effects, in valid React hook order.
8. Explicit return object.

- Maintain unconditional and stable React hook invocation order.
- Define domain operations as named arrow functions.
- Define operation implementations before passing them to React Query.
- Destructure the query/mutation fields actually required.
- Return only the named actions and state required by consumers.
- Do not return the entire query or mutation object without a concrete need.
- Use TanStack Query for applicable canonical remote data and mutations.
- Do not force ephemeral state or live SSE readers into React Query.

#### Representative Hook Example

```ts
import { useQuery } from "@tanstack/react-query";

import useFetch from "@hooks/useFetch";

import fileService from "@services/file.service";

import useAuthStore from "@stores/auth.store";

export default function useFile(fileId: string) {
  const { request } = useFetch();

  const sessionGeneration = useAuthStore((state) => state.sessionGeneration);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const getFile = async (signal: AbortSignal) => {
    const result = await fileService.get(request, fileId, signal);

    return result;
  };

  const {
    data: file,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["files", sessionGeneration, fileId],
    queryFn: ({ signal }) => getFile(signal),
    enabled: isAuthenticated && Boolean(fileId),
    retry: false,
  });

  return {
    file,
    error,
    isPending,
    isFetching,
    refetch,
  };
}
```

- This example establishes hook organization, not a new public service signature or authentication-store schema.
- Use the actual approved request, query-key, session and validation contracts.
- Do not introduce redundant local variables or functions merely to match the example mechanically.
- The shared authenticated transport owns its approved retry policy; React Query must not multiply those retries.

### 5.6. Services & Non-React Operations

- Mirror the server's public API domains through functional services.
- Group related operations under `services/<domain>/`.
- Export the domain operations through `<domain>.service.ts`.
- Keep individual operations independently testable.
- Services must remain ordinary TypeScript functions.
- Services must not invoke React hooks.
- Services must not contain JSX, component state, navigation or presentation notifications.
- Do not introduce service classes, repository layers or dependency-injection frameworks without an approved requirement.
- Preserve the shared native Fetch transport and session coordination.
- Use the approved `useFetch` integration without creating a second authentication owner.

#### Service Aggregator Example

```ts
import get from "./file/get";
import list from "./file/list";
import upload from "./file/upload";
import update from "./file/update";
import remove from "./file/remove";
import ask from "./file/ask";

const fileService = {
  get,
  list,
  upload,
  update,
  remove,
  ask,
};

export default fileService;
```

#### Service Operation Example

```ts
const getFile = async (
  request: ApiRequest,
  fileId: string,
  signal?: AbortSignal,
) => {
  const response = await request(`/files/${fileId}`, {
    method: "GET",
    signal,
  });

  const result = await parseFileResponse(response);

  return result;
};

export default getFile;
```

- The examples are illustrative.
- Actual request signatures, error parsing and DTO validation must follow the implemented shared transport contract.
- Do not duplicate validation already performed by the responsible boundary.

### 5.7. Functions & Export Conventions

| Declaration             | Preferred Export / Syntax                       |
| ----------------------- | ----------------------------------------------- |
| React Component         | Default-exported function declaration           |
| React Provider          | Default-exported function declaration           |
| Domain Hook             | Default-exported function declaration           |
| Service Operation       | Named arrow function followed by default export |
| Service Aggregator      | Named object followed by default export         |
| Shared Utility          | Named arrow function/export                     |
| Store Action            | Named arrow function                            |
| Shared Type / Interface | Named export                                    |
| Error Class             | Default export where it owns the module         |

- React component, provider and hook entry functions must use normal function declarations.
- Functions nested inside hooks and other handwritten helpers must use arrow functions.
- Object action implementations should use arrow functions.
- Class constructors, getters/setters and interface method signatures retain their required syntax.
- Define arrow functions before any expression that reads them.
- Define named action implementations above hook return objects.
- Return named function references rather than complex inline implementations.
- Use explicit return types when they clarify exported contracts or library boundaries.
- Prefer inferred return types when the resulting contract is obvious.
- Do not rely on function hoisting for operation initialization.

### 5.8. Mechanical Formatting

Preserve Scope's existing Prettier configuration.

| Property               | Requirement   |
| ---------------------- | ------------- |
| Indentation            | Two spaces    |
| Tabs                   | Disabled      |
| Quotes                 | Double quotes |
| Semicolons             | Required      |
| Trailing Commas        | Enabled       |
| Line Endings           | LF            |
| Print Width            | 80 characters |
| Arrow Parameters       | Parenthesized |
| Object Bracket Spacing | Enabled       |
| Final Newline          | Required      |

- Use the existing npm formatting scripts.
- Do not introduce additional formatting or import-sorting plugins.
- Respect formatter-managed wrapping.
- Exclude generated files, dependencies and build artifacts.
- Format only the authorized change scope.
- Mechanical formatting does not replace manual readability requirements.

### 5.9. Imports & Module Resolution

#### Import Grouping

Place directives such as `"use client"` before imports.

Use the following broad import order:

1. Node.js built-ins and third-party dependencies, where applicable.
2. Hooks.
3. Components.
4. Providers.
5. Services.
6. Stores.
7. Configuration and constants.
8. Validators.
9. Types.
10. Utilities and errors.
11. Same-domain relative modules.
12. Stylesheet imports.

- Keep package imports together immediately below directives.
- Group internal imports by architectural responsibility.
- Internal group ordering may follow the module's primary responsibility.
- Separate distinct import groups using exactly one blank line.
- Do not place blank lines between imports belonging to the same group.
- Do not alphabetically sort unrelated architectural groups.
- Consolidate imports from the same module.
- Use `import type` or inline type imports where appropriate.
- Preserve side-effect ordering where execution order matters.

#### Import Example

```tsx
"use client";

import { useState } from "react";
import { FileText } from "lucide-react";

import useFile from "@hooks/files/useFile";
import useAsk from "@hooks/rag/useAsk";

import AskPanel from "@components/Ask/AskPanel";
import FileDetails from "@components/File/FileDetails";

import type { FileDto } from "@type/file";

import { formatFileSize } from "@utils/file";
```

#### Source-Root Aliases

| Alias           | Intended Target    |
| --------------- | ------------------ |
| `@components/*` | `src/components/*` |
| `@hooks/*`      | `src/hooks/*`      |
| `@services/*`   | `src/services/*`   |
| `@stores/*`     | `src/stores/*`     |
| `@providers/*`  | `src/providers/*`  |
| `@config/*`     | `src/config/*`     |
| `@constants/*`  | `src/constants/*`  |
| `@validators/*` | `src/validators/*` |
| `@type/*`       | `src/types/*`      |
| `@utils/*`      | `src/utils/*`      |
| `@errors/*`     | `src/errors/*`     |
| `@lib/*`        | `src/lib/*`        |
| `@/*`           | `src/*`            |

- Prefer dedicated aliases for cross-root imports.
- Preserve singular `@type/*` for consistency with the server.
- Preserve `@/*` as the framework/shadcn-compatible fallback.
- Introduce aliases only when their corresponding directories are required.
- Use short relative imports within the same domain.
- Prefer extensionless frontend imports.
- Avoid deep relative import chains.
- Configure aliases through TypeScript and supported test-runner mechanisms.
- Verify alias resolution in development, deterministic tests and production builds.
- Preserve Next.js-compatible bundler module resolution; do not copy server-specific NodeNext or alias-rewriting tooling.

### 5.10. Whitespace & Logical Separation

Blank lines communicate boundaries between distinct operations.

Use one blank line between:

- Imports and module-level declarations.
- Related constant groups and implementation declarations.
- Independent function declarations.
- React hook initialization and subsequent domain operations.
- Data retrieval and validation.
- Separate validation guards.
- Data transformation and state publication.
- Named actions and the final return object.
- Logical JSX sections where readability improves.

Do not insert unnecessary blank lines:

- Between closely related assignments.
- Between related imports.
- Between every individual hook invocation.
- Between individual object properties.
- Immediately inside opening or closing function braces.

Prefer one logical operation per statement.

Do not extract trivial expressions into unnecessary variables solely to increase whitespace.

### 5.11. Objects, Arrays & Method Chains

- Prefer multiline nonempty object literals with one meaningful property per line.
- Apply this convention to:
  - Service aggregators.
  - Query and mutation configuration.
  - Store state and action definitions.
  - State updates.
  - Request options.
  - Hook return objects.
  - Meaningful nested options.
- Keep related properties in a logical order.
- Allow Prettier to retain compact forms for small and obvious expressions.
- Format substantial nested structures vertically.
- Do not alter technically significant property or operation ordering for cosmetic reasons.

#### Preferred Return Organization

```ts
return {
  file,
  error,
  isPending,
  isFetching,
  refetch,
};
```

Avoid returning unrelated internal state or entire library objects when the consumer needs only specific fields.

### 5.12. Control Flow & Guard Clauses

- Always use braces for conditional branches, including branches containing only `return` or `throw`.
- Prefer explicit guards over deeply nested conditional logic.
- Do not use redundant `else` or `else if` after an unconditional return or throw.
- Components with multiple returning conditions must use sequential braced guards followed by the final render.
- Retain explicit `else` branches when they clarify continuing alternatives.
- Avoid nested ternaries where explicit conditions are clearer.
- Do not compress significant operations into difficult-to-read one-line expressions.
- Preserve meaningful execution order.
- Do not change concurrency, cancellation or state-publication behaviour for cosmetic reasons.

#### Representative Component Guard Example

```tsx
export default function AuthGate({ children }: AuthGateProps) {
  const { isRestoring, isAuthenticated, error } = useAuth();

  if (isRestoring) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (!isAuthenticated) {
    return <UnauthenticatedState />;
  }

  return children;
}
```

- Use the actual approved authentication states and navigation behaviour.
- The example establishes control-flow conventions only.

### 5.13. TypeScript & Runtime Validation

- Frontend application source uses TypeScript only: `.ts` and `.tsx`.
- Keep `strict` enabled.
- Keep `allowJs=false`.
- Do not weaken compiler settings to bypass errors.
- Prefer named interfaces for component props and structural domain contracts.
- Prefer type aliases for unions, intersections, callbacks and Zod-inferred values.
- Domain literal unions must have named type aliases beside their owning code.
- Do not repeat inline status/action unions across unrelated fields.
- Keep hook-specific types beside their owning hook by default.
- Extract shared types only when reuse or ownership warrants it.
- Export only types consumers genuinely require.
- Avoid duplicate handwritten DTOs when Zod owns the contract.
- Prefer `unknown` and validation/narrowing over `any`.
- Allow unavoidable external-library exceptions only when narrowly justified and documented.
- Treat HTTP responses, SSE event payloads and parsed JSON as `unknown` until runtime validation succeeds.
- Do not use assertions or non-null assertions to bypass missing validation.

Example:

```ts
export type FileStatus = "processing" | "ready" | "failed" | "deleting";
```

### 5.14. React & JSX Readability

- Keep route entries and components presentation-focused.
- Move meaningful lifecycle, form and request coordination into domain hooks.
- Prefer readable JSX over deeply nested expressions.
- Leave one blank line between distinct JSX sections where it improves readability.
- Destructure meaningful state and actions before rendering.
- Use descriptive event-handler names for significant operations.
- Avoid complex inline event handlers.
- Keep trivial inline callbacks where extraction would introduce unnecessary indirection.
- Do not scatter comments explaining individual JSX lines.
- Prefer semantic HTML, native labels and accessible shadcn primitives.
- Add accessibility attributes when required; do not duplicate native semantics.
- Use `"use client"` only where hooks, browser APIs or interactive behaviour require it.
- Do not mark the entire application as client-rendered solely for convenience.
- Preserve server/client component boundaries.
- Do not access browser-only APIs during server rendering.
- Do not introduce unnecessary memoization, providers or global stores.
- Prefer functional Tailwind/shadcn presentation before optional visual refinement.
- Do not introduce another styling system or component framework.

### 5.15. Comments & JSDoc

- Document significant exported functions, non-obvious lifecycle behaviour and security invariants.
- Prefer concise, meaningful JSDoc.
- Use `@param`, `@returns` and `@throws` where they clarify a nontrivial contract.
- Explain why a guard, cleanup operation or ordering requirement exists.
- Do not narrate obvious assignments, imports or individual JSX elements.
- Remove obsolete comments only within the affected scope.
- Preserve documented technical limitations and meaningful historical rationale.

Example:

```ts
/**
 * Retires requests associated with the current session.
 *
 * Prevents delayed responses from publishing data after
 * logout or an authenticated account change.
 */
const retireSession = () => {
  // Implementation.
};
```

### 5.16. Documentation & Ownership

- Follow the root PLAN/AMENDMENT, CONTEXT and MANUAL model.
- Use Title Case headings, concise points and meaningful tables.
- Use Catppuccin Mocha Mermaid conventions where diagrams improve clarity.
- Keep exact public API contracts in the PLAN and server instructions.
- Keep RAG and SSE protocol authority in the approved RAG skill.
- Record actual implementation and executed verification in CONTEXT.
- Record repeatable procedures and expected outcomes in MANUAL.
- Preserve failures, limitations and subsequent corrections.
- Do not duplicate root status history.
- Do not claim verification based solely on code inspection or formatting.
- Apply these conventions throughout the active implementation stage rather than scheduling a separate cosmetic pass.

---

## 6. HTTP, Authentication & Session Lifecycle

### API Consumption

| Method | Endpoint                 | Client Use                       |
| ------ | ------------------------ | -------------------------------- |
| POST   | `/api/auth/register`     | Register and receive session     |
| POST   | `/api/auth/login`        | Establish authenticated session  |
| GET    | `/api/auth`              | Current user                     |
| POST   | `/api/auth/refresh`      | Restore / rotate refresh session |
| POST   | `/api/auth/logout`       | Revoke session                   |
| GET    | `/api/files`             | Paginated workspace list         |
| POST   | `/api/files`             | Multipart upload                 |
| GET    | `/api/files/:fileId`     | Metadata                         |
| PATCH  | `/api/files/:fileId`     | Edit name / description          |
| DELETE | `/api/files/:fileId`     | Permanent deletion               |
| POST   | `/api/files/:fileId/ask` | Native POST-SSE                  |

- Server health endpoint exists; no mandatory UI polling or extra health workflow.
- Consume the approved PLAN's exact DTOs, limits and error codes.
- Use one shared native Fetch layer; do not use Axios or EventSource in parallel.
- Attach Bearer authentication only to the configured trusted API origin; avoid credentialed redirects to untrusted hosts.
- Include credentials for session-cookie endpoints; preserve explicit CORS configuration.
- Set JSON headers only where required; let the browser set multipart boundaries for FormData.
- Do not JSON-parse empty 204 or SSE responses. Original-file view/download endpoints do not exist.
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
- Consume only the public DTO; internal recovery fields, credential hashes and MongoDB model internals are not UI inputs.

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

| Status       | UI Behavior                                                           |
| ------------ | --------------------------------------------------------------------- |
| `processing` | Show processing; no Ask; block conflicting operations                 |
| `ready`      | Allow chat, metadata editing and deletion                             |
| `failed`     | Show ingestion failure and permitted cleanup; no Ask                  |
| `deleting`   | Show unavailable/retryable cleanup state; no Ask or conflicting edits |

- Render loading, empty, error and paginated list states distinctly.
- Display safe metadata including name, type, size and status.
- Use confirmation for permanent deletion; explain cleanup failures without claiming deletion succeeded.
- Show metadata and trusted citation excerpts only. Do not offer original view/download or reconstruction.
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
- Citation excerpts are retained indexed evidence, not an original viewer. Re-parsing/rechunking normally requires re-upload; future replacement supplies new bytes.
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
- Keep public environment examples safe; A04 Stage 03B reuses protected existing Scope project/volumes with ledgered synthetic fixtures.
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
  - PDF/TXT upload, processing/failure states, pagination, metadata edit and confirmed deletion.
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
- A04 Stage 02: separately approved functional MVP and native browser checks; optional 02B requires a decision; Stage 03 separately owns final containerization and packaged acceptance. Follow the [approved amendment](../prompts/PLAN_01/AMENDMENTS/04_FRONTEND_CONTAINERIZATION_AND_ACCEPTANCE.md).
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

### 13.1. Project Commands

Run applicable commands from `client/`.

| Purpose                        | Command / Tool              |
| ------------------------------ | --------------------------- |
| Dependency Installation        | `npm ci`                    |
| Development                    | `npm run dev`               |
| Formatting                     | `npm run format`            |
| Formatting Verification        | `npm run format:check`      |
| Type Checking                  | `npm run typecheck`         |
| Unit / Component Tests         | `npm test`, once configured |
| Production Build               | `npm run build`             |
| Production Runtime             | `npm start`                 |
| Browser Acceptance             | Playwright                  |
| Browser Diagnosis              | Chrome DevTools             |
| Version-Specific Documentation | Context7                    |

- Inspect the actual package scripts and current MANUAL before execution.
- Use existing project scripts instead of duplicating their behaviour through ad hoc commands.
- Do not claim planned or unavailable commands have passed.
- Preserve npm lockfiles and the approved Node.js runtime.
- Do not introduce another package-manager workflow.

### 13.2. MCP Usage Guidelines

Confirm available Codex CLI MCP tools in the active session before use.

| MCP               | Client Relevance                                                                        | Usage                                         |
| ----------------- | --------------------------------------------------------------------------------------- | --------------------------------------------- |
| `playwright`      | Browser navigation, authentication, forms, file workflows, citations and native SSE     | Preferred interactive browser acceptance tool |
| `chrome-devtools` | Console, network, cookies, CORS, hydration and SSE inspection                           | Focused runtime diagnosis                     |
| `context7`        | Version-specific Next.js, React, TanStack Query, Zustand, Zod and browser API contracts | Material API uncertainty                      |

- Prefer Playwright for deterministic browser journeys.
- Use Playwright MCP directly where it establishes the required browser evidence efficiently.
- Do not write disposable browser automation scripts merely to reproduce capabilities already available through MCP.
- Maintain focused, repeatable Playwright regression tests for important application workflows.
- Prefer Chrome DevTools for deeper diagnosis of a specific runtime issue.
- Do not repeat the same browser journey through both tools without a concrete reason.
- Consult Context7 when installed package types and existing documentation do not resolve a material uncertainty.
- Do not use external repositories solely to determine cosmetic coding conventions.
- If a preferred MCP is unavailable, use an equivalent approved local tool and record the substitution.

### 13.3. Amendment 04 Testing Boundaries

| Stage                           | Verification                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------ |
| Stage 01 — Frontend Foundation  | Vitest, React Testing Library, transport fixtures, typecheck, formatting and build   |
| Stage 02 — Functional MVP       | Component tests, Playwright browser journeys and approved native backend integration |
| Stage 02B — Optional Polish     | Focused visual, accessibility and interaction regression checks                      |
| Stage 03A — Packaging           | Implementation, deterministic local checks and static inspection; no Docker          |
| Stage 03B — Packaged Acceptance | Separately approved final containers, actual Docker and Playwright acceptance        |

- Stage 01 must not invoke real providers or start real datastore services.
- Stage 01 may use deterministic test components, synthetic responses and controlled test servers.
- Stage 02 browser acceptance requires applicable approval for native backend, datastore and provider operations.
- Stage 02B remains optional.
- Stage 03 uses the final Scope application containers and approved existing infrastructure.
- Do not create a redundant temporary application deployment solely for acceptance.
- Preserve isolated, ledgered test data and unrelated user state.
- Docker builds, service startup, datastore writes and paid provider calls remain subject to the applicable stage approval.

### 13.4. Browser Acceptance Requirements

Use actual browser interaction for the relevant application journeys:

- Registration, login, session restoration and logout.
- Protected navigation and direct route loading.
- File listing, upload, inspection, metadata editing and deletion.
- Lifecycle-state presentation and readiness gating.
- Native POST-SSE answer streaming.
- Trusted citation rendering and abstention.
- Stream cancellation, explicit retry and incomplete-stream handling.
- Session expiry, account switching and stale-response isolation.
- Reload, Back/Forward and direct file links without automatic Ask replay.
- Responsive layouts, keyboard interactions and accessible form feedback.
- Safe handling of console, network, hydration and API failures.

- Prefer semantic locators based on roles, labels and visible names.
- Use stable test identifiers only where semantic locators are insufficient.
- Prefer observable readiness and state-based assertions over arbitrary sleeps.
- Use bounded timeouts appropriate to the verified backend operation.
- Do not weaken production behaviour to make browser tests pass.
- Do not treat mocked browser responses as real integrated acceptance.
- Distinguish native-development, production-build and packaged-container evidence.

### 13.5. Evidence & Resource Safety

- Use only approved synthetic accounts and synthetic/public documents.
- Never copy credentials, JWTs, cookies, uploaded private content or sensitive source excerpts into screenshots, traces, logs or CONTEXT.
- Preserve existing browser profiles and unrelated sessions.
- Use isolated browser contexts where available.
- Clean up only ledgered acceptance fixtures.
- Do not delete unrelated databases, collections, volumes or browser state.
- Record the actual tool, target, executed scenario and observed result.
- A successful MCP observation verifies only the behaviour actually exercised.
- Record failures and unexecuted cases explicitly.
- MCP tools cannot authorize architectural changes, provider calls, Docker operations or Git mutations beyond the approved task.
- Preserve all applicable review and STOP boundaries.

---

## 14. Explain-Back Requirement

- Summarize:
  - Affected route, component, hook, service and validator boundaries.
  - State ownership and HTTP/auth/stream lifecycle changes.
  - Validation, error handling, accessibility and session isolation behavior.
  - Exact checks executed and their results; local vs packaged browser boundary.
  - Remaining risks, unverified scope and evidence/documentation updates.
- Do not claim backend, provider or production verification unless actually exercised.

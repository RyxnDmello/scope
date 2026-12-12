# Scope

Private document intelligence built with Next.js and Express: authenticated PDF/TXT ingestion, scoped retrieval and grounded answers with trusted citations.

## Current Status

| Boundary                                             | Status                                                    |
| ---------------------------------------------------- | --------------------------------------------------------- |
| A01–A03 native server acceptance                     | IMPLEMENTED & VERIFIED within the recorded approved scope |
| A04 Stage 01 client foundation                       | IMPLEMENTED & VERIFIED for deterministic checks           |
| Product UI and native browser acceptance             | Pending Stage 02; execution currently on hold             |
| Final application containers and packaged acceptance | Pending Stage 03                                          |
| Amendment 04 / PLAN 01 overall                       | NOT YET BUILT                                             |

- The current client is a neutral scaffold with tested services, hooks, authentication/session coordination, runtime validation and POST-SSE consumption.
- Registration/login pages, file workspace and chat presentation are not implemented.
- [PLAN 01](prompts/PLAN_01/PLAN_01.md), [execution evidence](prompts/PLAN_01/CONTEXT.md#2026-12-12--amendment-04-stage-01-foundation-and-documentation-closure) and [reproduction manual](prompts/PLAN_01/MANUAL.md#amendment-04-stage-01--current-foundation-reproduction) define the current acceptance boundary.

## Architecture And Decisions

| Layer                      | Responsibility                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------- |
| Next.js App Router / React | Presentation; domain hooks coordinate independently testable services through native useFetch |
| Zustand / TanStack Query   | One memory-only auth/session authority; session-scoped remote file cache                      |
| React Hook Form / Zod      | Forms and runtime validation of public API/stream contracts                                   |
| Express / MongoDB          | API, persisted sessions, authorization, canonical lifecycle and active revisions              |
| Qdrant                     | Derived chunks, 768-dimensional embeddings and authorized dense/BM25 fusion                   |
| Gemini                     | Server-side embeddings and grounded generation; never called directly by client               |

- Native Fetch handles REST, multipart and authenticated POST-SSE; no duplicate Next.js business API.
- Refresh is single flight; cookie-changing operations are serialized. Safe GET has one eligible retry; mutations and Ask require explicit retry.
- Answers stay provisional until valid stream completion and trusted citations. Session/navigation retirement cancels owned work and suppresses stale publication.
- Planned routes: `/` workspace, `/login`, `/register`, `/files/[fileId]`. No standalone `/files` listing.

## Local Setup And Deterministic Checks

- Node 24 LTS is the baseline. Recorded local checks used the user-approved Node 26.9.0 / npm 12.2.3 exception; Node 24/Linux packaged compatibility remains pending.
- Use npm and separate application lockfiles. Existing private environment files must be preserved.
- Client public configuration is only `NEXT_PUBLIC_API_URL`, with example `http://localhost:8080/api`; credentials and provider/datastore settings remain server-only.
- Install client dependencies without lifecycle scripts:

```powershell
npm ci --prefix client --ignore-scripts --cache .stage01/npm-cache
```

- Run client typecheck, tests, production build and formatting using the process-local configuration procedure in the [manual](prompts/PLAN_01/MANUAL.md#amendment-04-stage-01--current-foundation-reproduction).
- Existing backend scripts: `typecheck`, `test`, `build`, `test:import`, `test:import:source`, `format:check`, run with `npm --prefix server`. Backend installation/native tokenizer prerequisites and Windows import troubleshooting are documented in the manual.
- Root `npm run check` aggregates the configured deterministic checks; source import smoke is an additional command.
- Recorded results: 167 client tests and 386 server tests passed, along with type/build/import/format/lockfile checks. See CONTEXT for failed initial runs and successful corrections.

## Runtime And Delivery Boundary

- Planned native development uses Next.js on port 3000 and Express on port 8080; existing `compose.yml` supplies Scope MongoDB Atlas Local and Qdrant.
- Local application scripts exist (`npm run dev:client`, `npm run dev:server`); Stage 01 did not execute live browser integration. The latest user instruction holds Stage 02 and all live effects.
- Real datastore setup, Docker startup and paid provider operations require the relevant explicit authorization. Follow the manual's exact target, budget, fixture and cleanup gates.
- Application Dockerfiles, `compose.prod.yml` and a verified full-product startup command will be delivered in Stage 03. Infrastructure Compose alone does not start a complete product.
- No PLAN 02 implementation or Git mutation is included in this checkpoint.

## Limitations And Trade-Offs

- PDF/TXT only, 20 MiB limit, no OCR, original-file viewing/download or original-byte persistence. Extracted text is stored in Qdrant.
- Accepted PDF extraction/table/header limitations remain; finite retrieval/context and corpus-specific evaluation do not establish universal answer accuracy.
- Provider processing is external and may incur charges; no local-only or zero-retention claim. Privacy/billing configuration must be appropriate before private documents are processed.
- Cancellation retires local publication but cannot guarantee reversal of server work or remote billing.
- Tokens/private caches/exchanges are memory-only; no durable conversation history or model memory.
- Projects, replacement, sharing, additional formats and submission/demo work are deferred.
- Browser cookie/CORS behavior, accessibility/responsiveness, Node 24/Linux runtime and final packaged acceptance remain unverified.

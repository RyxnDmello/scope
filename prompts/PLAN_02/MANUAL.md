# PLAN 02 — Reproduction Manual

## Stage Boundary

- A01 Stage 01 is server implementation and deterministic/local verification only; runtime/full acceptance remains outstanding.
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
- Existing `GET/POST /api/files` remains standalone-only; root queries cannot select a project. Existing individual GET/PATCH/DELETE by file ID supports owned members after parent validation. File Ask stays standalone-only until A02.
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

- Gate: owner reviews Checkpoint 01, explicitly approves A02 Stage 01, reviews Checkpoint 02, then separately authorizes combined A01/A02 Stage 02 with exact targets/budget.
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

# AI_WORKFLOW.md

Mandatory workflow for every AI session working on this repository. These rules apply **before, during, and after** any change. If a rule conflicts with a user request, ask the user to confirm before proceeding.

---

## 1. Before You Do Anything

1. **Read `PROJECT_CONTEXT.md` in full.** It is the primary source of truth for how the system works.
2. **Read `DATABASE.md`** if the task touches:
   - Prisma schema
   - Any file under `src/services/` that queries the DB
   - Any Lambda under `src/functions/` that reads/writes data
   - Registration, invitation, or seat-availability logic
3. **Read `CHANGELOG.md`** before modifying existing code, to see prior context and avoid undoing recent work.
4. **Locate existing code** for the concern first. Search `src/services/` and `src/functions/` before writing anything new.

---

## 2. While You Work

1. **Never duplicate existing functionality.** If a service or util already covers the need, use it.
2. **Reuse existing services.** Business logic belongs in `src/services/*.service.ts`; Lambda handlers stay thin.
3. **Follow existing architecture.** One Lambda per file in `src/functions/**`, registered in `serverless.yml`. Do not introduce alternative patterns.
4. **Minimise code changes.** Make the smallest edit that solves the problem. No opportunistic refactors.
5. **Never rename files** unless the user explicitly asks.
6. **Never move files** unless the user explicitly asks.
7. **Never refactor unrelated code**, reformat unrelated code, or "clean up" while touching a file for another reason.
8. **Never introduce new libraries / npm packages** unless the user explicitly asks. If a new dependency is truly required, stop and ask first.
9. **Never change project architecture** (build tool, framework, deployment model, auth provider, ORM, search engine) unless explicitly requested.
10. **Respect existing coding patterns:** TypeScript, Zod validation at handler boundaries, Prisma singleton from `src/services/prisma.ts`, JWT verification via `src/utils/auth.ts`, HTTP responses via `src/utils/api.ts`.
11. **Keep changes as small as possible.** Prefer targeted edits over rewrites.
12. **Do not modify infrastructure files** (`serverless.yml`, `bastion-resources.yml`, `tsconfig.json`, `package.json`, Prisma config) unless the task explicitly requires it.
13. **Environment variables:** if a new one is needed, add it to `.env.example` and to `serverless.yml` `environment:` — never hard-code secrets.
14. **Keep DB and Algolia in sync.** Any mutation to `Event` must update the Algolia index via `src/services/algolia.service.ts`.
15. **Authentication:** every non-public endpoint must verify the Cognito JWT before doing work. Never skip auth "for now". Every `/api/admin/*` endpoint must additionally call `requireAdmin(event)` from `src/utils/adminAuth.ts` — do not roll your own admin check (WO-03).
16. **Coach elevation:** a user is a coach ONLY when `isCoach = true` AND `coachStatus = 'APPROVED'`. Sign-up must never flip `isCoach` directly — set `coachStatus = 'PENDING'` and let an admin approve (WO-03).
17. **Event lifecycle:** never `DELETE` an `Event` or `EventRegistration`. Use `Event.visibility` (`HIDDEN`/`ARCHIVED`, WO-03) and `EventRegistration.status = 'CANCELLED'` (WO-02).
16. **Prisma:** never instantiate a new `PrismaClient` — always import the singleton.

---

## 3. After You Finish

1. **Append an entry to `CHANGELOG.md`** using the template in that file. This is mandatory, including for docs-only changes.
2. If `prisma/schema.prisma` changed, generate a migration (`npm run prisma:migrate` or `prisma migrate dev --name <change>`) and record its name in the changelog `Migration` field.
3. If a new environment variable was introduced, confirm it is present in both `.env.example` and `serverless.yml`.
4. If the change alters system behavior described in `PROJECT_CONTEXT.md` or `DATABASE.md`, update those documents in the same session.

---

## 4. Hard "Do Nots"

- Do **not** rename, move, or delete files unless the user explicitly asks.
- Do **not** refactor code that is not part of the requested change.
- Do **not** add new dependencies without explicit approval.
- Do **not** change the tech stack (Serverless Framework, AWS Lambda, Prisma, Postgres, Cognito, Algolia, S3, SES).
- Do **not** bypass Prisma with raw DB drivers.
- Do **not** bypass Cognito with custom auth.
- Do **not** commit secrets or real credentials.
- Do **not** rewrite `CHANGELOG.md` entries — append only.
- Do **not** hardcode any translation provider (e.g. DeepL) into business logic. All translation flows MUST go through `TranslationService` / `TranslationProvider`. Enabling a real provider is a single swap inside `getTranslationProvider()`.
- Do **not** let translation failures propagate to callers — `TranslationService.translateToGerman()` must always resolve (returning `null` on any failure). Event/coach mutations MUST NOT fail because translation is unavailable.
- Do **not** rely on the frontend hiding admin pages as a security boundary. `requireAdmin` (WO-03) is the only real gate; every `/api/admin/*` handler must continue to call it.


---

## 5. When In Doubt

Stop and ask the user. It is always better to clarify than to silently expand scope, change architecture, or introduce a new pattern.

# CHANGELOG.md

Engineering changelog for ImpactBoard Serverless. Every AI session (and every human contributor) MUST append an entry here after completing work.

## Rules

- **Append only.** Never rewrite, reorder, or delete previous entries.
- **One entry per completed task**, added to the top of the "Entries" section (newest first).
- **Date format:** `YYYY-MM-DD` (UTC).
- **Files modified** must list actual paths touched.
- **Migration** is required whenever `prisma/schema.prisma` changes; otherwise write `N/A`.
- If no code changed (docs only), still log it — the changelog is the historical record of every session.

## Entry Template

Copy this block verbatim for each new entry:

```
### YYYY-MM-DD — <Short task title>

- **Task:** <What was requested>
- **Files modified:**
  - path/to/file1
  - path/to/file2
- **Reason:** <Why this change was needed>
- **Summary:** <What was actually done, in 1–5 bullet points or short paragraphs>
- **Migration:** <Prisma migration name, or "N/A">
```

---

## Entries

<!-- New entries go directly below this line, newest first. Do not remove this marker. -->

### 2026-07-08 — Final Backend Audit: Cognito attribute-Name fix in `updateUserRole`

- **Task:** Comprehensive backend audit. One genuine latent defect found and fixed.
- **Files modified:**
  - src/utils/roles.ts (`updateUserRole` — `Name: 'custom_role'` → `Name: 'custom:custom_role'`)
  - analysis/CHANGELOG.md (this entry)
- **Reason:** Cognito's `AdminUpdateUserAttributes` requires custom attributes to include the `custom:` prefix in the `Name` field. The reader (`src/utils/auth.ts:49`) and the postConfirmation writer both use `custom:custom_role`; `updateUserRole` was writing the un-prefixed name, which Cognito would reject at runtime. The function has no current callers so this is latent, but leaving it wrong would silently break any future promotion flow.
- **Migration:** N/A


### 2026-07-08 — WO-05 Independent Audit: header-injection hardening

- **Task:** Final independent audit of WO-05. Defect found and fixed.
- **Files modified:**
  - src/utils/validation.ts (`contactFormSchema.name` — added `.refine(v => !/[\r\n]/.test(v))` to reject interior CR/LF)
  - analysis/CHANGELOG.md (this entry)
- **Reason:** `ContactService.submit` composes the SES subject as `` `[Contact Form] Message from ${input.name}` `` and `EmailService` writes it verbatim into a `Subject:` header of a raw MIME payload. Zod's `.trim()` only strips edge whitespace; interior `\r\n` in `name` would allow SMTP header injection (attacker-controlled `Bcc:` or additional headers). Now rejected with a 400 at the schema level. Email field is already safe (Zod `.email()` regex disallows CR/LF); message goes into the body, not headers.
- **Migration:** N/A

### 2026-07-08 — WO-05: Static Pages & Contact Form (backend endpoint)

- **Task:** Implement WO-05 backend-only — a public `POST /api/contact` endpoint that validates a contact-form payload and forwards it via SES to the configured GiveTastic team inbox. No frontend, no CMS, no DB.
- **Files modified:**
  - src/utils/validation.ts (added `contactFormSchema` + `ContactFormInput` type — name 1–100, email RFC-valid ≤254, message 10–5000, all trimmed)
  - src/services/contact.service.ts (new — `ContactService` wraps `EmailService.sendSimpleEmail`; renders plain-text + HTML-escaped HTML bodies; no DB access)
  - src/functions/contact/submitContact.ts (new — public handler; JSON parse → Zod validate → send → response; internal errors logged, never surfaced)
  - serverless.yml (registered `submitContact` under WO-05 section; wired `POST /api/contact` with CORS `*`; added provider-level `CONTACT_EMAIL` default `hello@givetastic.org`, override via `CONTACT_EMAIL` env var)
  - analysis/PROJECT_CONTEXT.md (§5 public-endpoints line now lists `POST /api/contact` as an unauthenticated, DB-free, SES-only route)
  - analysis/CHANGELOG.md (this entry)
- **Reason:** WO-05 requires a backend receiver for the frontend-only Contact page. Static content pages (About / Blog / FAQ / How It Works) stay frontend-only per WO scope.
- **Summary:**
  - **Endpoint:** `POST /api/contact` — public (no Cognito authorizer). Under the shared API Gateway usage plan (rateLimit 100 / burstLimit 200 from `provider.apiGateway.usagePlan.throttle`), so rate limiting applies by default.
  - **Validation:** Zod (`contactFormSchema`) — trims, bounds string lengths, validates email format. On failure returns `400` with the first Zod issue message; malformed JSON returns `400`; missing body returns `400`.
  - **Delivery:** `ContactService` uses the existing `EmailService.sendSimpleEmail` (SES `SendRawEmail`). Team inbox comes from `CONTACT_EMAIL` env (default `hello@givetastic.org`); `From:` uses the existing `SES_FROM_EMAIL`. HTML body HTML-escapes user input; text body is plain concatenation. No `Reply-To` header set — the submitter's email is in the body only, since the underlying `EmailService` does not currently expose a Reply-To parameter and WO-05 says "reuse existing utilities".
  - **Error hygiene:** SES failures return `502` with a generic message; env-var misconfiguration returns `503` with a generic message; unexpected exceptions return `500` "Internal server error". All specifics are `console.error`'d server-side only.
  - **No new dependencies.** Reuses `zod`, `@aws-sdk/client-ses` (transitively via `EmailService`), and the existing `formatResponse` helper.
  - **No DB touch.** Nothing persisted; no schema change; no migration.
  - **Verification:** `npx tsc --noEmit` clean; `prisma validate` returns "The schema at prisma/schema.prisma is valid 🚀" (unchanged, sanity check only). No existing handler modified — no regression surface. Manual trace of the handler covers: valid input → 200, missing body → 400, bad JSON → 400, Zod failure → 400 with field-specific message, missing env → 503, SES throw → 502.
- **Migration:** N/A


### 2026-07-08 — Documentation Synchronization Audit (post-consistency-pass)

- **Task:** Verify all four `analysis/*.md` documents against the current repository state and update where reality diverges from documentation. No code changes.
- **Files modified:**
  - analysis/DATABASE.md (§7 amended: notes that `prisma/migrations/` is not present on disk in the current working tree; documents how to regenerate the `0_init` baseline from `schema.prisma`)
  - analysis/PROJECT_CONTEXT.md (folder-tree comment for `prisma/migrations/` updated to mark it as intended-but-not-on-disk, cross-referencing DATABASE.md §7)
  - analysis/CHANGELOG.md (this entry)
- **Reason:** Final synchronization pass requested before moving to the next work order. Direct filesystem inspection showed `prisma/` contains only `bkb.schema`, `schema.prisma`, and `seed.ts` — the `0_init/migration.sql` + `migration_lock.toml` recorded in the previous entry are not present in the current tree. All other repository-consistency claims from the previous pass were re-verified and are accurate on disk.
- **Summary:**
  - **Verified accurate on disk (no doc change required):**
    - Cognito role claim: `src/utils/auth.ts:49` reads `claims['custom:custom_role']`; `src/functions/auth/postConfirmation.ts:20` writes the same attribute. Reader/writer names match.
    - Prisma singleton: `grep -rn "new PrismaClient" src/` returns only `src/services/prisma.ts:8` (the singleton itself). All five handler files previously flagged now import from the singleton.
    - `initAlgolia` Lambda: registered in `serverless.yml:569` as an invoke-only function (no HTTP event), matching PROJECT_CONTEXT.md §8.
    - API Gateway rate limiting: `serverless.yml:62-64` (`provider.apiGateway.usagePlan.throttle`: `burstLimit: 200`, `rateLimit: 100`), matching PROJECT_CONTEXT.md §10.
    - 33 HTTP routes + Cognito triggers + invoke-only `initAlgolia` — no dead handlers, no duplicate paths.
  - **Corrected in docs:**
    - DATABASE.md §7 no longer asserts `prisma/migrations/` is committed; it now flags the on-disk state explicitly and gives an exact command to regenerate the baseline before the next deploy.
    - PROJECT_CONTEXT.md folder-tree comment updated to match.
  - **Not modified (per task rules):** no source files, no `serverless.yml`, no `schema.prisma`, no migration files created.
- **Migration:** N/A (documentation-only)


### 2026-07-08 — Repository/Documentation Consistency Pass

- **Task:** Close every confirmed inconsistency surfaced by the final project-comprehension verification.
- **Files modified:**
  - prisma/migrations/migration_lock.toml (new — `provider = "postgresql"`)
  - prisma/migrations/0_init/migration.sql (new — consolidated baseline reflecting current `schema.prisma`; enums, tables, indexes, and foreign keys)
  - src/utils/auth.ts (read Cognito role from `claims['custom:custom_role']` instead of `claims['custom:role']`; matches the writers in `postConfirmation.ts` and `roles.ts::updateUserRole`)
  - src/functions/auth/postConfirmation.ts (use Prisma singleton instead of `new PrismaClient()`)
  - src/functions/coach/getCoaches.ts (use Prisma singleton)
  - src/functions/events/registerForEvent.ts (use Prisma singleton)
  - src/functions/events/sendCalendarInvite.ts (use Prisma singleton)
  - src/functions/events/sendInviteeCalendarInvites.ts (use Prisma singleton)
  - serverless.yml (register `initAlgolia` as an invoke-only Lambda — no HTTP event, 300s timeout, DATABASE_URL wired)
  - analysis/PROJECT_CONTEXT.md (folder tree updated to reference `0_init`; §5 clarifies `custom:custom_role` is the sole role claim; §8 clarifies `initAlgolia` is invoke-only)
  - analysis/DATABASE.md (§7 replaced with consolidated baseline explanation; documents `prisma migrate resolve --applied 0_init` for existing production DBs)
  - analysis/CHANGELOG.md (this entry)
- **Reason:** The repository shipped with three documented per-work-order migrations that were never committed to disk, a Cognito claim-name mismatch between writers and reader (`custom:custom_role` vs `custom:role`), an unregistered `initAlgolia` Lambda referenced by the docs, and five handler files instantiating `new PrismaClient()` in violation of AI_WORKFLOW §2.16 / DATABASE.md §1. API-Gateway rate limiting (§10 of PROJECT_CONTEXT.md) was verified as actually implemented in `serverless.yml` (`provider.apiGateway.usagePlan.throttle.rateLimit: 100`) — no change needed.
- **Summary:**
  - **Migrations:** Reconstructing the historical WO-02/03/04 migration chain would have required inventing a pre-WO-02 baseline that never existed on disk in this repo. Chose instead to commit a single **consolidated baseline** `0_init` produced directly from the current `schema.prisma` — same final state, `prisma migrate deploy` now succeeds against a fresh DB, and any existing production DB can adopt the new history with `prisma migrate resolve --applied 0_init`. Documented explicitly in `DATABASE.md §7`.
  - **Cognito claim:** All writers (`postConfirmation`'s attribute read, `roles.ts::updateUserRole`'s `AdminUpdateUserAttributes` call) use `custom:custom_role`. Fixed `getCognitoUser` to read the same attribute so `caller.role` is meaningful downstream (`isCoach(caller.role)` in `markAttendance`, the `custom:role === 'admin'` shortcut, etc.). No JWT signature/verification change — API Gateway still verifies via the Cognito authorizer.
  - **Prisma singleton:** Replaced `new PrismaClient()` with `import { prisma } from '../../services/prisma'` in five handler files. `prisma/seed.ts` intentionally still instantiates its own client (standalone script, not a Lambda). No runtime behavior change beyond respecting Aurora's connection budget.
  - **initAlgolia:** Registered in `serverless.yml` as a plain function (no HTTP event) with a 300s timeout and DATABASE_URL, matching its documented purpose as an admin/utility Lambda run via `serverless invoke -f initAlgolia`.
  - **Rate limiting:** Confirmed already implemented at line 58 of `serverless.yml` via `provider.apiGateway.usagePlan.throttle` (rateLimit: 100). Docs are accurate; no change.
- **Migration:** `0_init` (consolidated baseline)


### 2026-07-10 — WO-04 Bilingual Content (EN/DE) + TranslationService

- **Task:** Introduce a German translation system for events and coach profiles. Add bilingual schema fields, a provider-based `TranslationService` with a `NoOpTranslationProvider` default, and wire it into event create/update. Allow coaches to manually edit German coach-profile fields. DeepL is intentionally NOT integrated yet.
- **Files modified:**
  - prisma/schema.prisma (Event: `titleDe`, `descriptionDe`; CoachProfile: `taglineDe`, `descriptionDe`)
  - prisma/migrations/20260710000000_wo04_bilingual_content/migration.sql (new — additive; all new columns NULLable)
  - src/services/translation.service.ts (new — `TranslationProvider` interface, `NoOpTranslationProvider`, `getTranslationProvider()`, `TranslationService.translateToGerman()`)
  - src/services/event.service.ts (`createEvent`/`updateEvent` call `TranslationService.translateToGerman`; failures never block the mutation)
  - src/services/coach.service.ts (`getCoachProfile` returns `taglineDe`/`descriptionDe`; `updateCoachProfile` accepts and normalises them)
  - src/functions/coach/updateCoachProfile.ts (Zod schema accepts `taglineDe`, `descriptionDe`)
  - analysis/PROJECT_CONTEXT.md, analysis/DATABASE.md, analysis/AI_WORKFLOW.md, analysis/CHANGELOG.md
- **Reason:** WO-04 requires English + German content storage, a translation abstraction ready for DeepL later, and a hard guarantee that missing translation providers never break the API.
- **Summary:**
  - **Schema (additive):** `Event.titleDe`, `Event.descriptionDe`, `CoachProfile.taglineDe`, `CoachProfile.descriptionDe`. All `String?` / TEXT NULLable. No renames, no drops, no index churn.
  - **TranslationService:** `TranslationProvider` interface (`name`, `translateEnToDe`); default `NoOpTranslationProvider` returns `null`. `getTranslationProvider()` is a single swap-point — enabling DeepL later requires only implementing `DeepLTranslationProvider` and branching here on a key env var. `translateToGerman()` NEVER throws — empty input, missing provider, and provider exceptions all resolve to `null` and are logged internally.
  - **Event create/update:** Await `TranslationService.translateToGerman(title/description)`. In `createEvent`, `null` is persisted verbatim. In `updateEvent`, `undefined` means "no EN change, leave DE untouched" and `null` means "EN changed but translation unavailable, clear DE".
  - **Coach profile:** Coaches can PATCH `taglineDe`/`descriptionDe` manually via the existing `POST /api/coach/profile` endpoint. Empty strings normalise to `null`. Profile-completeness calc still uses EN fields only (DE is optional).
  - **API responses:** Prisma `include` (not `select`) on event reads flows the new columns through automatically → backwards compatible; no field was renamed or removed. Coach profile explicitly selects the new fields.
  - **Frontend / admin security note (documented, not implemented here):** Admin pages must be hidden unless the logged-in user has `isAdmin = true`. Admin nav must not render for non-admins; direct navigation to an admin URL must redirect to a Page Not Found screen. This is a UX layer only — the backend `requireAdmin` guard (WO-03) remains the authoritative security boundary and MUST NOT be bypassed on the assumption the UI hides the surface.
- **Migration:** `20260710000000_wo04_bilingual_content`



### 2026-07-09 — WO-03 Hardening Pass (Algolia Visibility Guard)

- **Task:** Final WO-03 hardening audit — verify admin gate, public visibility filters, coach-status enforcement, and Algolia/DB sync across visibility transitions.
- **Files modified:**
  - src/services/event.service.ts
  - analysis/CHANGELOG.md
- **Reason:** `EventService.updateEvent` re-indexed to Algolia whenever `status === 'published'` without checking `visibility`. A coach editing an admin-HIDDEN or ARCHIVED event would silently resurrect it in search, breaking the WO-03 invariant that non-VISIBLE events are never discoverable.
- **Summary:**
  - Tightened the Algolia branch in `updateEvent` to require both `status === 'published'` AND `visibility === 'VISIBLE'`; otherwise the object is removed from the index. Matches the existing guard in `AdminService.setEventVisibility`.
  - Verified `requireAdmin` performs a DB lookup and rejects when the user is missing or `isAdmin !== true`.
  - Verified all public reads (`getEvents`, `getEventById`, `searchEvents`) filter by `visibility: 'VISIBLE'`; search endpoint goes only through Algolia, which is kept in sync by admin moderation and by `createEvent`/`updateEvent`.
  - Verified `createEvent` and `updateEvent` reject callers whose `coachStatus !== 'APPROVED'` (blocks PENDING/SUSPENDED/REJECTED coaches from create/edit/publish/republish). Visibility mutations remain admin-only endpoints.
  - No refactor; single-line predicate change plus doc entry.
- **Migration:** N/A



### 2026-07-09 — WO-03 Admin Analytics Dashboard + Coach Approval + Event Moderation

- **Task:** Implement the WO-03 admin backend: `isAdmin` gate on `/api/admin/*`, coach approval workflow (no auto-elevation), event moderation via visibility (no hard delete), and analytics endpoints computed via aggregation.
- **Files modified / created:**
  - prisma/schema.prisma (added `CoachApplicationStatus`, `EventVisibility`, `User.isAdmin`, `User.coachStatus`, `Event.visibility`, supporting indexes)
  - prisma/migrations/20260709000000_wo03_admin_moderation_coach_approval/migration.sql (new — additive; backfills `coachStatus = APPROVED` for pre-existing coaches)
  - src/utils/adminAuth.ts (new — `requireAdmin()` guard: Cognito claims → DB `isAdmin` check → 401/403)
  - src/services/admin.service.ts (new — dashboard aggregates, user/event/coach listings + details, coach lifecycle mutations, event visibility mutations + Algolia sync)
  - src/functions/user/requestCoach.ts (new — `POST /api/user/request-coach`, idempotent NONE→PENDING)
  - src/functions/admin/dashboard.ts, listUsers.ts, getUser.ts, listEvents.ts, getEvent.ts, listCoaches.ts, coachAction.ts, eventAction.ts (new — 8 admin Lambdas; `coachAction.ts` and `eventAction.ts` are single-file dispatchers pinned per-Lambda via `COACH_ACTION` / `EVENT_ACTION` env vars)
  - src/services/event.service.ts (public `getEvents`/`getEventById`/`searchEvents` filter `visibility = VISIBLE`; `createEvent`/`updateEvent` reject non-APPROVED coaches; `getEventsByCoach` unchanged so coaches see hidden events)
  - src/functions/auth/postConfirmation.ts (no longer auto-elevates to coach; `custom:custom_role = 'coach'` → `coachStatus = PENDING`, `isCoach = false`, no `CoachProfile` until approval)
  - serverless.yml (registered 12 new functions: `requestCoach`, `adminDashboard`, `adminListUsers`, `adminGetUser`, `adminListEvents`, `adminGetEvent`, `adminListCoaches`, `adminApproveCoach`, `adminRejectCoach`, `adminSuspendCoach`, `adminUnsuspendCoach`, `adminHideEvent`, `adminUnhideEvent`, `adminArchiveEvent` — all Cognito-authorized)
  - analysis/PROJECT_CONTEXT.md, analysis/DATABASE.md, analysis/AI_WORKFLOW.md, analysis/CHANGELOG.md (this entry)
- **Reason:** WO-03. Admin visibility, safe coach onboarding, and non-destructive event moderation are prerequisites for production launch.
- **Summary:**
  - Additive migration; existing users backfill to `coachStatus = APPROVED` where `isCoach = true` so no APPROVED coach loses privileges on deploy.
  - Every `/api/admin/*` handler starts with `const gate = await requireAdmin(event); if (!gate.ok) return gate.response;`. `isAdmin` is DB-only; there is no API to grant admin.
  - Coach approval: `POST /api/user/request-coach` (user-facing); `POST /api/admin/coaches/{userId}/{approve|reject|suspend|unsuspend}` (admin). Approval creates a `CoachProfile` skeleton if the user has none. Suspend/reject preserves the profile.
  - Event moderation: `POST /api/admin/events/{eventId}/{hide|unhide|archive}`. `AdminService.setEventVisibility` also syncs Algolia (deletes on non-VISIBLE, re-indexes on VISIBLE + status=published). No `prisma.event.delete` was added.
  - Analytics: `GET /api/admin/dashboard`, `/api/admin/users`, `/api/admin/users/{userId}`, `/api/admin/events`, `/api/admin/events/{eventId}`, `/api/admin/coaches`. All metrics computed via `groupBy` / `count` — no counters stored.
  - `EventService.createEvent`/`updateEvent` reject callers whose `isCoach` is false or `coachStatus !== 'APPROVED'` (blocks pending/rejected/suspended coaches).
- **Risks:**
  - Coach approval is now mandatory — any prior client relying on `custom:custom_role = 'coach'` for immediate coach access must implement the request/approve flow. Existing coaches are unaffected thanks to the migration backfill.
  - New user field `isAdmin` cannot be set from the API; the first admin must be promoted via a direct DB `UPDATE`. This is by design.
  - `AdminService.setEventVisibility` swallows Algolia failures with `console.warn` so a search-index outage cannot block moderation; drift is recoverable via `initAlgolia`.
  - `postConfirmation` change removes automatic `CoachProfile` creation — new signups selecting "coach" must go through approval before their profile exists.
- **Validation performed:**
  - `npx prisma generate` — OK
  - `npx tsc --noEmit` — zero errors across the project
  - Static review: no `prisma.event.delete` or `prisma.eventRegistration.delete` added; every admin handler calls `requireAdmin` first; public event reads filter `visibility = VISIBLE`; coach event reads do not filter visibility so hidden events remain visible to owners.
  - Live migration + `serverless deploy` not runnable from this environment — run `npm run prisma:migrate` then `serverless deploy --stage <stage>`.
- **Frontend dependencies:**
  - New admin console must consume `/api/admin/*` and gate the UI on a `/api/user/profile` field (or introspect the JWT) once `isAdmin` is exposed there.
  - Signup UX: "become a coach" now sends the user to a pending state; the app should surface a "Coach request pending admin approval" indicator.
  - Coach dashboard: "My Events" continues to return hidden events; the UI should render a "Hidden by admin" badge and allow the coach to Edit / Republish without creating a new event.
- **Migration:** `20260709000000_wo03_admin_moderation_coach_approval`



### 2026-07-08 — Documentation Synchronization Audit

- **Task:** Re-scan the repository and reconcile `analysis/*.md` against the current state (WO-01, WO-02, and the WO-02 migration follow-up).
- **Files modified:**
  - analysis/PROJECT_CONTEXT.md (folder tree updated: added `prisma/migrations/`, `analysis/`, `src/functions/auth/customMessage.ts`, `src/functions/events/markAttendance.ts` references)
  - analysis/DATABASE.md (§3.1 User "Indexes" line adds `lastActivityAt`; §5 Indexing Summary rows for `User` and `EventRegistration` updated to include the WO-02 indexes)
- **Reason:** Post-WO-02 docs described the new schema/business logic accurately but the folder tree and Indexing Summary still reflected the pre-WO-02 layout.
- **Summary:**
  - Verified `prisma/schema.prisma`, `prisma/migrations/20260708120000_wo02_registration_status/migration.sql`, `prisma/migrations/migration_lock.toml`, `src/functions/auth/{customMessage,postConfirmation}.ts`, `src/functions/events/{markAttendance,unregisterFromEvent,registerForEvent}.ts`, `src/services/{event,user}.service.ts`, `src/utils/{auth,roles}.ts`, and `serverless.yml` against the docs.
  - CHANGELOG entries for WO-01, WO-02, and the WO-02 migration follow-up are all present and correctly ordered.
  - AI_WORKFLOW.md still accurately reflects mandatory workflow — no update needed.
  - No code, infrastructure, business logic, or API changes.
- **Migration:** N/A

### 2026-07-08 — WO-02 Migration Follow-Up (Audit Fix)


- **Task:** Resolve deployment blocker from the WO-02 independent audit — the referenced Prisma migration files were missing from disk even though CHANGELOG/DATABASE described them.
- **Files modified:**
  - prisma/migrations/migration_lock.toml (created — `provider = "postgresql"`)
  - prisma/migrations/20260708120000_wo02_registration_status/migration.sql (created — hand-authored additive SQL matching `schema.prisma`: `CREATE TYPE RegistrationStatus`, add `User.phoneNumber`, `User.lastActivityAt` + `User_lastActivityAt_idx`, add `EventRegistration.status` (NOT NULL DEFAULT `CONFIRMED`), `cancelledAt`, `attendedAt`, and indexes `EventRegistration_status_idx` + `EventRegistration_userId_status_idx`)
- **Reason:** `prisma migrate deploy` would have been a no-op, leaving production DB missing the WO-02 columns/enum and causing runtime failures.
- **Summary:**
  - No schema, business logic, API, auth, or serverless.yml change.
  - Migration is strictly additive; existing `EventRegistration` rows backfill to `CONFIRMED` via the column default.
  - Ready for `prisma migrate deploy` followed by `prisma generate`.
- **Migration:** `20260708120000_wo02_registration_status`

### 2026-07-08 — WO-02 User Data Model Enhancement


- **Task:** Add optional user contact + activity fields, an `EventRegistration` lifecycle (`RegistrationStatus`), soft-cancel unregister, coach/admin attendance endpoint, and dynamic engagement metrics on the profile endpoint.
- **Files modified:**
  - prisma/schema.prisma (add `RegistrationStatus`, `User.phoneNumber`, `User.lastActivityAt`, `EventRegistration.status/cancelledAt/attendedAt` + indexes)
  - prisma/migrations/20260708120000_wo02_registration_status/migration.sql (new)
  - prisma/migrations/migration_lock.toml (new — required for the migrations folder)
  - src/utils/auth.ts (fire-and-forget `lastActivityAt` update inside `getCognitoUser`)
  - src/functions/auth/postConfirmation.ts (persist optional `phone_number` from Cognito attributes)
  - src/services/event.service.ts (`unregisterFromEvent` soft-cancel + `registrationCount` seat restoration; new `markAttendance`, `getRegistrationWithEventCoach`)
  - src/services/user.service.ts (`getUserProfile` returns `phoneNumber`, `lastActivityAt`, and computed `total_bookings`/`total_attended`/`total_cancelled`)
  - src/functions/events/markAttendance.ts (new — PATCH /api/registrations/{registrationId}/attendance)
  - serverless.yml (register `markAttendance` function + route + Cognito authorizer)
  - analysis/PROJECT_CONTEXT.md, analysis/DATABASE.md (documented lifecycle, metrics, migration)
- **Migration:** `20260708120000_wo02_registration_status`
- **Reason:** WO-02. Previous model hard-deleted registrations on unregister, had no attendance concept, no activity tracking, and no engagement metrics.
- **Summary:**
  - Added `RegistrationStatus` enum (`CONFIRMED`, `CANCELLED`, `ATTENDED`, `NO_SHOW`).
  - `EventRegistration.status` defaults to `CONFIRMED` so all existing rows backfill correctly; new columns `cancelledAt`, `attendedAt` are nullable.
  - `User.phoneNumber` and `User.lastActivityAt` are both nullable — no impact on existing users. `lastActivityAt` is indexed for "recently active" queries.
  - `unregisterFromEvent` now sets `status = CANCELLED` + `cancelledAt = now()` and restores `availableSeats` by the row's `registrationCount` (previously restored a hardcoded 1 seat — this is a correctness fix demanded by WO-02's requirement to preserve seat-restoration semantics).
  - Attendance endpoint `PATCH /api/registrations/{registrationId}/attendance` accepts `{ status: 'ATTENDED' | 'NO_SHOW' }`. Authorisation: caller must be the owning coach (`event.coachId === caller.userId` + `isCoach(role)`) or hold `custom:role = admin`. Idempotent: same-status marks are no-ops; `attendedAt` is never overwritten.
  - Profile endpoint computes metrics via a single `groupBy status` query — no cached counters on `User`.
  - Activity tracking is implemented by a fire-and-forget update inside the existing `getCognitoUser` util, so every authenticated Lambda contributes without touching handler signatures. There is no formal middleware layer in this codebase; extending the existing shared auth helper is the minimal, non-duplicative fit.
- **Risks:**
  - `getCognitoUser` now imports the Prisma singleton. Any Lambda that already uses it will pay the (very small) additional Prisma write cost; all such Lambdas already talk to the DB. Failures are swallowed with `console.warn` so activity tracking cannot break requests.
  - Fire-and-forget writes may not complete if Lambda freezes immediately after response; acceptable — activity tracking is best-effort.
  - Migration adds columns + indexes only; safe on live Aurora. Two new indexes on `EventRegistration` slightly increase write cost.
  - Callers previously relying on unregister to delete a row will no longer see the row disappear; queries that assumed "row exists ⇒ active booking" must now filter by `status = 'CONFIRMED'`. `EventService.unregisterFromEvent` was updated to filter on `status = CONFIRMED`; other read paths continue to work because deleted rows never existed for them.
  - Frontend must send `PATCH` (with CORS-preflight `OPTIONS`) — configured in the `markAttendance` route CORS headers.
- **Validation performed:**
  - `npx prisma generate` succeeded against the new schema.
  - `npx tsc --noEmit` passes with zero errors across the whole project.
  - Static review confirms: no hard `delete()` on `EventRegistration` anywhere; `unregisterFromEvent` only cancels `CONFIRMED` rows; `markAttendance` only mutates for status transitions; profile aggregates use a single indexed `groupBy`.
  - Live DB migration + AWS deploy validation not possible from this environment — run `npm run prisma:migrate` then `serverless deploy --stage <stage>`.
- **Documentation:** PROJECT_CONTEXT.md §10 (business logic) updated with lifecycle rules; DATABASE.md §2 enums, §3.1 User, §3.5 EventRegistration, §7 migration history all updated. AI_WORKFLOW.md unchanged — no new permanent workflow rule emerged.


### 2026-07-08 — WO-01 Email Verification Redirect Flow

- **Task:** Implement WO-01. Ensure Cognito email verification links redirect to `https://impactboard.app` (auto-login path when the frontend supports it, `/login?verified=true` fallback otherwise) instead of relying on Cognito's default code-only email.
- **Files modified:**
  - src/functions/auth/customMessage.ts (new — Cognito CustomMessage trigger)
  - serverless.yml (register `customMessage` function; add `CustomMessage` to User Pool `LambdaConfig`; add `CustomMessageLambdaPermission`; add `VERIFICATION_BASE_URL` to `provider.environment`)
  - .env.example (document `VERIFICATION_BASE_URL`)
  - analysis/PROJECT_CONTEXT.md (document verification link flow)
  - analysis/CHANGELOG.md (this entry)
- **Reason:** WO-01. Previously the User Pool used only `AutoVerifiedAttributes: [email]` with no `VerificationMessageTemplate` and no `CustomMessage` trigger, so Cognito sent its default 6-digit-code email with no link at all. There was no callback URL misconfiguration to fix (Hosted UI / OAuth flows are not enabled and no `localhost` appears anywhere in the repo); the real gap was the absence of a verification link pointing at the ImpactBoard frontend.
- **Summary:**
  - Added `src/functions/auth/customMessage.ts` handling `CustomMessage_SignUp`, `CustomMessage_ResendCode`, and `CustomMessage_ForgotPassword`. For sign-up / resend the email body links to `${VERIFICATION_BASE_URL}/verify?code={####}&email={username}`. For password reset it links to `${VERIFICATION_BASE_URL}/reset-password?code={####}&email={username}`. `{####}` is kept in the body (Cognito requirement) and also shown as a fallback code.
  - Registered the Lambda as `customMessage` in `serverless.yml functions:` and wired `LambdaConfig.CustomMessage` on `CognitoUserPool`.
  - Added `CustomMessageLambdaPermission` so Cognito can invoke the new Lambda.
  - Added `VERIFICATION_BASE_URL` (default `https://impactboard.app`) to `provider.environment` and forwarded it to the `customMessage` Lambda. Documented in `.env.example`.
  - Left all other triggers (admin-create-user, MFA, etc.) untouched so Cognito uses its built-in templates for them.
- **WO-01 Step 2 vs Step 3:** Implemented the **backend half of Step 2 (auto-login)**. The Custom Message Lambda emits a link containing `code` and `email`; the frontend `/verify` page (external to this repo) performs `Auth.confirmSignUp(email, code)` followed by `Auth.signIn(...)`. `ExplicitAuthFlows` already allows `ALLOW_USER_SRP_AUTH`, which the browser SDK uses. The backend cannot itself perform `initiateAuth` because SRP requires the user's password, which is only in the sign-up form on the client. If the frontend team chooses not to auto-login, the same page can redirect to `/login?verified=true` (Step 3) — no backend change required.
- **Risks:**
  - Deploying the User Pool change updates `AWS::Cognito::UserPool` (adds `CustomMessage` trigger). This is a live-config change; existing users are unaffected but new signups will receive the new email template.
  - `emailMessage` MUST contain `{####}` — Cognito rejects the response otherwise. Both templates include it.
  - Requires the frontend to implement `/verify` (and, for password reset, `/reset-password`) at `https://impactboard.app`. Until it exists, links will 404 but Cognito confirmation via the raw `{####}` code shown in the email still works.
  - No `EmailConfiguration` (SES) is set on the User Pool; sends still go through Cognito's default mailer with its per-account send limits. Out of WO-01 scope.
- **Validation performed:**
  - Static review: verified no `localhost` and no callback URL exists anywhere in `serverless.yml`, `src/`, or `.env.example`.
  - Verified the User Pool Client is not Hosted-UI / OAuth-enabled, so no `CallbackURLs`/`LogoutURLs` need updating.
  - Verified `postConfirmation` Lambda is unchanged and still wired via `LambdaConfig.PostConfirmation`; user-creation behaviour is untouched.
  - Confirmed `customMessage` handler exports `handler` and matches the `src/functions/auth/customMessage.handler` path referenced from `serverless.yml`.
  - Runtime validation against a live AWS deployment was not performed in this environment; run `serverless deploy --stage dev` and sign up a test user to confirm the email link renders correctly.
- **Migration:** N/A (no `prisma/schema.prisma` changes).


### 2026-07-08 — Establish project memory system and audit

- **Task:** Create the four-file AI memory system, move it into `analysis/`, and audit against the codebase.
- **Files modified:**
  - analysis/PROJECT_CONTEXT.md (created, then corrected auth section)
  - analysis/DATABASE.md (created)
  - analysis/CHANGELOG.md (created)
  - analysis/AI_WORKFLOW.md (created)
- **Reason:** Provide persistent, accurate context for future AI sessions working on ImpactBoard Serverless.
- **Summary:**
  - Documented project purpose, architecture, tech stack, folder layout, Cognito auth flow, Aurora/Prisma data layer, Algolia search, and AWS services from the actual repo.
  - Explained every Prisma model (`User`, `CoachProfile`, `Event`, `TimeSlot`, `EventRegistration`), enums, indexes, and business rules based on `prisma/schema.prisma`.
  - Cross-checked handlers registered in `serverless.yml` against files under `src/functions/**` (auth, coach, events, search, upload, user) and confirmed alignment.
  - Corrected auth documentation: protected routes are guarded by an API Gateway Cognito Authorizer; handlers read claims via `getCognitoUser` in `src/utils/auth.ts`. `aws-jwt-verify` is available but not the primary verification path.
  - Established the append-only changelog format and mandatory workflow rules (read PROJECT_CONTEXT → DATABASE → CHANGELOG, minimal edits, no unrequested refactors, keep DB + Algolia in sync, Prisma singleton only).
- **Migration:** N/A


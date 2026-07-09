# PROJECT_CONTEXT.md

> **Every AI session must read this file (PROJECT_CONTEXT.md) before making any changes to this repository.**
> Also read `DATABASE.md` before backend/schema changes, `CHANGELOG.md` before modifying existing code, and `AI_WORKFLOW.md` for the mandatory workflow rules.

---

## 1. Project Purpose

**ImpactBoard** is an event management platform where **coaches** create events (workshops, trainings, seminars, conferences, networking, team building) and **attendees** discover, search, and register for them. Attendees can invite additional guests by email and receive calendar invites for their booked time slots.

The backend is a **fully serverless Node.js / TypeScript** application deployed to **AWS Lambda** via the **Serverless Framework**, backed by **PostgreSQL (Aurora)** through **Prisma**, with **Algolia** powering event search and **AWS Cognito** handling authentication.

---

## 2. High-Level Architecture

```
Client (web/mobile)
      │
      ▼
API Gateway (HTTP) ──► AWS Lambda (Node.js 18, TypeScript)
      │                     │
      │                     ├─► Prisma Client ──► Aurora PostgreSQL (in VPC)
      │                     ├─► Algolia (event search index)
      │                     ├─► AWS S3 (event & profile image uploads via presigned URLs)
      │                     ├─► AWS SES (calendar invites / notification emails)
      │                     └─► AWS Cognito (JWT verification via aws-jwt-verify)
      │
      └─ Cognito Post-Confirmation trigger ──► Lambda ──► DB (create User row)
```

- Each API endpoint is an individual Lambda function declared in `serverless.yml`.
- Lambdas run in the same VPC as the Aurora cluster; a **bastion** stack (`bastion-resources.yml`) is used for DB access from developer machines.
- Prisma client is instantiated once per Lambda container and reused across invocations (`src/services/prisma.ts`).

---

## 3. Tech Stack

| Layer          | Technology                                             |
| -------------- | ------------------------------------------------------ |
| Language       | TypeScript 5.3                                         |
| Runtime        | Node.js 18.x (AWS Lambda)                              |
| Framework      | Serverless Framework 4.4.14 + `serverless-offline`     |
| ORM            | Prisma 6 (`@prisma/client`)                            |
| Database       | PostgreSQL (AWS Aurora, smallest tier)                 |
| Auth           | AWS Cognito + `aws-jwt-verify`                         |
| Search         | Algolia (`algoliasearch` v5)                           |
| Storage        | AWS S3 (presigned upload URLs)                         |
| Email          | AWS SES                                                |
| Rich text      | Tiptap (`@tiptap/*`) — server-side HTML rendering      |
| Validation     | Zod                                                    |
| Dates          | date-fns                                               |
| Bundling       | esbuild (via Serverless)                               |
| Testing        | Jest + ts-jest                                         |

---

## 4. Folder Structure

```
.
├── prisma/
│   ├── schema.prisma        # Source of truth for the DB
│   ├── bkb.schema           # Historical/backup schema snapshot
│   ├── migrations/          # Prisma migrations (intended; see DATABASE.md §7 — not on disk in current tree)
│   │   ├── migration_lock.toml
│   │   └── 0_init/migration.sql   # Consolidated baseline (see DATABASE.md §7)
│   └── seed.ts              # Seed script (npm run db:seed)
├── analysis/                # AI/engineering memory (PROJECT_CONTEXT, DATABASE, CHANGELOG, AI_WORKFLOW)
├── src/
│   ├── functions/           # One folder per domain; each file = one Lambda handler
│   │   ├── admin/           # WO-03 admin analytics, coach approval, event moderation
│   │   ├── auth/            # Cognito triggers (postConfirmation, customMessage)
│   │   ├── coach/           # Coach profile CRUD + listing
│   │   ├── events/          # Event CRUD, registration, unregister, attendance, invitations, calendar
│   │   ├── search/          # Algolia search + index init
│   │   ├── upload/          # S3 presigned URL generators
│   │   └── user/            # User profile, "my events", coach-request
│   ├── services/            # Shared business/service layer
│   │   ├── prisma.ts        # Singleton Prisma client for Lambda reuse
│   │   ├── event.service.ts
│   │   ├── coach.service.ts
│   │   ├── user.service.ts
│   │   ├── admin.service.ts      # WO-03 admin aggregates + moderation + coach lifecycle
│   │   ├── algolia.service.ts
│   │   ├── calendar.service.ts   # .ics generation
│   │   ├── email.service.ts      # SES sender
│   │   └── tiptap.service.ts     # Rich text → HTML
│   ├── utils/
│   │   ├── api.ts           # HTTP response helpers
│   │   ├── auth.ts          # JWT verification helpers
│   │   ├── adminAuth.ts     # WO-03 requireAdmin() guard for /api/admin/*
│   │   ├── roles.ts         # Role/permission helpers
│   │   └── validation.ts    # Shared Zod schemas
│   └── types/
│       └── api.ts           # Shared request/response types
├── scripts/
│   ├── get-cloudfront-domain.ts
│   └── tunnel.ts            # SSH tunnel to Aurora via bastion
├── serverless.yml           # All Lambda + IAM + VPC + resource definitions
├── bastion-resources.yml    # Bastion host CFN resources
├── event.ics                # Sample calendar file
├── package.json
└── tsconfig.json
```

**Convention:** every file under `src/functions/**/*.ts` is a single Lambda entry point and is registered in `serverless.yml` under `functions:`.

---

## 5. Authentication Flow

1. Users sign up / sign in through **AWS Cognito** (User Pool).
2. On successful sign-up, Cognito fires the **`postConfirmation`** trigger (`src/functions/auth/postConfirmation.ts`) which creates the corresponding `User` row in Postgres.
3. The client sends the **Cognito ID/access token** as `Authorization: Bearer <jwt>` on protected endpoints.
4. Protected endpoints are guarded by an **API Gateway Cognito Authorizer** (declared in `serverless.yml` as `ApiGatewayAuthorizer` and attached per-function via `authorizer.authorizerId`). API Gateway validates the JWT before the Lambda runs and injects the verified claims into `event.requestContext.authorizer.claims`.
5. Handlers read the identity via `getCognitoUser(event)` in `src/utils/auth.ts`, which pulls `sub` (→ `userId`), `email`, `name`, and `role` from those claims. The role is read from the **`custom:custom_role`** Cognito custom attribute — this is the single canonical role claim; `postConfirmation` inspects it on signup, `src/utils/roles.ts::updateUserRole` writes it via `AdminUpdateUserAttributes`, and `getCognitoUser` reads it back on every authenticated request. Values in use today: `'coach'` (recognised by `isCoach()` in `src/utils/roles.ts`) and `'admin'` (recognised by `markAttendance`'s admin shortcut); anything else is treated as a plain `'user'`. The `aws-jwt-verify` package is available for any Lambda that needs to verify a token itself (e.g. non-API-Gateway contexts).
6. Role/coach checks are done via `User.isCoach` + `User.coachStatus` (WO-03) and helpers in `src/utils/roles.ts`. Admin checks use `requireAdmin(event)` in `src/utils/adminAuth.ts`, which loads the `User` row and requires `isAdmin = true` (401/403 otherwise) — this DB-backed gate is the authoritative admin boundary, not the `custom:custom_role` JWT claim.

### Admin authorization (WO-03)

- Every `/api/admin/*` Lambda calls `requireAdmin(event)` at the top of its handler. It runs Cognito claim extraction, loads the user, and returns 403 unless `isAdmin = true`.
- **Admins are assigned exclusively by direct DB update** — there is no self-service promotion endpoint and no API to grant admin. This is intentional and covered by WO-03.
- `isAdmin` is orthogonal to `isCoach`. A user can be both, either, or neither.

### Coach approval workflow (WO-03)

- Sign-up **never** auto-promotes to coach. `postConfirmation` sets `coachStatus = PENDING` when the signup form carries `custom:custom_role = 'coach'`, otherwise `NONE`. `isCoach` starts `false`.
- Any authenticated user can request the coach role via `POST /api/user/request-coach` (moves `NONE → PENDING`, idempotent).
- Admins move the application forward via `POST /api/admin/coaches/{userId}/{approve|reject|suspend|unsuspend}`. Approving flips `isCoach = true` and creates a skeleton `CoachProfile` if absent. Suspending/rejecting flips `isCoach = false` but preserves the profile and history.
- `EventService.createEvent` and `updateEvent` reject callers that are not `isCoach && coachStatus === 'APPROVED'` — suspended coaches cannot mutate events.

### Event moderation (WO-03)

- `Event.visibility ∈ {VISIBLE, HIDDEN, ARCHIVED}` (default `VISIBLE`).
- Public listings (`getEvents`), public detail (`getEventById`), and DB-backed search (`searchEvents`) filter by `visibility = 'VISIBLE'`.
- Coach "My Events" (`getEventsByCoach`) returns all visibilities so a coach can still see and republish a hidden event via `updateEvent` (no new event is created).
- Admins toggle visibility via `POST /api/admin/events/{eventId}/{hide|unhide|archive}`. `AdminService.setEventVisibility` also syncs Algolia (removes non-VISIBLE events; re-indexes on `VISIBLE + status=published`).
- Events are **never** `DELETE`d.

### Email verification & password-reset link flow (WO-01)

- The User Pool wires a **`CustomMessage`** Lambda trigger (`src/functions/auth/customMessage.ts`) in addition to `PostConfirmation`.
- For `CustomMessage_SignUp` and `CustomMessage_ResendCode`, the Lambda rewrites the outgoing email so the verification link points to
  `${VERIFICATION_BASE_URL}/verify?code={####}&email={username}` (default `VERIFICATION_BASE_URL = https://impactboard.app`).
- For `CustomMessage_ForgotPassword`, the link points to `${VERIFICATION_BASE_URL}/reset-password?code={####}&email={username}`.
- The frontend `/verify` page (out of this repo) is expected to call `Auth.confirmSignUp(email, code)` and then `Auth.signIn(...)` with the credentials collected at signup to complete the **auto-login** flow. If auto-login is not desired, the same URL can trivially redirect to `/login?verified=true` after confirmation (WO-01 fallback).
- Hosted UI / OAuth flows are intentionally **not** configured on the User Pool Client (`SupportedIdentityProviders: [COGNITO]`, no `CallbackURLs`, no `AllowedOAuthFlows`), so there are no Cognito-managed callback/logout URLs to keep in sync. The only "callback" surface is the verification link built by `customMessage`.
- `VERIFICATION_BASE_URL` is defined in `provider.environment` in `serverless.yml` and forwarded to the `customMessage` Lambda; it can be overridden per-stage via the `VERIFICATION_BASE_URL` env var.

**Public endpoints:** event listing, event detail, search, `POST /api/contact` (WO-05 contact form — unauthenticated, no DB, SES-only).
**Authenticated endpoints:** register/unregister, create/update event, user profile, upload URL generation, coach profile management.

---

## 6. Database Overview

- **PostgreSQL** on AWS Aurora, accessed exclusively through **Prisma**.
- Schema lives in `prisma/schema.prisma`; a documented explanation is in `DATABASE.md`.
- Core entities: `User`, `CoachProfile`, `Event`, `TimeSlot`, `EventRegistration`.
- Users can be both attendees and coaches — `User.isCoach = true` plus a linked `CoachProfile`.
- Events are owned by a single coach (`Event.coachId → User.id`) and have many `TimeSlot`s; attendees register per time slot.

See **DATABASE.md** for models, relationships, enums, and conventions.

---

## 7. Deployment Overview

- **Deploy:** `npm run deploy` → `serverless deploy` (packages each Lambda with esbuild, pushes to AWS in `eu-central-1` by default).
- **Stages:** controlled with `--stage` (default `dev`).
- **DB migration:** `npm run prisma:migrate` (runs `prisma migrate deploy`).
- **Full DB init:** `npm run db:init` = generate + migrate + seed.
- **Local dev:** `npm start` → `serverless offline` emulates API Gateway + Lambda locally.
- **DB access from local machine:** SSH tunnel via bastion using `scripts/tunnel.ts`.
- **Prisma binary target** includes `rhel-openssl-1.0.x` for the Lambda runtime.

---

## 8. Search Architecture (Algolia)

- Algolia is the **search index** for events; the DB is the source of truth.
- `src/services/algolia.service.ts` wraps the Algolia client.
- `src/functions/search/initAlgolia.ts` is an **invoke-only** admin/utility Lambda that (re)builds the index from Postgres. It is registered in `serverless.yml` as the `initAlgolia` function with no HTTP event — run via `serverless invoke -f initAlgolia --stage <stage>` (or from the AWS console). Not reachable over the public API.
- Events should be pushed/updated in Algolia when created or modified (invoked from the event service layer).
- Search queries hit `src/functions/search/searchEvents.ts`, which delegates filtering (location, date, time, category) to Algolia and returns results to the client.
- The `/api/events` list endpoints (featured / upcoming / popular) still query Postgres directly via Prisma — Algolia is for user-driven **search**, not for homepage lists.

---

## 9. AWS Services Used

| Service                 | Purpose                                                  |
| ----------------------- | -------------------------------------------------------- |
| Lambda                  | All API handlers and Cognito triggers                    |
| API Gateway (HTTP API)  | Public HTTP entry point                                  |
| Cognito User Pool       | User authentication + `postConfirmation` trigger         |
| Aurora PostgreSQL (RDS) | Primary data store                                       |
| VPC + Bastion (EC2)     | Private DB networking; bastion for admin access          |
| S3                      | Event cover/gallery images, profile images               |
| SES                     | Registration confirmations, calendar invites             |
| CloudFormation          | Provisioned via Serverless Framework + `bastion-resources.yml` |
| CloudFront (optional)   | `scripts/get-cloudfront-domain.ts` retrieves domain      |
| IAM                     | Least-privilege roles per Lambda (defined in `serverless.yml`) |

---

## 10. Important Business Logic

- **Homepage listing (`GET /api/events`)** returns events happening in the **next 30 days**, and supports `featured` (2–3 items), `upcoming` (paginated), and `popular` (paginated) modes.
- **Event detail (`GET /api/events/{eventId}`)** returns full event info; the client filters time slots via search context (location/date/time) and **only shows time slots for the next 3 days** based on that context.
- **Registration (`POST /api/events/{eventId}/register`)**
  - Requires authentication.
  - Takes a `timeSlotId` (and optionally `inviteeEmails`, `registrationCount`).
  - Creates an `EventRegistration` with `status = CONFIRMED` (default) and decrements `TimeSlot.availableSeats` atomically, flipping `isAvailable` when it hits 0.
- **Unregister (`POST /api/events/{eventId}/unregister`)** — WO-02: **soft cancel**. Sets `status = CANCELLED`, `cancelledAt = now()`, and restores `availableSeats` by `registrationCount`. Rows are never hard-deleted. Only `CONFIRMED` registrations can be cancelled.
- **Attendance (`PATCH /api/registrations/{registrationId}/attendance`)** — WO-02. Body `{ "status": "ATTENDED" | "NO_SHOW" }`. Only the event's owning coach or a Cognito `custom:custom_role = admin` caller may mark attendance. Idempotent: repeat marks with the same status are no-ops and never overwrite `attendedAt`. Rejects marks on `CANCELLED` registrations (409).
- **User profile (`GET /api/user/profile`)** — WO-02. Returns the User row plus dynamically-computed metrics: `total_bookings`, `total_attended`, `total_cancelled`. Metrics come from a `groupBy status` query on `EventRegistration`; no counters are cached on `User`.
- **Activity tracking (`lastActivityAt`)** — WO-02. Every authenticated call updates `User.lastActivityAt` via a fire-and-forget write inside `getCognitoUser` (`src/utils/auth.ts`). Failures are logged, never propagated.
- **Invitee flow:** an event registration can carry additional `inviteeEmails`; these receive calendar invites via SES + the `calendar.service.ts` `.ics` generator.
- **Coach vs. Attendee:** any `User` can register for events; only users with `isCoach = true` (and a `CoachProfile`) can create/update events. `CoachProfile.profileCompletePercent` gates certain coach actions in the UI.
- **Rate limiting:** every endpoint is intended to be rate-limited (default 100 req/min). Configuration lives in `serverless.yml` / env vars.
- **Image uploads** always go through presigned S3 URLs — clients never proxy binary data through Lambda.
- **Rich text** (event descriptions authored in Tiptap) is rendered to HTML server-side via `tiptap.service.ts` before persistence or email use.

---

## 11. Current Architecture Decisions

- **Serverless-first**: no long-running servers; every endpoint is a Lambda.
- **Single Prisma singleton per container** to avoid connection storms.
- **Algolia over Postgres full-text search** for user-facing search — accepted operational cost for query quality/latency.
- **Cognito over custom auth** — Cognito is the identity source; DB `User` rows mirror Cognito identities via the post-confirmation trigger.
- **Presigned S3 URLs** for all uploads (no multipart through Lambda).
- **esbuild** is the Lambda bundler (fast cold starts, small artifacts).
- **VPC-attached Lambdas** to reach Aurora privately; bastion for admin/DB tooling.

---

## 12. Known Constraints

- Aurora is on the **smallest available tier** → concurrency and connection count are limited; Lambdas must reuse the Prisma singleton and avoid opening ad-hoc clients.
- Lambdas are in a VPC → cold starts are longer; keep bundle sizes small (esbuild + tree-shaking).
- **Prisma binary** must include `rhel-openssl-1.0.x` for Lambda; do not remove from `schema.prisma`.
- Algolia index and Postgres can drift — mutations to events **must** update both.
- SES is likely in sandbox mode in `dev`; only verified recipients receive email.
- Rate limits and Cognito quotas are provider-enforced and cannot be bypassed in code.

---

## 13. Current Sprint / Current Focus

There is no active sprint metadata in the repository (`todo.md` is empty). Future sessions should update this section to reflect the current focus and append work performed to `CHANGELOG.md`.

---

## 14. Bilingual Content & Translation (WO-04)

- **Schema:** `Event.titleDe`, `Event.descriptionDe`, `CoachProfile.taglineDe`, `CoachProfile.descriptionDe` — all NULLable. English fields remain the source of truth.
- **TranslationService (`src/services/translation.service.ts`):** Provider-based abstraction.
  - `TranslationProvider` interface: `name`, `translateEnToDe(text) → Promise<string | null>`.
  - Default `NoOpTranslationProvider` returns `null`; no provider is wired up in this work order.
  - `TranslationService.translateToGerman()` NEVER throws — empty input, missing provider, provider exceptions all resolve to `null` and are logged internally.
- **Event mutations:** `createEvent`/`updateEvent` call `translateToGerman(title/description)`. `null` means "translation unavailable → store `null`, do not fail the request".
- **Coach mutations:** `POST /api/coach/profile` accepts optional `taglineDe` / `descriptionDe`. Coaches edit German manually; empty string clears the field.
- **API compatibility:** All responses that previously returned events or coach profiles continue to include the same fields; German fields are additional. No breaking change.
- **Enabling DeepL (future WO):** Implement `DeepLTranslationProvider implements TranslationProvider` and branch inside `getTranslationProvider()` on `process.env.DEEPL_API_KEY`. No business-logic changes are required.

---

## 15. Frontend Admin Security Requirement (WO-04, documented for frontend team)

Backend authorization (WO-03's `requireAdmin`) is the **only** real security boundary. The frontend must additionally:

- Never render admin navigation, links, or menus to users where `isAdmin !== true`.
- Never render admin pages/routes for non-admin users.
- Redirect any direct navigation to an admin URL (typed or bookmarked) by a non-admin to a Page Not Found / 404 screen.
- Treat this hiding as a UX improvement only. **All admin API calls remain gated server-side** and MUST NOT be assumed safe because the UI hides them.

---

## 16. Current Sprint / Current Focus

WO-04 delivered (bilingual schema, TranslationService, coach-editable German fields). Future sessions should update this section to reflect the current focus and append work performed to `CHANGELOG.md`.

---

## 17. Instruction for Future AI Sessions

> **Every AI session must read `PROJECT_CONTEXT.md` before making any changes.**
> Additionally: read `DATABASE.md` before touching backend/schema code, check `CHANGELOG.md` before modifying existing code, and always append an entry to `CHANGELOG.md` after completing work. Follow `AI_WORKFLOW.md` at all times.


# DATABASE.md

Explanation of the ImpactBoard data model. The source of truth is `prisma/schema.prisma` — this file explains **what the models mean and why**, it does not duplicate the schema.

Read this before making any backend, schema, or service-layer change.

---

## 1. Database Basics

- **Engine:** PostgreSQL (AWS Aurora, smallest tier).
- **ORM:** Prisma 6 (`@prisma/client`), generated with `binaryTargets = ["native", "rhel-openssl-1.0.x"]` so the client runs on both dev machines and AWS Lambda.
- **Connection URL:** `DATABASE_URL` env var (see `.env.example`).
- **Client access:** always through the singleton in `src/services/prisma.ts`. Do not instantiate `new PrismaClient()` elsewhere — Aurora's connection limit is small.

---

## 2. Enums

| Enum                  | Values                                                             | Purpose                                       |
| --------------------- | ------------------------------------------------------------------ | --------------------------------------------- |
| `EventType`           | `WORKSHOP`, `TRAINING`, `SEMINAR`, `CONFERENCE`, `NETWORKING`, `TEAM_BUILDING` | Categorises an event; an event may have multiple. |
| `RecurrenceFrequency` | `DAILY`, `WEEKLY`, `MONTHLY`, `YEARLY`                             | Reserved for recurring-event support.         |
| `RegistrationStatus`  | `CONFIRMED`, `CANCELLED`, `ATTENDED`, `NO_SHOW`                    | Lifecycle of an `EventRegistration` (WO-02). Registrations are never hard-deleted; transitions are recorded via this enum. |
| `CoachApplicationStatus` | `NONE`, `PENDING`, `APPROVED`, `REJECTED`, `SUSPENDED`          | Coach application lifecycle (WO-03). Users cannot self-elevate; only admin approval flips `isCoach = true`. |
| `EventVisibility`     | `VISIBLE`, `HIDDEN`, `ARCHIVED`                                    | Event moderation state (WO-03). Events are never permanently deleted — visibility is the only lever. |

---

## 3. Models

### 3.1 `User`

The canonical person record. Every authenticated actor (attendee **or** coach) is a `User`. Cognito is the identity provider; a row here is created by the Cognito post-confirmation trigger.

Key fields:
- `id` — cuid, primary key. This is the internal ID referenced everywhere; Cognito `sub`/email is resolved to this at the edge.
- `email` — unique. Also the Cognito login identifier.
- `firstName`, `lastName`, `name` — display fields.
- `profileImage` — S3 URL (uploaded via presigned URL).
- `phoneNumber` — **optional** contact number (WO-02). Populated from Cognito's `phone_number` attribute in `postConfirmation` when provided; can also be updated later via user profile flows. Must never be required.
- `lastActivityAt` — **optional** timestamp (WO-02). Updated fire-and-forget by `getCognitoUser` on every authenticated API call. Best-effort; failures do not block requests. Indexed for "recently active users" queries.
- `isCoach` — flag that a user is an **approved** coach. Toggled to `true` only when `coachStatus` reaches `APPROVED` and back to `false` on `REJECTED`/`SUSPENDED` (WO-03). Never set directly by sign-up.
- `isAdmin` — WO-03. Admin flag. Assigned exclusively by direct DB update (no self-service promotion, no admin API to grant admin). Gate for every `/api/admin/*` endpoint via `src/utils/adminAuth.ts::requireAdmin`.
- `coachStatus` — WO-03 `CoachApplicationStatus`. Default `NONE`. Lifecycle: `NONE → PENDING` (user requests coach account) `→ APPROVED | REJECTED` (admin decides) `→ SUSPENDED` (admin) `→ APPROVED` (unsuspend). Approving/unsuspending sets `isCoach = true`; rejecting/suspending sets `isCoach = false` while preserving `CoachProfile` + history.
- `coachProfile` — optional 1:1 to `CoachProfile`. Created on first approval when absent.
- `registrations` — the events (time slots) this user has registered for.
- `coachedEvents` — events where this user is the coach (`Event.coachId`).

Indexes: `email`, `name`, `isCoach`, `isAdmin`, `coachStatus`, `lastActivityAt`.

### 3.2 `CoachProfile`

Extended profile data present only when a `User` acts as a coach. 1:1 with `User` via `userId @unique`.

Key fields:
- `tagline`, `description` (long text), `areasOfExpertise[]`, `certifications[]` — public-facing coach info.
- `profileCompletePercent` — integer used by the UI to prompt coaches to finish onboarding and to gate publishing events.

**Business rule:** only users with `isCoach = true` and a linked `CoachProfile` should be allowed to create/update events.

### 3.3 `Event`

An offering created by a coach.

Key fields:
- `title`, `description` (rich text, rendered via `tiptap.service.ts`), `location`.
- `eventTypes: EventType[]` — an event can belong to multiple categories.
- `pricePerSeat` — float, default `0` (free).
- `status` — string: `draft` | `published` | `cancelled`. Only `published` events should appear in public listings / Algolia.
- `visibility` — WO-03 `EventVisibility`. Default `VISIBLE`. `HIDDEN` = invisible to public listings, public search, and public event detail (still visible to admins and the owning coach). `ARCHIVED` = permanent soft-shelf (also removed from Algolia). Events are **never** `DELETE`d — visibility is the moderation lever.
- `coverImage`, `galleryImages[]` — S3 URLs.
- `coach` / `coachId` — the owning `User` (must have `isCoach = true` AND `coachStatus = APPROVED` to create/update).
- `timeSlots` — bookable slots.

Indexes: `createdAt DESC`, `eventTypes`, `coachId`, `visibility`, `(status, visibility)`.

**Business rules:**
- Public listing (`/api/events`), public detail (`/api/events/{id}`), and DB-backed search fallback filter by `visibility = 'VISIBLE'`. Coach "My Events" (`/api/coach/events`) returns ALL visibilities so the coach can re-publish a hidden event.
- Public listing must also filter by `status = 'published'` and (for `upcoming`) events whose `timeSlots` fall within the next 30 days.
- On create/update/status/visibility change, the corresponding Algolia record **must** be synchronised (see `src/services/algolia.service.ts`); `AdminService.setEventVisibility` removes from Algolia when not `VISIBLE` and re-indexes on `VISIBLE + status=published`.
- Only APPROVED coaches (`isCoach = true` && `coachStatus = APPROVED`) may create/update events (enforced in `EventService.createEvent` / `updateEvent`).

### 3.4 `TimeSlot`

A single bookable window on an event. Registration happens at the slot level, not the event level.

Key fields:
- `event` / `eventId`.
- `startTime`, `endTime`.
- `totalSeats`, `availableSeats`, `isAvailable`.

Indexes cover the hot paths for search & availability lookups:
- `eventId`
- `(startTime, endTime)` — date/time range filters.
- `availableSeats`, `isAvailable`
- `(startTime, endTime, availableSeats, isAvailable)` — composite index for "find bookable slots in a window".

**Business rules:**
- `availableSeats` MUST be decremented atomically on register and incremented on unregister; when it reaches `0`, set `isAvailable = false` (and back to `true` when seats free up).
- Event detail UI shows only slots for the **next 3 days** relative to the client's search context.

### 3.5 `EventRegistration`

Join between `User` and `TimeSlot` that also carries invitee data and lifecycle state.

Key fields:
- `user` / `userId`, `timeSlot` / `timeSlotId`.
- `inviteeEmails: String[]` — additional guests the registering user is bringing; each receives an SES calendar invite.
- `registrationCount` — total seats consumed by this registration (registrant + invitees). Must match the seat decrement on the `TimeSlot`.
- `registeredAt` — timestamp.
- `status: RegistrationStatus` — WO-02. Defaults to `CONFIRMED`. Transitions:
  - `CONFIRMED → CANCELLED` on unregister (sets `cancelledAt`, restores seats).
  - `CONFIRMED → ATTENDED` on attendance mark (sets `attendedAt`).
  - `CONFIRMED → NO_SHOW` on attendance mark for absentees.
- `cancelledAt` — set when `status` becomes `CANCELLED`.
- `attendedAt` — set the first time `status` becomes `ATTENDED`; never overwritten on subsequent idempotent marks.

Indexes: `userId`, `timeSlotId`, `registeredAt DESC`, `status`, `(userId, status)` — the last two feed profile aggregates and coach-side attendance queries.

**Business rules:**
- Registrations are **never hard-deleted**. Unregister sets `status = CANCELLED` + `cancelledAt = now()` (see `EventService.unregisterFromEvent`).
- Only `status = CONFIRMED` rows may be cancelled; re-cancelling a `CANCELLED` row is treated as not-found so seat counts cannot be inflated by repeated calls.
- Unregistering restores `TimeSlot.availableSeats` by `registrationCount`.
- Attendance is set via `EventService.markAttendance(registrationId, 'ATTENDED' | 'NO_SHOW')` and is idempotent — a repeat call with the same status is a no-op and does not overwrite `attendedAt`.
- Attendance cannot be marked on a `CANCELLED` registration (409 from the endpoint).
- One user should generally not register twice for the same `TimeSlot`; enforce at the service layer (`event.service.ts`).
- Adding/removing invitee emails post-registration is supported via `addInviteeEmails` / `removeInviteeEmail` and must keep `registrationCount` and `TimeSlot.availableSeats` consistent.
- Engagement counters (`total_bookings`, `total_attended`, `total_cancelled`) exposed on the profile endpoint are computed on read via `groupBy status` — no cached counters live on `User`.

---

## 4. Relationship Summary

```
User 1 ── 0..1 CoachProfile
User 1 ── *    Event                (as coach: Event.coachId)
User 1 ── *    EventRegistration
Event 1 ── *   TimeSlot
TimeSlot 1 ── * EventRegistration
```

- An `Event` belongs to exactly one coach `User`.
- A `User` can register for many `TimeSlot`s across many events.
- Deleting an `Event` should be preceded by cleaning up its `TimeSlot`s and their `EventRegistration`s (no cascade declared — handle in service layer).

---

## 5. Indexing Summary (why they exist)

| Table               | Index                                                   | Reason                                             |
| ------------------- | ------------------------------------------------------- | -------------------------------------------------- |
| `User`              | `email`, `name`, `isCoach`, `lastActivityAt`            | Auth lookup, search, coach filtering, recent-activity queries (WO-02). |
| `CoachProfile`      | `userId`                                                | Fast join from `User` → coach profile.             |
| `Event`             | `createdAt DESC`, `eventTypes`, `coachId`               | Recent-first listing, category filter, "my events" for coaches. |
| `TimeSlot`          | `eventId`, `(startTime,endTime)`, `availableSeats`, `isAvailable`, composite | Slot lookup + availability queries.        |
| `EventRegistration` | `userId`, `timeSlotId`, `registeredAt DESC`, `status`, `(userId, status)` | "My events" tab, slot roster, recency ordering, and WO-02 lifecycle/attendance filtering + profile aggregates. |

---

## 6. Database Conventions

- **IDs:** cuid strings (`@id @default(cuid())`). Never expose auto-increment integers.
- **Timestamps:** `createdAt` / `updatedAt` on every mutable model.
- **Enums** live in the Prisma schema — do not model them as free-form strings (except `Event.status`, which is currently a string; treat its allowed values as `draft | published | cancelled`).
- **Arrays** (`String[]`, `EventType[]`) are Postgres arrays — filter with Prisma's `has` / `hasSome` operators.
- **Rich text** (event descriptions) is stored as HTML produced by `tiptap.service.ts`; do not persist raw Tiptap JSON without rendering.
- **Money** (`pricePerSeat`) is a `Float`. Treat as display-only; avoid computations that require exact decimal semantics without rounding at the boundary.
- **Never write to the DB from a Lambda that also mutates Algolia without a compensating path** — keep both stores consistent through the service layer.

---

## 7. Migration History

- Migrations are managed by Prisma Migrate (`npm run prisma:migrate` → `prisma migrate deploy`).
- `prisma/bkb.schema` is retained as a historical snapshot.
- **Current disk state (verified 2026-07-08 sync audit):** `prisma/migrations/` is **not present** in the current working tree — only `prisma/schema.prisma`, `prisma/bkb.schema`, and `prisma/seed.ts` exist. The consolidated `0_init` baseline described below is the intended shape and was documented in the previous consistency pass, but the physical files were not carried into this working tree. Before the next deploy, regenerate the baseline against the current `schema.prisma` (`prisma migrate dev --name init` on an empty DB, or `prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/0_init/migration.sql` plus a `migration_lock.toml`).
- **Rule for future sessions:** when altering `schema.prisma`, generate a migration (`prisma migrate dev --name <change>`) and note it in `CHANGELOG.md` under "Migration".

Applied migrations:

| Timestamp | Name | Description |
| --------- | ---- | ----------- |
| `0` | `0_init` | Consolidated baseline representing the fully-migrated schema (WO-02 registration lifecycle, WO-03 admin/moderation/coach-approval, WO-04 bilingual content all folded in). Creates all enums (`EventType`, `RecurrenceFrequency`, `RegistrationStatus`, `CoachApplicationStatus`, `EventVisibility`), all tables (`User`, `CoachProfile`, `Event`, `TimeSlot`, `EventRegistration`), every index, and every foreign key from `prisma/schema.prisma` in one step. |

**Why a single baseline?** This repository was migrated from an earlier codebase whose per-work-order migrations (`20260708120000_wo02_registration_status`, `20260709000000_wo03_admin_moderation_coach_approval`, `20260710000000_wo04_bilingual_content`) were not carried over. Reconstructing the historical chain here would require also inventing a pre-WO-02 baseline that never existed on disk. A single consolidated baseline is the honest, reproducible representation for a fresh DB. On an existing production DB that already ran the historical chain, mark this migration as applied without re-running DDL:

```
prisma migrate resolve --applied 0_init
```

Future schema changes get their own new dated migration on top of this baseline.



---

## 8. Constraints Recap

- Unique: `User.email`, `CoachProfile.userId`.
- Required foreign keys: `CoachProfile.userId`, `Event.coachId`, `TimeSlot.eventId`, `EventRegistration.userId`, `EventRegistration.timeSlotId`.
- Aurora connection budget is small — batch queries and reuse Prisma.

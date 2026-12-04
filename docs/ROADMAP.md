# WOWgAIm Delivery Roadmap

## Phase 1 — Platform foundation, identity and app shell
**Status: Complete.** TypeScript/NestJS/Prisma/PostgreSQL backend, Next.js frontend, authentication, profiles and responsive app shell.

## Phase 2 — Game creation
**Status: Implemented.** Creator studio, four game formats, question timing allocation, draft persistence, publishing validation and unique six-character join codes.

## Phase 3 — Discovery and joining
**Status: Implemented; CI follow-up required.** Public feed, category/search filters, code lookup, idempotent joining, invitation routes and persisted waiting-room roster. Real-time presence and QR scanning are not included.

## Phase 4 — Gameplay engine
**Status: Implemented; CI green.**
- Host-only start for published games with at least one joined participant.
- One server-authoritative session per published game.
- Server-time question windows derived from published question durations.
- Three-second answer reveal between questions.
- Authenticated player answer submission; option ownership and active question are validated.
- One answer per participant/question enforced by database uniqueness.
- Server-side correctness, 1,000-point correct-answer scoring and response-time capture.
- Session snapshots expose options during active questions and correct answers during reveal.
- Player game screen with countdown, answer selection, reveal and completion state; polls server for state.
- Reconnection uses a fresh server snapshot. WebSocket push, host big-screen controls, leaderboard and final results remain later work.

## Phase 5 — Results and competition
**Status: Implemented; CI green.** Final leaderboard with deterministic ranking, per-player question review, idempotent XP awards and First Game/First Win/Perfect Game achievements.

## Phase 6 — Live hosting and big-screen mode
**Status: Implemented; CI green.** Authenticated Socket.IO room events, live waiting-room roster updates, a QR-enabled host display, host-only live leaderboard, scheduled starts with server-authoritative countdown, explicit start-now override confirmation and polling fallback. Pause/resume and multi-host moderation remain later work. Real-world two-account/projector smoke testing remains part of launch validation.

## Phase 7 — Social and communities
**Status: Implemented; CI verification pending.** Creator follows, idempotent game likes, comments, community creation and membership, creator-owned game sharing into communities, and authenticated content reporting for users, games, comments and communities. Reports are persisted for Phase 9 moderation review.

## Phase 8 — Notifications and search
**Status: Implemented; CI verification pending.** Persistent in-app notification inbox with unread counts, mark-one/read-all actions and activity notifications for follows, first-time likes, game comments, community joins and community game shares. Unified authenticated search returns public creator profiles, published games and communities. Search and notification screens are integrated into the app shell.

## Phase 9 — Moderation and hardening
**Status: Implemented; CI verification pending.** Admin-only report queue and review actions, user suspension/reinstatement with session revocation, game suspension, database-backed administrator authorization, report target validation and duplicate-report prevention, audit events, suspended-account access/refresh blocking, and baseline API rate limits. The rate limiter is per-process and must move to a shared store before horizontal scaling.

## Phase 10 — Launch readiness
Deployment, observability, accessibility, load testing, operational runbooks and release verification.

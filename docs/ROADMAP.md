# WOWgAIm Delivery Roadmap

## Phase 1 — Platform foundation, identity and app shell
**Status: Complete.** TypeScript/NestJS/Prisma/PostgreSQL backend, Next.js frontend, authentication, profiles and responsive app shell.

## Phase 2 — Game creation
**Status: Implemented.** Creator studio, four game formats, question timing allocation, draft persistence, publishing validation and unique six-character join codes.

## Phase 3 — Discovery and joining
**Status: Implemented; CI verification pending.**
- Public feed of published games with title, description and host search plus category filtering.
- Public game detail lookup by six-character code; correct-answer metadata is excluded.
- Authenticated joining by code or shareable /join/{code} route.
- Persistent participant records with a unique game/user constraint; repeat joins are idempotent.
- Waiting-room roster and participant count.
- Discovery UI with categories, search, game cards and code entry.
- QR scanning, realtime presence, host countdown/start controls and gameplay remain later phases.

## Phase 4 — Gameplay engine
Server-authoritative sessions, answer submission, timing, reconnect and scoring.

## Phase 5 — Results and competition
Results review, final leaderboard, XP and achievements.

## Phase 6 — Live hosting and big-screen mode
Host controls, waiting room display, countdown and realtime event screens.

## Phase 7 — Social and communities
Follows, likes, comments, communities and moderation workflows.

## Phase 8 — Notifications and search
In-app notifications and unified search.

## Phase 9 — Moderation and hardening
Reporting, admin workflows, rate limits, audit events and security hardening.

## Phase 10 — Launch readiness
Deployment, observability, accessibility, load testing, operational runbooks and release verification.

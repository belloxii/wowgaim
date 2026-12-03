# WOWgAIm Delivery Roadmap

## Phase 1 — Platform foundation, identity and app shell
**Status: Complete (CI green on 2026-12-03).** TypeScript/NestJS/Prisma/PostgreSQL backend, Next.js frontend, authentication, profiles and responsive app shell.

## Phase 2 — Game creation
**Status: Implemented; awaiting CI verification.**
- Three-step creator flow: Details → Questions → Publish.
- Quiz, Quick Fire, Image Challenge and Emoji Guess formats.
- Configurable question count and total duration; deterministic per-question allocation.
- Four answer options and exactly one correct answer per question.
- Add, edit, remove and reorder questions; optional explanations and image URL.
- Draft persistence, creator-owned draft listing/editing and publish validation.
- Unique six-character game code on publish.
- Server-side ownership, validation and immutable published game rules.
- AI question generation, media upload and QR generation are deferred; QR and AI are not represented as completed features.

## Phase 3 — Discovery and joining
Feed/discovery APIs and UI, game cards, code/link/QR entry, join validation and waiting room.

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

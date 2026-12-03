# WOWgAIm — System Architecture

## 1. Architecture approach
Use a modular monolith with independently deployable web and API applications in one TypeScript-first monorepo. Split services only when measured scale or team boundaries justify it.

## 2. Repository topology
```
wowgaim/
├── frontend/       # Next.js + React + TypeScript
├── backend/        # NestJS + TypeScript API
├── infra/          # PostgreSQL, Redis and deployment
├── docs/
└── .github/workflows/
```

## 3. Frontend
Next.js App Router, React, TypeScript and Tailwind. Use server components for read-heavy pages and client components for interactive gameplay. Centralize typed API access, auth/session handling and Socket.IO connections. The browser never decides authoritative scores or deadlines.

## 4. Backend
NestJS modular monolith organized by business capability:
- identity: users, credentials, sessions and authorization
- profiles: public profiles and follows
- games: metadata, builder, publication and lifecycle
- gameplay: participants, answer submissions and attempts
- competition: scoring, ranking and finalization
- realtime: authenticated Socket.IO rooms and event publishing
- social: likes, comments, shares and reports
- communities: communities and memberships
- rewards: XP, streaks and achievements
- notifications: in-app notifications
- moderation: reports and admin actions

Use NestJS modules, controllers, providers, DTOs, guards and pipes. Keep domain logic framework-independent where practical.

## 5. Data
PostgreSQL is the source of truth. Prisma schema and Prisma Migrate manage schema evolution. Use UUID identifiers internally and unique short public game codes for joining. Store timestamps as UTC instants and retain the display timezone for scheduled games. Enforce uniqueness and referential integrity in the database.

## 6. Timing and scoring invariants
- Server owns scheduled start, actual start, question deadlines and game deadline.
- Persist start/deadline timestamps; clients render derived countdowns.
- Divide total duration into integer seconds; distribute remainder seconds to earliest questions.
- Snapshot question order, timing, scoring and rules at game start.
- Accept answers atomically and idempotently per participant/question.
- Reject submissions after the authoritative deadline.
- Record server received-at time.
- Calculate score/rank from persisted accepted answers.
- Finalization is idempotent.

## 7. Real-time
NestJS WebSocket Gateway with Socket.IO. Initial event families: PLAYER_JOINED, PLAYER_LEFT, ROOM_SNAPSHOT, GAME_COUNTDOWN, GAME_STARTED, QUESTION_OPENED, ANSWER_ACCEPTED, QUESTION_CLOSED, ANSWER_REVEAL, LEADERBOARD_UPDATED, GAME_COMPLETED and RESULTS_FINALIZED. REST remains the command/query interface. Clients recover using an authorized REST snapshot after reconnect. Introduce Redis adapter/pub-sub when multiple API instances are deployed.

## 8. Security
Use Argon2id or bcrypt for password hashing, secure session/refresh strategy, authorization guards, DTO validation, WebSocket handshake and room authorization, rate limits and audit logs. Never broadcast private player answers. Public host display receives safe display data only.

## 9. API
REST base path: /api/v1. JSON bodies, consistent error envelope, cursor pagination where appropriate, OpenAPI via @nestjs/swagger. Socket.IO rooms and events are explicitly authorized and scoped to a game.

## 10. Deployment
Deploy Next.js to Vercel or equivalent and NestJS API to a Node-capable container/VM platform. Use managed PostgreSQL, object storage, TLS, separate environments and external secret management. Docker Compose supports local PostgreSQL and Redis.

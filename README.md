# WOWgAIm

**Create. Play. Compete.** A social gaming platform where people create, share, join and compete in interactive games.

## Stack
- Web: Next.js, React, TypeScript, Tailwind CSS
- API: NestJS, TypeScript
- Data: PostgreSQL, Prisma ORM and Prisma Migrate
- Real-time: Socket.IO / NestJS WebSocket Gateway
- Jobs/cache: Redis + BullMQ as required
- Tests: Jest, Supertest, React Testing Library
- Runtime: Node.js 22 LTS

## Monorepo
- `frontend/` — Next.js web application
- `backend/` — NestJS API
- `infra/` — local PostgreSQL and Redis
- `docs/` — product, architecture, API and delivery decisions

See [Development Guide](docs/DEVELOPMENT.md), [PRD](docs/PRD.md), [Architecture](docs/ARCHITECTURE.md) and [Roadmap](docs/ROADMAP.md).

## Principles
1. Make creating a playable game fast.
2. Make joining frictionless: discovery, code, link or QR.
3. Keep timing, answer validation and scoring server-authoritative.
4. Make games social and shareable.
5. Support live events and big-screen host mode.
6. Ship tested increments; never claim a feature is complete until verified.

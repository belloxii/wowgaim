# WOWgAIm

**Create. Play. Compete.** — Where games become social.

WOWgAIm is a social gaming platform where anyone can create, discover, share, host and compete in interactive games and challenges. The product direction is based on the Complete PRD v1.0 and the working Base44 prototype.

## Technology
- Frontend: Next.js 15, React 19, TypeScript and Tailwind CSS
- Backend: NestJS 10 and TypeScript
- Database: PostgreSQL 16, Prisma ORM and Prisma Migrate
- Authentication: short-lived JWT access tokens + rotating HttpOnly refresh cookies
- Real-time: Socket.IO / NestJS WebSocket Gateway in the live-game phase
- Runtime: Node.js 22 LTS

## Repository
- `frontend/` — responsive Next.js application
- `backend/` — NestJS API and Prisma schema/migrations
- `infra/` — local PostgreSQL and Redis
- `docs/` — PRD, architecture, API contract, roadmap and decisions

## Local development
1. Install Node.js 22 and Docker.
2. Start PostgreSQL: `docker compose -f infra/docker-compose.yml up -d postgres`.
3. Copy `backend/.env.example` to `backend/.env` and set a unique `JWT_ACCESS_SECRET`.
4. In `backend/`: `npm install && npx prisma generate && npx prisma migrate dev && npm run start:dev`.
5. Copy `frontend/.env.example` to `frontend/.env.local`.
6. In `frontend/`: `npm install && npm run dev`.

Web: http://localhost:3000  
API: http://localhost:4000/api/v1  
OpenAPI: http://localhost:4000/api/docs  
Health: http://localhost:4000/api/v1/health

See [Development Roadmap](docs/ROADMAP.md) and [Development Guide](docs/DEVELOPMENT.md). Every phase must pass tests, lint, type checks and build before being marked complete.

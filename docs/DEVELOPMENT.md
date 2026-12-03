# Local Development Guide

## Prerequisites
- Git
- Node.js 22 LTS and npm
- Docker with Docker Compose

## Applications
- `frontend/`: Next.js web application
- `backend/`: NestJS API
- `infra/`: PostgreSQL and Redis
- `docs/`: product and engineering documentation

## Setup
1. Start infrastructure: `docker compose -f infra/docker-compose.yml up -d`
2. Configure backend: copy `backend/.env.example` to `backend/.env`.
3. Install and run API: `cd backend && npm install && npx prisma generate && npm run start:dev`
4. Configure frontend: copy `frontend/.env.example` to `frontend/.env.local`.
5. Install and run web: `cd frontend && npm install && npm run dev`.

API defaults to port 4000; web defaults to port 3000. PostgreSQL is exposed on localhost:5433 and Redis on localhost:6379.

## Quality checks
- Backend: `npm run typecheck && npm test && npm run build`
- Frontend: `npm run typecheck && npm run lint && npm run build`

## Database
Prisma schema is in `backend/prisma/schema.prisma`. Create migrations with `npx prisma migrate dev --name descriptive_name`. Never edit production data manually or commit secrets.

## Conventions
Use TypeScript for application source. Validate inbound payloads at API boundaries. Keep domain rules in testable providers/functions. Add tests for game lifecycle, timing, answer acceptance and scoring before shipping related features.

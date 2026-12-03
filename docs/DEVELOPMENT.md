# Local Development Guide

## Prerequisites
- Git
- Node.js 22 LTS and npm
- Docker with Docker Compose

## Start infrastructure
```bash
docker compose -f infra/docker-compose.yml up -d postgres
```

## Backend
```bash
cd backend
cp .env.example .env
# Set JWT_ACCESS_SECRET to a long random value.
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev
```
API: http://localhost:4000/api/v1  
OpenAPI: http://localhost:4000/api/docs  
Health: http://localhost:4000/api/v1/health

## Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Web: http://localhost:3000

## Quality checks
Backend: `npm run typecheck && npm test -- --runInBand && npm run build`  
Frontend: `npm run typecheck && npm run lint && npm run build`

## Authentication configuration
The frontend uses `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`. The backend allows the frontend origin through `FRONTEND_URL=http://localhost:3000`. Refresh tokens are stored in HttpOnly cookies; do not read them from JavaScript or place access tokens in localStorage.

## Database
Prisma schema: `backend/prisma/schema.prisma`. Create migrations with `npx prisma migrate dev --name descriptive_name`; deploy existing migrations with `npx prisma migrate deploy`. Never commit credentials or manually alter production schema.

## Conventions
Use TypeScript for application source. Validate inbound payloads at API boundaries. Keep domain rules in testable providers/functions. Add tests for normal and failure paths. Never trust client clocks, scores or claimed answer correctness.

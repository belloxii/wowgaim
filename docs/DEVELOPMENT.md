# Local Development Guide

WOWgAIm is an npm-workspaces monorepo. Run project commands from the repository root unless a task specifically requires a workspace command.

## Prerequisites
- Git
- Node.js 22 LTS and npm 10+
- Docker with Docker Compose

## First-time setup and start
```bash
git clone https://github.com/belloxii/wowgaim.git
cd wowgaim
npm install
npm run dev
```

The root npm install installs dependencies for both frontend/ and backend/ and generates Prisma Client. npm run dev creates missing local environment files, starts PostgreSQL, waits for it to be ready, applies migrations, and launches both development servers.

The setup script never overwrites existing environment files:
- backend/.env is created from backend/.env.example
- frontend/.env.local is created from frontend/.env.example

Set a strong, unique JWT_ACCESS_SECRET in backend/.env.

## Local URLs
- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- OpenAPI: http://localhost:4000/api/docs
- Health: http://localhost:4000/api/v1/health

## Root commands
```bash
npm run dev             # Start DB, migrate, run API + web
npm run setup           # Create missing local env files
npm run infra:up        # Start PostgreSQL
npm run infra:down      # Stop local infrastructure
npm run db:migrate      # Apply committed migrations
npm run db:dev          # Create/apply a development migration
npm run prisma:generate # Regenerate Prisma Client
npm run typecheck       # Type-check both workspaces
npm run lint            # Lint both workspaces
npm test                # Run backend tests
npm run build           # Build backend and frontend
npm run check           # Run all quality checks
```

## Workspace-specific commands
```bash
npm run start:dev --workspace=backend
npm run dev --workspace=frontend
npm run test --workspace=backend -- --runInBand
npm run build --workspace=frontend
```

## Authentication configuration
The frontend uses NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1. The backend allows the frontend origin through FRONTEND_URL=http://localhost:3000. Refresh tokens are stored in HttpOnly cookies; do not read them from JavaScript or place access tokens in localStorage.

## Database
Prisma schema: backend/prisma/schema.prisma. Create migrations with npm run db:dev -- --name descriptive_name (or run npx prisma migrate dev --name descriptive_name from the backend workspace). Deploy existing migrations with npm run db:migrate. Never commit credentials or manually alter production schema.

## Conventions
Use TypeScript for application source. Validate inbound payloads at API boundaries. Keep domain rules in testable providers/functions. Add tests for normal and failure paths. Never trust client clocks, scores or claimed answer correctness.

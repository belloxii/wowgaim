# WOWgAIm

**Create. Play. Compete.** — Where games become social.

WOWgAIm is a social gaming platform where anyone can create, discover, share, host and compete in interactive games and challenges. The product direction is based on the Complete PRD v1.0 and the working Base44 prototype.

## Technology
- Monorepo: npm workspaces
- Frontend: Next.js 16, React 19, TypeScript and Tailwind CSS
- Backend: NestJS 10 and TypeScript
- Database: PostgreSQL 16, Prisma ORM and Prisma Migrate
- Authentication: short-lived JWT access tokens + rotating HttpOnly refresh cookies
- Real-time: Socket.IO / NestJS WebSocket Gateway in the live-game phase
- Runtime: Node.js 22 LTS

## Repository
- frontend/ — responsive Next.js application
- backend/ — NestJS API and Prisma schema/migrations
- infra/ — local PostgreSQL and Redis
- scripts/ — local setup, database readiness and development orchestration
- docs/ — PRD, architecture, API contract, roadmap and decisions

## Run locally (from the repository root)

### Requirements
- Node.js 22 LTS and npm 10+
- Docker Desktop (or Docker Engine) with Docker Compose

### First run
```bash
git clone https://github.com/belloxii/wowgaim.git
cd wowgaim
npm install
npm run dev
```

The root install uses npm workspaces to install both applications and generate the Prisma client. The development command then:
1. Creates backend/.env and frontend/.env.local from their example files, without overwriting existing files.
2. Starts the local PostgreSQL container.
3. Waits for PostgreSQL to accept connections.
4. Applies committed Prisma migrations.
5. Starts the NestJS API and Next.js frontend together.

Open:
- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- OpenAPI: http://localhost:4000/api/docs
- Health: http://localhost:4000/api/v1/health

Set a strong, unique JWT_ACCESS_SECRET in backend/.env before using the app beyond local development. The local PostgreSQL credentials in the example file are for development only.

### Useful root commands
| Command | Purpose |
| --- | --- |
| npm run dev | Start PostgreSQL, migrate the database and run both apps |
| npm run setup | Create local environment files if missing |
| npm run infra:up | Start local PostgreSQL |
| npm run infra:down | Stop local infrastructure |
| npm run db:migrate | Apply committed migrations |
| npm run db:dev | Create/apply a development migration |
| npm run prisma:generate | Regenerate Prisma Client |
| npm run typecheck | Type-check backend and frontend |
| npm run lint | Lint both applications |
| npm test | Run backend tests |
| npm run build | Build backend and frontend |
| npm run check | Run typecheck, lint, tests and builds |

You can still run workspace-specific commands with npm run <script> --workspace=backend or npm run <script> --workspace=frontend.

See [Development Roadmap](docs/ROADMAP.md) and [Development Guide](docs/DEVELOPMENT.md). Every phase must pass tests, lint, type checks and build before being marked complete.

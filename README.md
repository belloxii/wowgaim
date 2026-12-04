# WOWgAIm

**Create. Play. Compete.**  
A social gaming platform where games become social.

WOWgAIm is a social gaming platform where people can create, discover, share, host and compete in interactive games and challenges. Creators can publish timed games, invite participants and host live sessions. Players join with a game code, answer questions and compete for leaderboard positions.

The product direction is based on the complete product requirements document and the working Base44 prototype. This repository is the TypeScript monorepo implementation.

## Core experiences

- **Create games:** build and publish timed question-based games.
- **Discover and join:** browse public games or join a session using its unique code.
- **Play together:** participate in server-authoritative game sessions with timed questions and answer reveals.
- **Host live sessions:** manage waiting rooms, scheduled starts and start-now sessions.
- **Compete:** view results, leaderboards, question reviews and achievements.
- **Build community:** follow creators, interact with games and participate in communities.
- **Moderate safely:** review reports and apply administrative moderation actions.

## Technology

- **Monorepo:** npm workspaces
- **Frontend:** Next.js 16, React 19, TypeScript and Tailwind CSS
- **Backend:** NestJS 10 and TypeScript
- **Database:** PostgreSQL 16, Prisma ORM and Prisma Migrate
- **Authentication:** short-lived JWT access tokens and rotating HttpOnly refresh cookies
- **Real-time:** Socket.IO / NestJS WebSocket Gateway
- **Runtime:** Node.js 22 LTS

## Repository structure

```text
frontend/   Next.js web application
backend/    NestJS API, Prisma schema and migrations
infra/      Local PostgreSQL and Redis infrastructure
scripts/    Local setup, database readiness and development orchestration
docs/       Product requirements, architecture, API contract, roadmap and decisions
```

## Run locally

### Requirements

- Node.js 22 LTS
- npm 10 or newer
- Docker Desktop or Docker Engine with Docker Compose

### First run

```bash
git clone https://github.com/belloxii/wowgaim.git
cd wowgaim
npm install
npm run dev
```

The root install uses npm workspaces to install both applications and generate the Prisma client. The development command then:

1. Creates missing local environment files from the example files without overwriting existing files.
2. Starts the local PostgreSQL container.
3. Waits for PostgreSQL to become ready.
4. Applies committed Prisma migrations.
5. Starts the NestJS API and Next.js frontend together.

Open the local services:

| Service | URL |
| --- | --- |
| Web application | http://localhost:3000 |
| API | http://localhost:4000/api/v1 |
| OpenAPI documentation | http://localhost:4000/api/docs |
| Health endpoint | http://localhost:4000/api/v1/health |

Set a strong, unique `JWT_ACCESS_SECRET` in `backend/.env` before using the application beyond local development. Example database credentials are for local development only.

## Root commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local infrastructure, migrate and run both applications |
| `npm run setup` | Create missing local environment files |
| `npm run infra:up` | Start PostgreSQL |
| `npm run infra:down` | Stop local infrastructure |
| `npm run db:migrate` | Apply committed Prisma migrations |
| `npm run db:dev` | Create/apply a development migration |
| `npm run prisma:generate` | Regenerate Prisma Client |
| `npm run typecheck` | Type-check frontend and backend |
| `npm run lint` | Lint both workspaces |
| `npm test` | Run backend tests |
| `npm run build` | Build frontend and backend |
| `npm run check` | Run the combined quality checks |

Workspace-specific scripts can be run with `npm run <script> --workspace=backend` or `npm run <script> --workspace=frontend`.

## Implementation status

The detailed phase-by-phase status, including outstanding verification work and launch-readiness tasks, is maintained in [docs/ROADMAP.md](docs/ROADMAP.md).

Some features are implemented but still require CI verification or real-world smoke testing. In particular, the roadmap records that the rate limiter is currently per-process and must move to a shared store before horizontal scaling. Do not treat the repository as production-ready solely because a feature is marked implemented.

## Engineering and security principles

- Keep game timing, answer correctness and scoring authoritative on the server.
- Validate authorization and game state for every state-changing request.
- Use database constraints to protect important invariants such as one answer per player per question.
- Keep refresh tokens in HttpOnly cookies; do not expose them to browser JavaScript or store them in localStorage.
- Add tests for normal, invalid, duplicate and unauthorized requests.
- Keep credentials and production data out of commits.

## Further documentation

- [Development guide](docs/DEVELOPMENT.md)
- [Development roadmap](docs/ROADMAP.md)
- [Product requirements and architecture](docs/)

## Project links

- **Repository:** [github.com/belloxii/wowgaim](https://github.com/belloxii/wowgaim)
- **Maintainer:** [Ridwan Bello](https://github.com/belloxii)
- **Portfolio:** [dev-ridwan.vercel.app](https://dev-ridwan.vercel.app/)

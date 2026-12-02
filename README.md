# WOWgAIm

**Create. Play. Compete.**  
A social gaming platform where people create, share, join and compete in interactive games.

WOWgAIm turns games into social experiences: creators publish playable challenges, players join through discovery, links, game codes or QR scans, and hosts can run live competitions on shared screens.

## Project status

The repository is being built as an independently owned monorepo. Product requirements and architecture are documented in [docs/](docs/).

- Product requirements: [docs/PRD.md](docs/PRD.md)
- Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Delivery roadmap: [docs/ROADMAP.md](docs/ROADMAP.md)
- Development guide: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- Technical decisions: [docs/decisions/](docs/decisions/)

## Planned stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Java 21, Spring Boot, Spring Security
- Database: PostgreSQL and Flyway
- Real-time: WebSocket/STOMP (live rooms, host display and leaderboards)
- Testing: Vitest/React Testing Library, JUnit 5, Spring Boot Test, Testcontainers
- Deployment: Vercel frontend; independently hosted Spring Boot API and PostgreSQL

## Repository layout

```
wowgaim/
├── docs/
│   ├── decisions/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   ├── API-CONTRACT.md
│   └── DEVELOPMENT.md
├── frontend/
├── backend/
├── infra/
└── .github/
```

## Product principles

1. Make creating a playable game fast and approachable.
2. Make joining frictionless: discover, enter a code or scan a QR.
3. Make competition fair: authoritative server-side timing, validation and scoring.
4. Make games social: creators, followers, comments, communities and sharing.
5. Make live events work: waiting rooms, host controls and big-screen mode.
6. Ship in tested increments; do not claim a feature is complete until it is implemented and verified.

## Getting started

Setup instructions will be maintained in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) as the application scaffold is added.

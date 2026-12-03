# ADR-0002: JavaScript/TypeScript technology stack

- Status: Accepted
- Date: 2026-12-03
- Supersedes: the initial Java/Spring Boot proposal.

## Decision
- Runtime and language: Node.js 22 LTS; TypeScript for frontend and backend application code.
- Frontend: Next.js App Router, React and TypeScript.
- Backend: NestJS modular monolith.
- Persistence: PostgreSQL with Prisma ORM and Prisma Migrate.
- Real-time: NestJS WebSocket Gateway using Socket.IO.
- Background work/cache: Redis and BullMQ when asynchronous workloads require them.
- Tests: Jest, Supertest and React Testing Library.
- Deployment: independently deployed frontend and API.

## Rationale
A shared TypeScript language and type system reduces context switching and enables shared API contracts and validation schemas. NestJS provides modular boundaries, dependency injection, guards, validation and WebSocket support while retaining a single deployable backend. PostgreSQL remains the source of truth.

## Constraints
- No Java, Spring Boot, Maven or JVM runtime in the application stack.
- Use TypeScript for backend and frontend source; JavaScript is acceptable for ecosystem configuration files where required.
- Never trust client-side clocks, scoring or answer correctness.
- Keep API contracts explicit and versioned.
- Avoid premature microservices.
- Pin dependencies and update them through reviewed changes.

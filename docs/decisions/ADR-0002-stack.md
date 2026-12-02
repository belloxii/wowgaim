# ADR-0002: Initial technology stack

- Status: Accepted
- Date: 2026-12-02

## Decision
- Frontend: Next.js App Router, React, TypeScript and Tailwind CSS.
- Backend: Java 21 and Spring Boot.
- Persistence: PostgreSQL with Flyway migrations.
- Real-time: Spring WebSocket; STOMP may be used for room subscriptions.
- Tests: frontend unit/component tests and backend JUnit/Spring Boot tests.
- Deployment: independently deployed frontend and API.

## Rationale
This stack supports a responsive web/PWA experience, a strongly typed server-side domain model, transactional scoring and future real-time competition. The modular monolith keeps early operations manageable.

## Constraints
- Never trust client-side scoring or clocks.
- Keep API contracts explicit and versioned.
- Avoid premature microservices.
- Pin dependency versions and update them through reviewed changes.

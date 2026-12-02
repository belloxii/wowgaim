# ADR-0001: Start with a modular monolith

- Status: Accepted
- Date: 2026-12-02

## Context
WOWgAIm needs transactional game creation, answer acceptance, scoring and result finalization, alongside social and real-time capabilities. Starting with many microservices would add deployment and operational complexity before product boundaries and traffic patterns are understood.

## Decision
Build a modular monolith in Spring Boot, organized by business capability. Keep the Next.js frontend independently deployable. Use PostgreSQL as the transactional source of truth. Use explicit application events and WebSocket event contracts for real-time updates.

## Consequences
- Easier local development, testing and transactional consistency.
- Modules can be extracted later if scale or team ownership requires it.
- Module boundaries and dependency direction must be enforced in code review.
- Real-time delivery can begin in-process and move to a shared broker when multiple backend instances are required.

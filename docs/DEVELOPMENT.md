# Local Development Guide

This guide will be updated as runnable application scaffolding is committed.

## Prerequisites
- Git
- Node.js LTS and npm
- Java 21 JDK
- Maven (or use the Maven wrapper once added)
- Docker with Docker Compose
- PostgreSQL is provided locally through Docker Compose.

## Repository structure
- frontend/: Next.js application
- backend/: Spring Boot API
- infra/: local infrastructure and deployment resources
- docs/: product and engineering documentation

## Configuration principles
- Copy example environment files to local, untracked environment files.
- Never commit API keys, JWT secrets, database passwords or production credentials.
- Use separate values for local, staging and production.
- Database schema changes must be Flyway migrations; do not rely on manual production SQL.

## Planned local startup
1. Start PostgreSQL using the Compose file in infra/.
2. Start the Spring Boot backend from backend/.
3. Start the Next.js app from frontend/.
4. Run backend tests and frontend lint/type/build checks before pushing.

Exact commands and required variables will be documented when the first runnable scaffold lands.

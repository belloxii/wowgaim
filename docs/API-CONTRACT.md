# WOWgAIm — API Contract

Base path: `/api/v1`. This contract is a resource map; OpenAPI generated from the running NestJS API is authoritative for implemented endpoints.

## Authentication (Phase 1)
- POST /auth/register — creates account, returns access token and sets an HttpOnly refresh cookie.
- POST /auth/login — accepts email or username and password.
- POST /auth/refresh — rotates the refresh cookie and returns a new access token.
- POST /auth/logout — revokes the refresh session and clears the cookie.
- GET /users/me — current authenticated profile.
- PATCH /users/me — update display name, bio and avatar URL.

Access tokens are short-lived bearer JWTs. Refresh tokens are opaque, random, stored only as SHA-256 hashes in PostgreSQL and delivered through an HttpOnly cookie. Refresh sessions rotate on use and are revoked on logout. The frontend keeps access tokens in memory rather than localStorage.

## Profiles (later extensions)
- GET /users/{username}
- POST /users/{userId}/follow
- DELETE /users/{userId}/follow

## Games
- POST /games (create draft)
- GET /games/{gameId}
- PATCH /games/{gameId} (draft only)
- POST /games/{gameId}/publish
- GET /games/code/{code}
- POST /games/join
- GET /games/{gameId}/participants
- POST /games/timing-preview

## Gameplay
- POST /games/{gameId}/host/start
- POST /games/{gameId}/host/start-immediately
- POST /games/{gameId}/answers
- GET /games/{gameId}/session
- GET /games/{gameId}/leaderboard
- GET /games/{gameId}/results/me
- GET /games/{gameId}/results

## Social and discovery
- GET /feed
- GET /games (filters: category, status, creator, sort)
- GET /search
- POST /games/{gameId}/likes
- DELETE /games/{gameId}/likes
- GET /games/{gameId}/comments
- POST /games/{gameId}/comments
- POST /games/{gameId}/reports

## Communities and notifications
- GET/POST /communities
- GET /communities/{communityId}
- POST /communities/{communityId}/join
- GET /notifications
- PATCH /notifications/{notificationId}/read

## Contract rules
- Protected resources require a valid access token.
- Creator/host commands require ownership or host authorization.
- Inputs are validated at the API boundary; unknown properties are rejected.
- Join and answer operations will be rate-limited and validated.
- Client-provided score, correctness and authoritative timestamps are ignored.
- A stable error envelope and trace identifier are added during platform hardening.
- Endpoints are versioned; breaking changes require a contract update.

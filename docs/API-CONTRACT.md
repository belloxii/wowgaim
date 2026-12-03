# WOWgAIm — API Contract

Base path: /api/v1. OpenAPI generated from the running NestJS API is authoritative for implemented endpoints.

## Authentication
- POST /auth/register — create account and set refresh cookie.
- POST /auth/login — sign in by email or username.
- POST /auth/refresh — rotate refresh cookie.
- POST /auth/logout — revoke refresh session.
- GET/PATCH /users/me — read/update current profile.

## Game creation (Phase 2)
All game-creation endpoints require a valid access token.
- POST /games — create an owned DRAFT.
- GET /games/mine — list the current creator's games.
- GET /games/{gameId} — retrieve a game only when owned by the current creator.
- PATCH /games/{gameId} — replace draft details and question set. Published games are immutable.
- POST /games/{gameId}/publish — publish a complete game and assign a unique six-character code.
- POST /games/timing-preview — preview deterministic timing allocation.

## Discovery and joining (Phase 3)
- GET /games/discover?q={query}&category={category}&sort={newest|popular} — public published-game feed.
- GET /games/code/{code} — public game details and waiting-room roster; answer correctness is excluded.
- POST /games/code/{code}/join — authenticated, idempotent join; one participant per user/game.
- Share route: /join/{code}. Players sign in before joining.

## Later game lifecycle and gameplay
- GET /games/{gameId}/participants
- POST /games/{gameId}/host/start
- POST /games/{gameId}/host/start-immediately
- POST /games/{gameId}/answers
- GET /games/{gameId}/session
- GET /games/{gameId}/leaderboard
- GET /games/{gameId}/results/me
- GET /games/{gameId}/results

## Later social features
- GET /search
- POST/DELETE /games/{gameId}/likes
- GET/POST /games/{gameId}/comments

## Contract rules
- Protected resources require a valid access token.
- Creator/host commands require ownership or host authorization.
- Inputs are validated at the API boundary; unknown properties are rejected.
- Client-provided scores, correctness and authoritative timestamps are never trusted.

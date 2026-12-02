# WOWgAIm — Initial API Contract

Base path: /api/v1. This document defines the resource map, not a claim that every endpoint is implemented. OpenAPI generated from the running backend becomes authoritative as endpoints are delivered.

## Identity
- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- POST /auth/logout
- GET /users/me

## Profiles
- GET /users/{username}
- PATCH /users/me
- POST /users/{userId}/follow
- DELETE /users/{userId}/follow

## Games
- POST /games (create draft)
- GET /games/{gameId}
- PATCH /games/{gameId} (draft only)
- POST /games/{gameId}/publish
- GET /games/code/{code}
- POST /games/join (code-based join)
- GET /games/{gameId}/participants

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

## Communities and notifications (later phase)
- GET/POST /communities
- GET /communities/{communityId}
- POST /communities/{communityId}/join
- GET /notifications
- PATCH /notifications/{notificationId}/read

## WebSocket event families
- room: participant arrival/departure and room snapshot
- game: countdown, start, question open/close and answer reveal
- leaderboard: updated rankings
- results: game completion and finalization

## Contract rules
- All protected resources require authentication.
- Creator and host commands require ownership/host authorization.
- Join and answer operations are rate-limited and validated.
- Client-provided score, correctness and authoritative timestamps are ignored.
- Error responses use a stable code and trace identifier.
- Endpoints are versioned; breaking changes require a contract update.

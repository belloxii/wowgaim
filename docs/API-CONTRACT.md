# WOWgAIm — API Contract

Base path: `/api/v1`. OpenAPI generated from the running NestJS API is authoritative for implemented endpoints.

## Authentication
- POST /auth/register — create account and set refresh cookie.
- POST /auth/login — sign in by email or username.
- POST /auth/refresh — rotate refresh cookie.
- POST /auth/logout — revoke refresh session.
- GET/PATCH /users/me — read/update current profile.

## Game creation (Phase 2)
All game-creation endpoints require a valid access token.
- POST /games — create an owned DRAFT. Accepts title, description, category, format, questionCount, totalDurationSeconds and optional questions.
- GET /games/mine — list the current creator's games.
- GET /games/{gameId} — retrieve a game only when owned by the current creator.
- PATCH /games/{gameId} — replace draft details and question set. Published games are immutable.
- POST /games/{gameId}/publish — publish only when the exact requested question count is complete and each question has four non-empty options and exactly one correct answer. Returns a unique six-character game code.
- POST /games/timing-preview — preview deterministic timing allocation.

Formats: QUIZ, QUICK_FIRE, IMAGE_CHALLENGE, EMOJI_GUESS. Quick Fire requires exactly one question. Question count is 1–100; total duration is 1–7200 seconds and must allow at least one second per question. Remainder seconds are assigned to earliest questions.

## Later game lifecycle and gameplay
- GET /games/{gameId}/participants
- POST /games/{gameId}/host/start
- POST /games/{gameId}/host/start-immediately
- POST /games/{gameId}/answers
- GET /games/{gameId}/session
- GET /games/{gameId}/leaderboard
- GET /games/{gameId}/results/me
- GET /games/{gameId}/results

## Social and discovery (later phases)
- GET /feed
- GET /games (filters: category, status, creator, sort)
- GET /search
- POST/DELETE /games/{gameId}/likes
- GET/POST /games/{gameId}/comments

## Contract rules
- Protected resources require a valid access token.
- Creator/host commands require ownership or host authorization.
- Inputs are validated at the API boundary; unknown properties are rejected.
- Client-provided scores, correctness and authoritative timestamps are never trusted.

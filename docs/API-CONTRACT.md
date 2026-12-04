# WOWgAIm — API Contract

Base path: /api/v1. OpenAPI generated from the running NestJS API is authoritative for implemented endpoints.

## Authentication
- POST /auth/register — create account and set refresh cookie.
- POST /auth/login — sign in by email or username.
- POST /auth/refresh — rotate refresh cookie.
- POST /auth/logout — revoke refresh session.
- GET/PATCH /users/me — read/update current profile.

## Game creation (Phase 2)
- POST /games — create an owned DRAFT.
- GET /games/mine — list the current creator's games.
- GET /games/{gameId} — retrieve a game only when owned by the current creator.
- PATCH /games/{gameId} — update a draft and its question set.
- POST /games/{gameId}/publish — publish a complete game and assign a unique six-character code.
- POST /games/timing-preview — preview deterministic timing allocation.

## Discovery and joining (Phase 3)
- GET /games/discover?q={query}&category={category}&sort={newest|popular} — public published-game feed.
- GET /games/code/{code} — public game details and waiting-room roster; answer correctness is excluded.
- POST /games/code/{code}/join — authenticated, idempotent join.
- Share route: /join/{code}.

## Gameplay (Phase 4)
All endpoints below require an access token.
- POST /games/{gameId}/start — creator starts immediately or schedules a start with `{ scheduledStartAt }` (ISO-8601, within 24 hours); returns the authoritative session snapshot.
- POST /games/{gameId}/start-now — host-only override that ignores a scheduled countdown after explicit confirmation.
- GET /games/{gameId}/session — player or host retrieves the current authoritative session snapshot.
- POST /games/{gameId}/answers — submit { questionId, selectedOptionId } for the active question.
- Session snapshots report COUNTDOWN, QUESTION, REVEAL or COMPLETED. Countdown snapshots expose the server start timestamp and remaining time. Reveal includes the correct answer and the player's own answer.
- Correct answers award 1,000 points. Response time is recorded by the server. Each player can submit once per question.

## Results and competition (Phase 5)
- GET /games/{gameId}/leaderboard — final ranked leaderboard for a participant or host.
- GET /games/{gameId}/results — final leaderboard, current player's summary and question-by-question review; hosts receive the leaderboard.
- Rankings sort by score descending, cumulative response time ascending, join time ascending, then participant ID for deterministic ordering. Quick Fire uses the same score/time ordering, so the fastest correct answer wins.
- Completion grants 25 participation XP + 10 XP per correct answer + 50 XP to a winner. Awards are finalized once per game session.
- Achievements currently include First Game, First Win and Perfect Game.

## Live hosting and big-screen mode (Phase 6)
- Socket.IO namespace `/live`; clients authenticate with their short-lived access token in the handshake and join a room using `{ code }`.
- `game:updated` broadcasts roster, session-start, answer-submitted and completion notifications. Events contain no answer correctness or score authority; clients refetch the protected session snapshot.
- GET `/games/{gameId}/live-leaderboard` — host-only interim ranking derived from server-recorded answers.
- `/live/{code}` — host display with join QR, waiting-room roster, current game state and live leaderboard.

## Social and communities (Phase 7)
All routes require an access token except comment listing.
- POST/DELETE /users/{userId}/follow — follow/unfollow a creator; self-follow is rejected.
- POST/DELETE /games/{gameId}/likes — idempotent like/unlike for published games.
- GET/POST /games/{gameId}/comments — latest 50 comments; create comments of 1–1,000 characters.
- GET/POST /communities — list or create communities (creator becomes owner).
- GET /communities/{slug} — details, membership and shared games.
- POST/DELETE /communities/{slug}/join — join/leave; owner cannot leave.
- POST /communities/{slug}/games/{gameId} — share a published game you created into a community you joined.
- POST /reports — report a user, game, comment or community; Phase 9 adds review tools.

## Notifications and search (Phase 8)
All endpoints require an access token.
- GET /notifications — latest 50 notifications and unread count for the current user.
- PATCH /notifications/{id}/read — mark one owned notification as read.
- POST /notifications/read-all — mark all current-user notifications as read.
- GET /search?q={query} — unified search across public creators, published games and communities; query must contain 2–80 characters and each category returns up to eight results.
- Notification events are generated for new followers, first-time game likes, game comments, new community members and games shared into communities. Self-notifications are suppressed.
- Notification reads and counts are scoped to the authenticated recipient.

## Contract rules
- Protected resources require a valid access token.
- Creator/host commands require ownership or host authorization.
- Inputs are validated at the API boundary; unknown properties are rejected.
- Client-provided scores, correctness and authoritative timestamps are never trusted.

 
## Phase 9 — Moderation and administration

All administration endpoints require a valid access token and a database-confirmed ADMIN role. A hidden frontend link is not an authorization boundary.

- `GET /admin/overview` — platform user, game and report counts.
- `GET /admin/reports?status=OPEN|REVIEWING|RESOLVED|DISMISSED` — oldest-first report queue (up to 100).
- `PATCH /admin/reports/:id` — update report status.
- `POST /admin/users/:id/suspend` — suspend a non-admin account, record reason and revoke its refresh sessions.
- `POST /admin/users/:id/reinstate` — reinstate a suspended account.
- `POST /admin/games/:id/suspend` — suspend a published game.
- `GET /admin/audit` — latest 100 privileged moderation events.

Report creation validates that the target exists and prevents duplicate open reports by the same reporter. Suspended accounts cannot sign in, refresh or use access tokens. Baseline API limits are 10 requests/minute per IP and route for login/register/refresh, and 120 requests/minute per IP for other API traffic. The initial limiter is process-local; production horizontal scaling requires a shared Redis-backed store.

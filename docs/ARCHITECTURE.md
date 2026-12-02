# WOWgAIm — System Architecture

## 1. Architecture approach

Use a modular monolith for the initial product. Keep frontend and backend independently deployable in one repository. Split into services only when measured scale or team boundaries justify it.

## 2. Repository topology

```
wowgaim/
├── docs/
│   └── decisions/
├── frontend/                 # Next.js web application
├── backend/                  # Spring Boot REST + WebSocket API
├── infra/                    # deployment and local infrastructure
├── .github/workflows/        # CI
├── .gitignore
└── README.md
```

## 3. Frontend

- Next.js App Router, React and TypeScript.
- Tailwind CSS and reusable accessible components.
- Route groups for public, authenticated, creator, player, host and admin experiences.
- Server components for read-heavy pages where appropriate; client components for interactive game experiences.
- Typed API client and centralized auth/session handling.
- WebSocket client for waiting room, live game, host display and leaderboard events.
- Do not calculate authoritative scores or game deadlines in the browser.

Suggested frontend modules:
- app-shell and navigation
- auth
- profiles
- discovery/feed
- games/builder
- games/player
- games/host
- results
- leaderboard
- communities
- notifications
- admin
- shared UI and API client

## 4. Backend

Spring Boot modular monolith, organized by business capability:
- identity: users, credentials, sessions and authorization
- profiles: public profile and follows
- games: game metadata, builder, publication and lifecycle
- questions: question content and answer configuration
- gameplay: participants, answer submissions and attempts
- competition: scoring, ranking and finalization
- realtime: WebSocket authentication, room subscriptions and event publishing
- social: likes, comments, reposts and reports
- communities: communities and membership
- rewards: XP, streaks and achievements
- notifications: in-app notifications
- moderation: reports and admin actions

Use package-by-feature rather than a single global controller/service/repository folder.

## 5. Data storage

PostgreSQL is the source of truth. Flyway manages schema evolution.

Core entities (initial logical model):
- User, UserCredential, UserProfile
- Follow
- Game, GameQuestion, GameOption, GameRuleSnapshot
- GameParticipant, AnswerSubmission, GameResult
- GameLike, GameComment, GameShare
- Achievement, UserAchievement, XPTransaction
- Community, CommunityMember
- Notification, Report, ModerationAction, AuditEvent

Use UUID identifiers internally. Use a unique short public game code for joining. Never use sequential database IDs as public access tokens.

Store timestamps as UTC instants. Store the game's display timezone separately when scheduling. Use database constraints for uniqueness and referential integrity.

## 6. Game timing and scoring invariants

- Server owns scheduled start, actual start, question deadlines and game deadline.
- Persist start/deadline timestamps; clients display a derived countdown.
- Question allocation is initially total duration divided by question count. Use integer seconds; distribute remainder to earliest questions.
- At game start, snapshot the question order, timing, scoring and rules.
- Answer acceptance is atomic and idempotent per participant/question.
- Reject submissions received after the authoritative deadline.
- Record server received-at time and accepted answer state.
- Reveal windows are coordinated by the server and do not extend answer deadlines.
- Score and rank are calculated by backend code from persisted accepted answers.
- Rank by correct count descending, then elapsed/answer time ascending as configured.
- Finalization is idempotent.

## 7. Real-time architecture

Use Spring WebSocket with STOMP or a small authenticated WebSocket protocol. Initial events:
- PLAYER_JOINED / PLAYER_LEFT
- ROOM_SNAPSHOT
- GAME_COUNTDOWN
- GAME_STARTED
- QUESTION_OPENED
- ANSWER_ACCEPTED
- QUESTION_CLOSED
- ANSWER_REVEAL
- LEADERBOARD_UPDATED
- GAME_COMPLETED
- RESULTS_FINALIZED

REST remains the command/query interface for operations that do not need a persistent stream. WebSocket is for server-published state changes. Clients must recover using a REST snapshot after reconnect.

For initial single-instance deployment, in-process event publishing is acceptable. If multiple backend instances are introduced, use Redis pub/sub or another shared event broker.

## 8. Security

- Spring Security with secure password hashing.
- Short-lived access credentials and a considered refresh/session strategy.
- Authorization for creator, participant, host and admin operations.
- Validate WebSocket handshake and authorize subscriptions.
- Never broadcast private player answers to other players.
- Public host display receives only safe display data.
- Rate limit login, join attempts, comments and answer submissions.
- Sanitize user-generated text and validate uploaded files.
- Audit administrative actions and lifecycle overrides.

## 9. API conventions

- REST base path: /api/v1
- JSON request and response bodies.
- Consistent error envelope with machine-readable code, safe message and trace ID.
- Cursor pagination for feeds and comments; bounded page pagination where simpler.
- OpenAPI documentation generated from backend contracts.
- WebSocket topics are authorized and scoped to a game.

See [API-CONTRACT.md](API-CONTRACT.md) for the initial resource map.

## 10. Deployment topology

- Next.js frontend on Vercel or equivalent.
- Spring Boot API on a managed container/VM platform.
- Managed PostgreSQL.
- Object storage for uploaded media.
- TLS for all public traffic.
- CI runs frontend checks and backend tests.
- Separate development, staging and production configuration.
- Secrets managed outside Git.

## 11. Architectural decision

Start with a modular monolith and a single relational database. Keep real-time event contracts explicit so a message broker can be introduced later without rewriting gameplay domain logic.

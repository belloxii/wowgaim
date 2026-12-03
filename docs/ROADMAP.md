# WOWgAIm — Development Roadmap

This roadmap follows the Complete PRD v1.0 and the observed Base44 prototype. The first release prioritizes a reliable create → share → play → results loop. Advanced real-time multiplayer, communities, chat, AI generation and monetization are staged capabilities.

## Phase 1 — Platform foundation, identity and application shell
- [x] Standardize the repository on TypeScript/JavaScript.
- [x] Establish Next.js frontend and NestJS API.
- [x] Add PostgreSQL, Prisma schema and migration workflow.
- [x] Add CI checks and environment examples.
- [ ] Registration, login, logout and refresh-session rotation.
- [ ] Current-user endpoint and profile update.
- [ ] Responsive authenticated app shell reflecting Base44 navigation and dark/neon-lime visual language.
- [ ] API validation, authentication boundaries and baseline tests.

**Exit:** a clean setup runs web, API and database; a user can register, sign in, refresh a session, update a profile and sign out; backend and frontend checks pass.

## Phase 2 — Game creation and publication
- Three-step builder: Details → Questions → Publish.
- Support Quick Fire, Quiz, Image Challenge and Emoji Guess.
- Choose question count and total duration before authoring questions.
- Allocate integer question timers; distribute remainder seconds to earliest questions.
- Edit, add, remove and reorder questions; select correct answers and explanations.
- Validate questions and preview rules before publishing.
- Generate public game code, share URL and QR code.
- AI question drafting remains optional and creator-reviewed.

**Exit:** creator can publish a valid game and retrieve its public details.

## Phase 3 — Joining, waiting room and gameplay
- Join by code, direct link and QR.
- Waiting room with game details, host, code, QR and player list.
- Server-authoritative scheduled start and host immediate-start confirmation.
- Gameplay, timers, answer submission, duplicate prevention and deadline enforcement.
- Reconnect and state resynchronization.
- Brief server-controlled answer reveal between questions.

**Exit:** multiple test users can complete a game under server-authoritative rules.

## Phase 4 — Results, competition and big-screen host mode
- Dedicated responsive host display for waiting room, question, reveal and completion.
- Server-calculated score, winner rules and rankings.
- Result summary and question-by-question review.
- XP, levels, streaks and achievements.
- Game and global leaderboard foundations.

**Exit:** event host can run a complete game on a shared display and players receive reproducible results.

## Phase 5 — Social feed and discovery
- Feed tabs: For You, Following, Trending, Live and Upcoming.
- Categories, search and game discovery.
- Creator profiles, follow/unfollow and hosted games.
- Likes, comments, reports and social sharing.
- Shareable result cards and basic notifications.

**Exit:** players can discover a game, play, follow/share the creator and return through social discovery.

## Phase 6 — Scheduled and live experiences
- Scheduled games, registration windows and capacity limits.
- Live rooms, Socket.IO events and live leaderboard updates.
- Host controls, reconnect handling and big-screen polish.
- Chat and richer live formats.

**Exit:** hosts can reliably run a live event with multiple connected players.

## Phase 7 — Communities and platform operations
- Community creation, discovery, membership and roles.
- Community feeds, games and leaderboards.
- Admin dashboard, reports, user/game moderation and audit logs.

**Exit:** community and moderation operations are usable.

## Phase 8 — AI and advanced game formats
- Prompt-based AI game generation with creator review.
- Question-bank generation from PDF, Word, notes and presentations.
- Teams, tournaments, elimination, best-answer and community-vote formats.
- AI-assisted moderation and recommendations.

**Exit:** creators can safely use AI-assisted workflows and advanced game formats.

## Phase 9 — Security, reliability and public pilot
- Anti-cheat, abuse/rate-limit tests, suspicious activity detection and auditability.
- Load, reconnect, accessibility and responsive QA.
- Backup/restore, observability and operational runbooks.
- Legal pages, privacy controls, support and production deployment.
- Pilot with founding hosts in Ilorin/Nigeria.

**Exit:** no unresolved critical/high severity defects and pilot release checklist signed off.

## Phase 10 — Events, brands and monetization
- Event mode, sponsor branding and event analytics.
- Business/brand dashboards and creator analytics.
- Sponsored games and campaign measurement.
- Wallet, monetary prizes and withdrawals only after separate legal, regulatory and payment-provider review.

**Exit:** monetization capabilities are released only with compliant funding, ledger, settlement and dispute processes.

## Definition of done
1. Acceptance criteria and edge cases met.
2. Backend/frontend tests, lint, type checks and builds pass.
3. No secrets or local-only credentials committed.
4. API and product documentation updated.
5. Changes pushed with a clear commit message.
6. No feature is called complete until verified in a running environment.

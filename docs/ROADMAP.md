# WOWgAIm — Delivery Roadmap

The roadmap is dependency-driven. Each phase ends with tests, documentation updates and a reviewable GitHub commit. Do not start a dependent phase while critical tests in the previous phase are failing.

## Phase 0 — Product and engineering foundation
- [x] Establish product vision and initial requirements.
- [x] Document architecture and delivery phases.
- [ ] Add repository conventions, CI and environment examples.
- [ ] Create frontend and backend runnable skeletons.
- [ ] Add local PostgreSQL development setup.
- [ ] Add health checks and baseline tests.

**Exit:** clean clone can run frontend and backend locally; CI is green.

## Phase 1 — Identity, profiles and application shell
- Registration, login, logout and current-user endpoint.
- Secure password storage and authorization.
- User profile and username uniqueness.
- Responsive navigation and WOWgAIm visual system.
- Protected route behaviour and API error handling.

**Exit:** a user can register, sign in, maintain a profile and navigate the app.

## Phase 2 — Game creation and publication
- Three-step builder: Details → Questions → Publish.
- Select question count and total duration before authoring questions.
- Automatic per-question time allocation with remainder distribution.
- Four-option multiple-choice questions, correct answer and explanation.
- Add/remove/reorder questions and validate question count.
- Preview, publish, public game code and share URL.
- AI question drafting behind a provider abstraction; creator review required.

**Exit:** creator can publish a valid game and retrieve its public game details.

## Phase 3 — Joining, waiting room and gameplay
- Prominent Join game entry point.
- Manual code entry, direct link and QR route.
- Waiting room with live participant list.
- Scheduled countdown and confirmed immediate-start override.
- Server-controlled question/game timers.
- Answer submission, duplicate prevention and deadline enforcement.
- Brief answer reveal and automatic next question.
- Reconnect and state resynchronization.

**Exit:** multiple test users can complete a game under server-authoritative rules.

## Phase 4 — Host display, leaderboard and results
- Dedicated responsive big-screen mode.
- Live player arrivals and leaderboard updates.
- Host start/pause/end controls as permitted by lifecycle.
- Provisional and final ranking.
- Results summary, achievements and question review.
- Shareable result card.

**Exit:** event host can run a complete game on a shared display and players receive reproducible results.

## Phase 5 — Social discovery and creator growth
- Home feed and categories.
- Search games and creators.
- Creator profiles and follow.
- Likes, comments, reposts and reporting.
- Share links and QR codes.
- Basic notifications.

**Exit:** players can discover a game, play it and follow/share the creator.

## Phase 6 — Communities and platform operations
- Community creation, discovery, membership and roles.
- Community feed and community games.
- Admin dashboard, user/game moderation and report queue.
- Audit logs and operational metrics.

**Exit:** basic community and moderation operations are usable.

## Phase 7 — Hardening and public pilot
- Security review and abuse/rate-limit tests.
- Load and reconnect tests for game rooms.
- Accessibility and responsive QA.
- Backup/restore and production observability.
- Terms, privacy, community rules and support flows.
- Staging and production deployment.
- Pilot with a small group of creators and event hosts.

**Exit:** release checklist signed off; no unresolved critical/high severity defects.

## Later releases (not MVP blockers)
- Teams, tournaments, elimination and richer live formats.
- AI ingestion from PDFs, Word documents, slides and notes.
- Creator analytics and verified organizations.
- Sponsored campaigns and event packages.
- School/organization experiences.
- Monetary prizes, wallet and withdrawals only after legal and payment compliance review.

## Definition of done for every phase
1. Acceptance criteria met.
2. Backend and frontend tests pass.
3. Lint, type checks and build pass.
4. No secrets or local-only configuration committed.
5. API and product documentation updated.
6. Changes pushed to the repository with a clear commit message.

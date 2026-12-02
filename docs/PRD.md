# WOWgAIm — Product Requirements Document

**Product:** WOWgAIm  
**Positioning:** Create. Play. Compete.  
**Product concept:** Where games become social.  
**Status:** Baseline product specification  
**Audience:** Product, design, engineering, QA and operations

## 1. Vision

WOWgAIm is a social gaming and interactive challenge platform. People create games, share them as social posts, invite others to play, compete individually or in groups, follow creators and participate in communities. It is not limited to conventional quizzes: games are the interaction format that brings people together.

The initial launch should prioritize accessible, shareable games and dependable competitive gameplay. Advanced real-time formats, community systems and monetization can follow in staged releases.

## 2. Goals and success measures

### Product goals
- Let a creator publish a playable game without technical knowledge.
- Let a player join quickly through the feed, a direct link, a short game code or QR.
- Provide fair, transparent scoring and results.
- Support physical events through a waiting room and big-screen host display.
- Turn gameplay into social discovery, creator follows and repeat participation.

### North-star metric
Meaningful game participations per active user.

### Supporting metrics
- New-user activation: first game joined and completed.
- Creator activation: first game published and shared.
- Game starts, completion rate and repeat plays.
- Join conversion from feed, link, code and QR.
- Average participants per game.
- D1/D7/D30 retention.
- Shares, follows and community joins resulting from games.
- Host return rate and games hosted per creator.

## 3. Audiences and roles

- **Player:** discovers and joins games, answers questions, sees results and follows creators.
- **Creator/host:** creates, publishes, schedules and hosts games.
- **Community member/moderator:** participates in community games and helps maintain standards.
- **Organization/brand:** later creates sponsored experiences and event games.
- **Administrator/moderator:** manages users, games, reports, categories and platform health.

A user may be both a player and creator. Authorization must be role- and resource-based, not based only on UI visibility.

## 4. MVP game formats

1. **Quiz:** multiple questions with one or more supported answer types; initial implementation is multiple choice.
2. **Quick Fire:** a short single-question competition.
3. **Image Challenge:** questions or prompts that include an image.
4. **Emoji Guess:** identify a title, person, phrase or concept from emoji clues.

The domain model should allow additional formats without redesigning the game lifecycle.

## 5. Main user journeys

### 5.1 Account and profile
- Register and sign in.
- Maintain username, display name, avatar and bio.
- View creator profile, hosted games and achievements.
- Follow/unfollow creators.
- Support account settings, privacy and sign-out.

### 5.2 Discover games
- Home feed with For You, Following, Trending, Live and Upcoming views.
- Browse categories such as Football, Music, Nollywood, Tech, Brain Games, Campus, Naija Culture, Movies and Trivia.
- Search games, creators and communities.
- Game cards show creator, title, category, format, question count, duration, status, player count and prize/reward when applicable.

### 5.3 Create a game
Preserve the observed three-step builder: **Details → Questions → Publish**.

**Details**
- Title, description, category, game format, cover/media and optional community.
- Set total question count before entering the question editor.
- Set total game duration.
- Configure start behaviour and winner/scoring rule.
- Validate required fields and sensible limits.

**Question setup**
- Creator chooses the intended question count before creating questions.
- The system allocates question time from total game duration divided by question count.
- Example: 10 questions over 300 seconds gives 30 seconds per question.
- For a non-even division, distribute remainder seconds across the earliest questions. Example: 100 seconds / 3 questions = 34, 33, 33 seconds.
- Show the allocation clearly and recalculate when count or total duration changes.
- Support question text, four editable answer options, correct answer selection, optional explanation, optional image and per-question timer.
- Add, remove and reorder questions.
- AI-assisted question drafting may be offered; generated content must be reviewed and explicitly accepted by the creator.
- Publishing is blocked until the required number of valid questions exists and every question has a valid answer configuration.

**Publish**
- Show a final preview: title, description, format, category, number of questions, total duration, per-question timing and winner rule.
- Explain irreversible fields and game integrity rules before publication.
- On publish, create a unique human-readable game code and shareable URL, plus a QR code.
- Published/live competitive rules and questions are immutable once play begins.

### 5.4 Join a game
- Add a prominent **Join game** action to primary navigation and home.
- Join screen offers manual game-code entry and QR scanning using a device camera.
- Validate code and explain invalid, expired, private, full, scheduled and completed states.
- A valid code opens the waiting room or gameplay screen according to game state.
- Direct links and QR codes resolve to the same game entry flow.
- Do not expose answers or private game data to unauthenticated or unauthorized clients.

### 5.5 Waiting room and scheduled start
- Show game title, host, start status, countdown where relevant, game code and QR.
- Show usernames as players join; update without page refresh.
- Host can start immediately or allow scheduled countdown to finish.
- If the game has a future countdown and host selects Start now, ask for confirmation:
  - Start immediately: ignore remaining countdown and start now.
  - Keep countdown: retain the scheduled start.
  - Cancel: close confirmation without changing state.
- Manual start must be authorized and executed by the server; clients must not independently start clocks.
- Host does not join as a player by default.

### 5.6 Gameplay
- One attempt per player for a competitive run unless a game explicitly defines otherwise.
- Show current question, progress, question timer and overall game timer.
- Overall game deadline is authoritative and closes answers for all players when reached.
- Validate submissions on the server, timestamp them and prevent duplicate submissions.
- Do not trust client clocks, scores or claimed answer correctness.
- Handle refresh, temporary disconnect and reconnect without granting extra attempts.
- Faster correct answers may earn more points where the selected scoring rule specifies it.

### 5.7 Answer reveal between questions
After a question closes, briefly reveal:
- Correct answer.
- Player's selected answer, where applicable.
- Correct/incorrect/unanswered status.
- Points earned for that question.
- Optional creator-provided explanation.

Then automatically continue after a short configured reveal interval. The host big-screen display should show the same reveal. Reveal timing must be consistent and server-controlled so players do not gain an unfair advantage. Game modes may configure reveal duration; provide a sensible default.

### 5.8 Scoring and ranking
Default multi-question ranking:
1. Higher number of correct answers.
2. Faster total completion/answer time as tie-breaker.

The selected winner rule must be disclosed before play. Store enough server-side answer and timing data to reproduce the final score. Scoring rules are versioned or snapshotted at publication.

### 5.9 Big-screen host mode
A dedicated host display is designed for classrooms, conferences, campuses, events and shared screens.

- Waiting room: game title, game code, QR and live list of joined usernames.
- New players appear in real time.
- During play: question number/progress, prompt or approved media, timers and status.
- During answer reveal: correct answer and explanation.
- Live leaderboard: rankings update as validated answers arrive.
- Completion: final leaderboard and winner.
- Large typography, high contrast and responsive layouts for TV/projectors.
- Host controls are separate from the public display and protected by host authorization.

### 5.10 Results
The result experience includes:
- Score, placement, correct answers, completion time and rank.
- XP, streak and achievements earned.
- Question-by-question review with correct answer, player's answer and explanation.
- Unanswered questions clearly identified.
- Return to leaderboard and home.
- Shareable result card and social sharing.
- Distinguish provisional results from final results while a game remains open or result processing is pending.

### 5.11 Social features
- Creator profiles and follow/unfollow.
- Game likes, comments, repost/share and reporting.
- Share game link and QR.
- Social sharing links, initially WhatsApp plus copy link; other platforms can follow.
- Feed entries connect game activity to creator profiles.

### 5.12 Communities
- Discover and join communities.
- Community profile, feed, games, members and community leaderboard.
- Community membership roles and moderation.
- Examples: Football Fans, Tech Nigeria, Brain Games, Afrobeats, University Students, Naija Games and Nollywood.

### 5.13 Leaderboards and gamification
- Global, friends, community and category leaderboards.
- Daily, weekly and monthly periods as later scope.
- XP for meaningful activity, levels, streaks and achievements.
- Example achievements: First Game, First Win, Perfect Game, Speed Demon, 5-Game Streak, Top 10, First Game Hosted and Community Champion.
- Prevent easy XP farming and make reward rules transparent.

### 5.14 Notifications
- Game starting, creator published, result/winner, follow, comment, community event and reward notifications.
- In-app notification center first; email/push can follow.

### 5.15 Administration and moderation
- Admin dashboard: users, games, participation, reports and platform activity.
- User search, inspect, restrict, suspend and verify.
- Inspect, suspend or cancel games.
- Report queue with pending/resolved/escalated states.
- Manage categories and moderation actions.
- Record audit events for privileged actions.

## 6. Game lifecycle and state model

Expected states:
- DRAFT
- SCHEDULED
- REGISTRATION_OPEN / WAITING
- LIVE
- PROCESSING_RESULTS
- COMPLETED
- CANCELLED
- SUSPENDED
- DISPUTED

Transitions must be validated centrally by the backend. The frontend renders state and sends authorized commands; it does not own lifecycle truth.

## 7. Non-functional requirements

### Security and privacy
- Secure password hashing and session/token handling.
- Authorization checks on every protected resource and host action.
- Request validation, output encoding and rate limiting.
- Secure media upload validation and size limits.
- Audit logs for sensitive and administrative actions.
- Privacy controls, blocking/reporting, account deletion and data export policy.
- Secrets only in environment variables/secret managers; never commit credentials.

### Reliability and performance
- Server-authoritative timers and scoring.
- Idempotent answer submission and lifecycle commands.
- Reconnect support and snapshot resynchronization.
- Database transactions for answer acceptance and finalization.
- Pagination for feeds, comments and leaderboards.
- Observability: structured logs, health endpoints and error reporting.

### Accessibility and usability
- Responsive mobile-first design.
- Keyboard access and visible focus.
- Semantic controls and labels.
- Sufficient contrast and reduced-motion support.
- Big-screen typography and touch-friendly player controls.

## 8. Scope boundaries

### MVP / first launch
Authentication, profiles, feed/discovery, creator game builder, multiple-choice gameplay, join by code/link/QR, waiting room, scheduled/manual start, server-side scoring, answer reveals, results, leaderboard, big-screen mode, basic social interactions, notifications, admin moderation and deployment.

### Subsequent releases
Communities and richer chat; advanced live formats; teams and tournaments; AI document ingestion and generation; creator analytics; event/sponsor mode; organization/school features; wallet and monetary prizes.

### Explicitly deferred
Real-money wallets, cash withdrawals, paid entry and monetary prize distribution are not part of the initial launch. These require separate legal, regulatory, payment-provider, fraud and operational review, especially for Nigeria.

## 9. Acceptance principles

A feature is complete only when:
- Requirements and edge cases are documented.
- Backend authorization and validation exist where relevant.
- Automated tests cover normal and failure paths.
- UI works on mobile and desktop.
- Loading, empty, error and success states are implemented.
- No critical console or server errors remain.
- Documentation and environment examples are updated.
- The feature has been verified in a running environment.

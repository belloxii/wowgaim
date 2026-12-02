# ADR-0003: Server-authoritative game timing and scoring

- Status: Accepted
- Date: 2026-12-02

## Context
Competitive games must remain fair across devices, network latency and the big-screen host display. Browser clocks and client-calculated scores can be manipulated or drift.

## Decision
The backend owns scheduled start, actual start, question deadlines, overall game deadline, answer acceptance, correctness, score and final ranking. Clients render server-provided timestamps and state. Every accepted answer records server receipt time. Answer submission is idempotent per player/question.

Question durations are derived from total game duration and configured question count. Integer remainder seconds are distributed to the earliest questions. The resulting timing is snapshotted at publication.

After each question closes, the server publishes an answer-reveal event and controls the reveal interval before opening the next question.

## Consequences
- Requires reliable server scheduling and reconnect snapshots.
- Clients must not advance game state independently.
- Scoring can be reproduced from persisted submissions and the published rule snapshot.
- Automated tests must cover boundary times, duplicate submissions and simultaneous submissions.

CREATE TYPE "GameSessionStatus" AS ENUM ('ACTIVE', 'COMPLETED');
CREATE TABLE "GameSession" (
  "id" UUID NOT NULL,
  "gameId" UUID NOT NULL,
  "status" "GameSessionStatus" NOT NULL DEFAULT 'ACTIVE',
  "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "GameSession_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameSession_gameId_key" ON "GameSession"("gameId");
ALTER TABLE "GameSession" ADD CONSTRAINT "GameSession_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "GameAnswerSubmission" (
  "id" UUID NOT NULL,
  "sessionId" UUID NOT NULL,
  "participantId" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "selectedOptionId" UUID NOT NULL,
  "isCorrect" BOOLEAN NOT NULL,
  "points" INTEGER NOT NULL DEFAULT 0,
  "responseTimeMs" INTEGER NOT NULL,
  "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameAnswerSubmission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameAnswerSubmission_sessionId_participantId_questionId_key" ON "GameAnswerSubmission"("sessionId", "participantId", "questionId");
CREATE INDEX "GameAnswerSubmission_sessionId_questionId_idx" ON "GameAnswerSubmission"("sessionId", "questionId");
CREATE INDEX "GameAnswerSubmission_participantId_receivedAt_idx" ON "GameAnswerSubmission"("participantId", "receivedAt");
ALTER TABLE "GameAnswerSubmission" ADD CONSTRAINT "GameAnswerSubmission_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameAnswerSubmission" ADD CONSTRAINT "GameAnswerSubmission_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "GameParticipant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameAnswerSubmission" ADD CONSTRAINT "GameAnswerSubmission_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "GameQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameAnswerSubmission" ADD CONSTRAINT "GameAnswerSubmission_selectedOptionId_fkey" FOREIGN KEY ("selectedOptionId") REFERENCES "GameAnswerOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;

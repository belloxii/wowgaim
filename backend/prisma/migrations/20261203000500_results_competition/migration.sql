ALTER TABLE "User" ADD COLUMN "xpTotal" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "GameSession" ADD COLUMN "finalizedAt" TIMESTAMP(3);

CREATE TABLE "GameResult" (
  "id" UUID NOT NULL,
  "sessionId" UUID NOT NULL,
  "participantId" UUID NOT NULL,
  "rank" INTEGER NOT NULL,
  "score" INTEGER NOT NULL,
  "correctCount" INTEGER NOT NULL,
  "responseTimeMs" INTEGER NOT NULL,
  "xpAwarded" INTEGER NOT NULL DEFAULT 0,
  "isWinner" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "GameResult_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "GameResult_participantId_key" ON "GameResult"("participantId");
CREATE UNIQUE INDEX "GameResult_sessionId_participantId_key" ON "GameResult"("sessionId", "participantId");
CREATE INDEX "GameResult_sessionId_rank_idx" ON "GameResult"("sessionId", "rank");
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "GameParticipant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "XpTransaction" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "sessionId" UUID NOT NULL,
  "amount" INTEGER NOT NULL,
  "reason" VARCHAR(80) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "XpTransaction_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "XpTransaction_userId_sessionId_key" ON "XpTransaction"("userId", "sessionId");
CREATE INDEX "XpTransaction_userId_createdAt_idx" ON "XpTransaction"("userId", "createdAt");
ALTER TABLE "XpTransaction" ADD CONSTRAINT "XpTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "XpTransaction" ADD CONSTRAINT "XpTransaction_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "GameSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "UserAchievement" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "achievementKey" VARCHAR(40) NOT NULL,
  "title" VARCHAR(80) NOT NULL,
  "description" VARCHAR(200) NOT NULL,
  "icon" VARCHAR(16) NOT NULL,
  "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "UserAchievement_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "UserAchievement_userId_achievementKey_key" ON "UserAchievement"("userId", "achievementKey");
CREATE INDEX "UserAchievement_userId_earnedAt_idx" ON "UserAchievement"("userId", "earnedAt");
ALTER TABLE "UserAchievement" ADD CONSTRAINT "UserAchievement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

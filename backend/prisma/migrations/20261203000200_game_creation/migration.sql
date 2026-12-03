CREATE TYPE "GameFormat" AS ENUM ('QUIZ', 'QUICK_FIRE', 'IMAGE_CHALLENGE', 'EMOJI_GUESS');
CREATE TYPE "GameStatus" AS ENUM ('DRAFT', 'PUBLISHED');
CREATE TABLE "Game" (
  "id" UUID NOT NULL,
  "creatorId" UUID NOT NULL,
  "title" VARCHAR(80) NOT NULL,
  "description" VARCHAR(500) NOT NULL,
  "category" VARCHAR(40) NOT NULL,
  "format" "GameFormat" NOT NULL,
  "status" "GameStatus" NOT NULL DEFAULT 'DRAFT',
  "questionCount" INTEGER NOT NULL,
  "totalDurationSeconds" INTEGER NOT NULL,
  "winnerRule" TEXT NOT NULL DEFAULT 'HIGHEST_SCORE_THEN_FASTEST',
  "code" VARCHAR(8),
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Game_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "GameQuestion" (
  "id" UUID NOT NULL,
  "gameId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "prompt" VARCHAR(500) NOT NULL,
  "durationSeconds" INTEGER NOT NULL,
  "imageUrl" VARCHAR(2048),
  "explanation" VARCHAR(500),
  CONSTRAINT "GameQuestion_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "GameAnswerOption" (
  "id" UUID NOT NULL,
  "questionId" UUID NOT NULL,
  "position" INTEGER NOT NULL,
  "text" VARCHAR(200) NOT NULL,
  "isCorrect" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "GameAnswerOption_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Game_code_key" ON "Game"("code");
CREATE INDEX "Game_creatorId_status_updatedAt_idx" ON "Game"("creatorId", "status", "updatedAt");
CREATE INDEX "Game_status_publishedAt_idx" ON "Game"("status", "publishedAt");
CREATE UNIQUE INDEX "GameQuestion_gameId_position_key" ON "GameQuestion"("gameId", "position");
CREATE INDEX "GameQuestion_gameId_position_idx" ON "GameQuestion"("gameId", "position");
CREATE UNIQUE INDEX "GameAnswerOption_questionId_position_key" ON "GameAnswerOption"("questionId", "position");
CREATE INDEX "GameAnswerOption_questionId_idx" ON "GameAnswerOption"("questionId");
ALTER TABLE "Game" ADD CONSTRAINT "Game_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameQuestion" ADD CONSTRAINT "GameQuestion_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameAnswerOption" ADD CONSTRAINT "GameAnswerOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "GameQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

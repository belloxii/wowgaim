CREATE TYPE "NotificationType" AS ENUM ('FOLLOW','GAME_LIKE','GAME_COMMENT','COMMUNITY_JOIN','COMMUNITY_GAME_SHARED');
CREATE TABLE "Notification" (
 "id" UUID NOT NULL,
 "recipientId" UUID NOT NULL,
 "actorId" UUID,
 "type" "NotificationType" NOT NULL,
 "title" VARCHAR(120) NOT NULL,
 "body" VARCHAR(300) NOT NULL,
 "entityType" VARCHAR(30),
 "entityId" UUID,
 "linkUrl" VARCHAR(500),
 "readAt" TIMESTAMP(3),
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Notification_recipientId_readAt_createdAt_idx" ON "Notification"("recipientId","readAt","createdAt");
CREATE INDEX "Notification_actorId_createdAt_idx" ON "Notification"("actorId","createdAt");
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

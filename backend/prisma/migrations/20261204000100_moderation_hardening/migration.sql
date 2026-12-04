ALTER TYPE "GameStatus" ADD VALUE IF NOT EXISTS 'SUSPENDED';
ALTER TABLE "User" ADD COLUMN "isSuspended" BOOLEAN NOT NULL DEFAULT false,
 ADD COLUMN "suspendedAt" TIMESTAMP(3),
 ADD COLUMN "suspensionReason" VARCHAR(500);
CREATE TABLE "AuditEvent" (
 "id" UUID NOT NULL,
 "actorId" UUID NOT NULL,
 "action" VARCHAR(80) NOT NULL,
 "targetType" VARCHAR(40) NOT NULL,
 "targetId" UUID NOT NULL,
 "details" JSONB,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditEvent_createdAt_idx" ON "AuditEvent"("createdAt");
CREATE INDEX "AuditEvent_targetType_targetId_createdAt_idx" ON "AuditEvent"("targetType","targetId","createdAt");
CREATE INDEX "AuditEvent_actorId_createdAt_idx" ON "AuditEvent"("actorId","createdAt");
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

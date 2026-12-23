-- CreateEnum
CREATE TYPE "ChallengeEvaluationStatus" AS ENUM ('QUEUED', 'RUNNING', 'PASSED', 'FAILED', 'SYSTEM_ERROR');

-- CreateEnum
CREATE TYPE "ChallengeEvaluationFailureReason" AS ENUM ('COMPILE_ERROR', 'RUNTIME_ERROR', 'TIMEOUT', 'RESOURCE_LIMIT');

-- CreateTable
CREATE TABLE "challenge_submissions" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "challengeId" TEXT NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "requestHash" CHAR(64) NOT NULL,
    "contentVersion" TEXT NOT NULL,
    "sourceCode" TEXT NOT NULL,
    "status" "ChallengeEvaluationStatus" NOT NULL DEFAULT 'QUEUED',
    "failureReason" "ChallengeEvaluationFailureReason",
    "resultSummary" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "leaseOwner" TEXT,
    "leaseExpiresAt" TIMESTAMP(3),
    "heartbeatAt" TIMESTAMP(3),

    CONSTRAINT "challenge_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evaluation_outbox" (
    "id" UUID NOT NULL,
    "submissionId" UUID NOT NULL,
    "eventType" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dispatchedAt" TIMESTAMP(3),
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,

    CONSTRAINT "evaluation_outbox_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "challenge_submissions_userId_createdAt_idx" ON "challenge_submissions"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "challenge_submissions_status_leaseExpiresAt_idx" ON "challenge_submissions"("status", "leaseExpiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "challenge_submissions_userId_idempotencyKey_key" ON "challenge_submissions"("userId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "evaluation_outbox_submissionId_key" ON "evaluation_outbox"("submissionId");

-- CreateIndex
CREATE INDEX "evaluation_outbox_dispatchedAt_createdAt_idx" ON "evaluation_outbox"("dispatchedAt", "createdAt");

-- AddForeignKey
ALTER TABLE "challenge_submissions" ADD CONSTRAINT "challenge_submissions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evaluation_outbox" ADD CONSTRAINT "evaluation_outbox_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "challenge_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

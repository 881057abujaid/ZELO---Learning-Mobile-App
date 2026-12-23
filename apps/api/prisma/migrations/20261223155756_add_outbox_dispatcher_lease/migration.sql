-- DropIndex
DROP INDEX "evaluation_outbox_dispatchedAt_createdAt_idx";

-- AlterTable
ALTER TABLE "evaluation_outbox" ADD COLUMN     "leaseExpiresAt" TIMESTAMP(3),
ADD COLUMN     "leaseOwner" TEXT;

-- CreateIndex
CREATE INDEX "evaluation_outbox_dispatchedAt_leaseExpiresAt_createdAt_idx" ON "evaluation_outbox"("dispatchedAt", "leaseExpiresAt", "createdAt");

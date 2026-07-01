-- CreateEnum
CREATE TYPE "AwardedStatus" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'REJECTED');

-- AlterEnum
ALTER TYPE "RequisitionStatus" ADD VALUE 'COMPARISON';

-- AlterTable
ALTER TABLE "rfq_line_items" ADD COLUMN     "awardedStatus" "AwardedStatus" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "rejectionReason" TEXT;

-- CreateIndex
CREATE INDEX "rfq_line_items_rewardedSupplierId_idx" ON "rfq_line_items"("rewardedSupplierId");

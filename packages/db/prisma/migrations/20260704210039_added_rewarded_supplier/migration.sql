/*
  Warnings:

  - A unique constraint covering the columns `[awardedSupplierId]` on the table `freight_requests` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "freight_requests" ADD COLUMN     "awardedStatus" "AwardedStatus" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "awardedSupplierId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "freight_requests_awardedSupplierId_key" ON "freight_requests"("awardedSupplierId");

-- AddForeignKey
ALTER TABLE "freight_requests" ADD CONSTRAINT "freight_requests_awardedSupplierId_fkey" FOREIGN KEY ("awardedSupplierId") REFERENCES "freight_request_suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

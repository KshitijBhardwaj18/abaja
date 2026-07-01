-- AlterTable
ALTER TABLE "requisitions" ADD COLUMN     "purchaseHeadId" UUID;

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_purchaseHeadId_fkey" FOREIGN KEY ("purchaseHeadId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

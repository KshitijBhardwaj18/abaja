-- AlterEnum
ALTER TYPE "DocumentCategory" ADD VALUE 'DAILY_CONTRACT';

-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "dailyContractId" UUID;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_dailyContractId_fkey" FOREIGN KEY ("dailyContractId") REFERENCES "daily_contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

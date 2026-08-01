-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "cashPurchaseId" UUID;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_cashPurchaseId_fkey" FOREIGN KEY ("cashPurchaseId") REFERENCES "cash_purchases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

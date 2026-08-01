-- AlterTable
ALTER TABLE "supplier_invoices" ADD COLUMN     "accountsClosedAt" TIMESTAMP(3),
ADD COLUMN     "accountsClosedById" UUID;

-- AddForeignKey
ALTER TABLE "supplier_invoices" ADD CONSTRAINT "supplier_invoices_accountsClosedById_fkey" FOREIGN KEY ("accountsClosedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "supplier_invoices" ADD COLUMN     "handlerClosedAt" TIMESTAMP(3),
ADD COLUMN     "handlerClosedById" UUID;

-- AddForeignKey
ALTER TABLE "supplier_invoices" ADD CONSTRAINT "supplier_invoices_handlerClosedById_fkey" FOREIGN KEY ("handlerClosedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

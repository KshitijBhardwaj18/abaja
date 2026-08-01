-- AlterEnum
ALTER TYPE "RequisitionStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "purchase_orders" ADD COLUMN     "masterSupplierId" UUID;

-- AlterTable
ALTER TABLE "requisition_lines_items" ADD COLUMN     "fmApprovedAt" TIMESTAMP(3),
ADD COLUMN     "phApprovedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "purchase_orders_masterSupplierId_idx" ON "purchase_orders"("masterSupplierId");

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_masterSupplierId_fkey" FOREIGN KEY ("masterSupplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

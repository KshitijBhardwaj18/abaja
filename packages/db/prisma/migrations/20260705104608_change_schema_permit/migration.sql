/*
  Warnings:

  - You are about to drop the column `procurementHandler1Id` on the `requisitions` table. All the data in the column will be lost.
  - You are about to drop the column `procurementHandler2Id` on the `requisitions` table. All the data in the column will be lost.
  - You are about to drop the column `purchaseType` on the `requisitions` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "po_lines_items" DROP CONSTRAINT "po_lines_items_rfqLineId_fkey";

-- DropForeignKey
ALTER TABLE "requisitions" DROP CONSTRAINT "requisitions_procurementHandler1Id_fkey";

-- DropForeignKey
ALTER TABLE "requisitions" DROP CONSTRAINT "requisitions_procurementHandler2Id_fkey";

-- AlterTable
ALTER TABLE "po_lines_items" ALTER COLUMN "rfqLineId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "purchase_orders" ADD COLUMN     "footerOrganisationId" UUID,
ADD COLUMN     "letterheadOrganisationId" UUID,
ADD COLUMN     "stampOrganisationId" UUID,
ALTER COLUMN "rfqId" DROP NOT NULL,
ALTER COLUMN "supplierId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "requisition_lines_items" ADD COLUMN     "purchaseType" "PurchaseType";

-- AlterTable
ALTER TABLE "requisitions" DROP COLUMN "procurementHandler1Id",
DROP COLUMN "procurementHandler2Id",
DROP COLUMN "purchaseType",
ADD COLUMN     "procurementHandlerId" UUID;

-- CreateTable
CREATE TABLE "requisition_access" (
    "id" UUID NOT NULL,
    "requisitionId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "requisition_access_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "requisition_access_userId_idx" ON "requisition_access"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "requisition_access_requisitionId_userId_key" ON "requisition_access"("requisitionId", "userId");

-- CreateIndex
CREATE INDEX "purchase_orders_letterheadOrganisationId_idx" ON "purchase_orders"("letterheadOrganisationId");

-- CreateIndex
CREATE INDEX "purchase_orders_footerOrganisationId_idx" ON "purchase_orders"("footerOrganisationId");

-- CreateIndex
CREATE INDEX "purchase_orders_stampOrganisationId_idx" ON "purchase_orders"("stampOrganisationId");

-- CreateIndex
CREATE INDEX "requisition_lines_items_handlerId_idx" ON "requisition_lines_items"("handlerId");

-- CreateIndex
CREATE INDEX "requisitions_procurementHandlerId_idx" ON "requisitions"("procurementHandlerId");

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_procurementHandlerId_fkey" FOREIGN KEY ("procurementHandlerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_access" ADD CONSTRAINT "requisition_access_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_access" ADD CONSTRAINT "requisition_access_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_letterheadOrganisationId_fkey" FOREIGN KEY ("letterheadOrganisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_footerOrganisationId_fkey" FOREIGN KEY ("footerOrganisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_stampOrganisationId_fkey" FOREIGN KEY ("stampOrganisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_lines_items" ADD CONSTRAINT "po_lines_items_rfqLineId_fkey" FOREIGN KEY ("rfqLineId") REFERENCES "rfq_line_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

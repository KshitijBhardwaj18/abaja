/*
  Warnings:

  - A unique constraint covering the columns `[rfqId,supplierId]` on the table `rfq_supplier_selections` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[requisitionId]` on the table `rfqs` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "RfqSupplierStatus" ADD VALUE 'DRAFT';

-- AlterTable
ALTER TABLE "rfq_supplier_selections" ALTER COLUMN "selectionStatus" SET DEFAULT 'DRAFT';

-- CreateIndex
CREATE UNIQUE INDEX "rfq_supplier_selections_rfqId_supplierId_key" ON "rfq_supplier_selections"("rfqId", "supplierId");

-- CreateIndex
CREATE UNIQUE INDEX "rfqs_requisitionId_key" ON "rfqs"("requisitionId");

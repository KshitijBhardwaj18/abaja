-- DropIndex
DROP INDEX "po_lines_items_requisitionLineId_key";

-- DropIndex
DROP INDEX "po_lines_items_rfqLineId_key";

-- DropIndex
DROP INDEX "purchase_orders_requisitionId_rfqId_supplierId_key";

-- AlterTable
ALTER TABLE "purchase_orders" ADD COLUMN     "correspondenceOrgName" TEXT,
ADD COLUMN     "toSupplierAddress" TEXT;

-- AlterTable
ALTER TABLE "rfq_supplier_selections" ADD COLUMN     "lastReminderSentAt" TIMESTAMP(3),
ADD COLUMN     "rateToOmanRial" DECIMAL(18,6);

-- CreateTable
CREATE TABLE "rfq_line_item_added_costs" (
    "id" UUID NOT NULL,
    "rfqLineId" UUID NOT NULL,
    "srNo" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rfq_line_item_added_costs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rfq_supplier_item_added_cost_amounts" (
    "id" UUID NOT NULL,
    "rfqSupplierItemId" UUID NOT NULL,
    "addedCostId" UUID NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rfq_supplier_item_added_cost_amounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "po_additional_charges" (
    "id" UUID NOT NULL,
    "purchaseOrderId" UUID NOT NULL,
    "srNo" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "po_additional_charges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "rfq_line_item_added_costs_rfqLineId_srNo_key" ON "rfq_line_item_added_costs"("rfqLineId", "srNo");

-- CreateIndex
CREATE UNIQUE INDEX "rfq_supplier_item_added_cost_amounts_rfqSupplierItemId_adde_key" ON "rfq_supplier_item_added_cost_amounts"("rfqSupplierItemId", "addedCostId");

-- CreateIndex
CREATE UNIQUE INDEX "po_additional_charges_purchaseOrderId_srNo_key" ON "po_additional_charges"("purchaseOrderId", "srNo");

-- CreateIndex
CREATE INDEX "po_lines_items_requisitionLineId_idx" ON "po_lines_items"("requisitionLineId");

-- CreateIndex
CREATE INDEX "po_lines_items_rfqLineId_idx" ON "po_lines_items"("rfqLineId");

-- CreateIndex
CREATE INDEX "purchase_orders_requisitionId_rfqId_supplierId_idx" ON "purchase_orders"("requisitionId", "rfqId", "supplierId");

-- AddForeignKey
ALTER TABLE "rfq_line_item_added_costs" ADD CONSTRAINT "rfq_line_item_added_costs_rfqLineId_fkey" FOREIGN KEY ("rfqLineId") REFERENCES "rfq_line_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_supplier_item_added_cost_amounts" ADD CONSTRAINT "rfq_supplier_item_added_cost_amounts_rfqSupplierItemId_fkey" FOREIGN KEY ("rfqSupplierItemId") REFERENCES "supplier_quotes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_supplier_item_added_cost_amounts" ADD CONSTRAINT "rfq_supplier_item_added_cost_amounts_addedCostId_fkey" FOREIGN KEY ("addedCostId") REFERENCES "rfq_line_item_added_costs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_additional_charges" ADD CONSTRAINT "po_additional_charges_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

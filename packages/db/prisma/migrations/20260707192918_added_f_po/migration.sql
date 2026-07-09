/*
  Warnings:

  - You are about to drop the column `awardedStatus` on the `freight_requests` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "FreightPurchaseOrderStatus" AS ENUM ('DRAFT', 'PENDING_PH', 'RETURNED_BY_PH', 'APPROVED', 'SENT', 'ACKNOWLEDGED', 'CANCELLED');

-- AlterTable
ALTER TABLE "freight_requests" DROP COLUMN "awardedStatus";

-- CreateTable
CREATE TABLE "freight_purchase_orders" (
    "id" UUID NOT NULL,
    "poNumber" TEXT NOT NULL,
    "freightRequestId" UUID NOT NULL,
    "freightSupplierId" UUID NOT NULL,
    "status" "FreightPurchaseOrderStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freight_purchase_order_items" (
    "id" UUID NOT NULL,
    "freightPurchaseOrderId" UUID NOT NULL,
    "freightRequestItemId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_purchase_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_purchase_orders_poNumber_key" ON "freight_purchase_orders"("poNumber");

-- CreateIndex
CREATE UNIQUE INDEX "freight_purchase_order_items_freightRequestItemId_key" ON "freight_purchase_order_items"("freightRequestItemId");

-- AddForeignKey
ALTER TABLE "freight_purchase_orders" ADD CONSTRAINT "freight_purchase_orders_freightSupplierId_fkey" FOREIGN KEY ("freightSupplierId") REFERENCES "freight_request_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_orders" ADD CONSTRAINT "freight_purchase_orders_freightRequestId_fkey" FOREIGN KEY ("freightRequestId") REFERENCES "freight_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_items" ADD CONSTRAINT "freight_purchase_order_items_freightPurchaseOrderId_fkey" FOREIGN KEY ("freightPurchaseOrderId") REFERENCES "freight_purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_items" ADD CONSTRAINT "freight_purchase_order_items_freightRequestItemId_fkey" FOREIGN KEY ("freightRequestItemId") REFERENCES "freight_request_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

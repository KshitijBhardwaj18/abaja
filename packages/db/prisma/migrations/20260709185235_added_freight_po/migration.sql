-- AlterTable
ALTER TABLE "freight_purchase_orders" ADD COLUMN     "acknowledgedAt" TIMESTAMP(3),
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "documentRef" TEXT,
ADD COLUMN     "etaDate" TIMESTAMP(3),
ADD COLUMN     "etdDate" TIMESTAMP(3),
ADD COLUMN     "poApprovedById" UUID,
ADD COLUMN     "poCreatedById" UUID,
ADD COLUMN     "returnReason" TEXT,
ADD COLUMN     "sentAt" TIMESTAMP(3),
ADD COLUMN     "subject" TEXT,
ADD COLUMN     "termsAndConditions" TEXT[];

-- CreateTable
CREATE TABLE "freight_purchase_order_document_types" (
    "id" UUID NOT NULL,
    "freightPurchaseOrderId" UUID NOT NULL,
    "documentTypeId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "freight_purchase_order_document_types_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_purchase_order_document_types_freightPurchaseOrderI_key" ON "freight_purchase_order_document_types"("freightPurchaseOrderId", "documentTypeId");

-- AddForeignKey
ALTER TABLE "freight_purchase_orders" ADD CONSTRAINT "freight_purchase_orders_poCreatedById_fkey" FOREIGN KEY ("poCreatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_orders" ADD CONSTRAINT "freight_purchase_orders_poApprovedById_fkey" FOREIGN KEY ("poApprovedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_document_types" ADD CONSTRAINT "freight_purchase_order_document_types_freightPurchaseOrder_fkey" FOREIGN KEY ("freightPurchaseOrderId") REFERENCES "freight_purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_document_types" ADD CONSTRAINT "freight_purchase_order_document_types_documentTypeId_fkey" FOREIGN KEY ("documentTypeId") REFERENCES "document_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

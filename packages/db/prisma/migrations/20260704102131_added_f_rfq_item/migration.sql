-- CreateTable
CREATE TABLE "freight_request_items" (
    "id" UUID NOT NULL,
    "freightRequestId" UUID NOT NULL,
    "poLineItemId" UUID NOT NULL,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(12,4) NOT NULL,
    "uom" TEXT,
    "packages" INTEGER,
    "packageType" TEXT,
    "lengthCm" DECIMAL(10,2),
    "breadthCm" DECIMAL(10,2),
    "heightCm" DECIMAL(10,2),
    "grossWeightKg" DECIMAL(12,4),
    "netWeightKg" DECIMAL(12,4),
    "volumeCbm" DECIMAL(12,6),
    "volumeWeightKg" DECIMAL(12,4),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_request_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_request_items_poLineItemId_key" ON "freight_request_items"("poLineItemId");

-- AddForeignKey
ALTER TABLE "freight_request_items" ADD CONSTRAINT "freight_request_items_freightRequestId_fkey" FOREIGN KEY ("freightRequestId") REFERENCES "freight_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_request_items" ADD CONSTRAINT "freight_request_items_poLineItemId_fkey" FOREIGN KEY ("poLineItemId") REFERENCES "po_lines_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

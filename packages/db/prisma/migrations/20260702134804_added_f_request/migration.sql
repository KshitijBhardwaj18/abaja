-- CreateTable
CREATE TABLE "freight_requests" (
    "id" UUID NOT NULL,
    "requestNumber" TEXT NOT NULL,
    "purchaseOrderId" UUID NOT NULL,
    "requisitionId" UUID NOT NULL,
    "modeOfTransport" "ModeOfTransport" NOT NULL,
    "containerTypeId" UUID,
    "loadType" TEXT,
    "serviceLevel" TEXT,
    "commodity" TEXT,
    "pol" TEXT,
    "pod" TEXT,
    "originCity" TEXT,
    "destinationCity" TEXT,
    "borderCrossing" TEXT,
    "cargoReadyDate" TIMESTAMP(3),
    "needByDate" TIMESTAMP(3),
    "quoteDeadline" TIMESTAMP(3),
    "pickupAddress" TEXT,
    "deliveryOrganisationId" UUID,
    "deliveryAddress" TEXT,
    "specialRequirements" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_requests_requestNumber_key" ON "freight_requests"("requestNumber");

-- CreateIndex
CREATE UNIQUE INDEX "freight_requests_purchaseOrderId_key" ON "freight_requests"("purchaseOrderId");

-- AddForeignKey
ALTER TABLE "freight_requests" ADD CONSTRAINT "freight_requests_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_requests" ADD CONSTRAINT "freight_requests_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_requests" ADD CONSTRAINT "freight_requests_containerTypeId_fkey" FOREIGN KEY ("containerTypeId") REFERENCES "container_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_requests" ADD CONSTRAINT "freight_requests_deliveryOrganisationId_fkey" FOREIGN KEY ("deliveryOrganisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

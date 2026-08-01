-- CreateTable
CREATE TABLE "cash_purchases" (
    "id" UUID NOT NULL,
    "cpNumber" TEXT NOT NULL,
    "requisitionId" UUID NOT NULL,
    "organisationId" UUID NOT NULL,
    "siteId" UUID,
    "categoryId" UUID NOT NULL,
    "supplierId" UUID,
    "handlerId" UUID,
    "logOnBehalfOfId" UUID,
    "purchaseDate" TIMESTAMP(3) NOT NULL,
    "loggedOnDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalAmount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "receiptNumber" TEXT,
    "receiptUrl" TEXT,
    "receiptMeta" JSONB,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cash_purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cash_purchase_items" (
    "id" UUID NOT NULL,
    "cashPurchaseId" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "quantity" DECIMAL(12,4) NOT NULL,
    "uom" TEXT NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cash_purchase_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cash_purchases_cpNumber_key" ON "cash_purchases"("cpNumber");

-- CreateIndex
CREATE INDEX "cash_purchases_requisitionId_idx" ON "cash_purchases"("requisitionId");

-- CreateIndex
CREATE INDEX "cash_purchases_organisationId_idx" ON "cash_purchases"("organisationId");

-- CreateIndex
CREATE INDEX "cash_purchases_handlerId_idx" ON "cash_purchases"("handlerId");

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "organisation_sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_handlerId_fkey" FOREIGN KEY ("handlerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchases" ADD CONSTRAINT "cash_purchases_logOnBehalfOfId_fkey" FOREIGN KEY ("logOnBehalfOfId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchase_items" ADD CONSTRAINT "cash_purchase_items_cashPurchaseId_fkey" FOREIGN KEY ("cashPurchaseId") REFERENCES "cash_purchases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cash_purchase_items" ADD CONSTRAINT "cash_purchase_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

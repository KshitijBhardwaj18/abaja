-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "dailyContractId" UUID;

-- CreateTable
CREATE TABLE "daily_contracts" (
    "id" UUID NOT NULL,
    "dcNumber" TEXT NOT NULL,
    "organisationId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "supplierId" UUID,
    "contractAmount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "poNumber" TEXT,
    "isoReference" TEXT,
    "issueDate" TIMESTAMP(3) NOT NULL,
    "duration" TEXT NOT NULL,
    "expiryDate" TIMESTAMP(3) NOT NULL,
    "deliveryTerms" TEXT,
    "paymentTerms" TEXT,
    "deliverTo" TEXT,
    "supplierContact" TEXT,
    "notesSpecialTerms" TEXT,
    "termsAndConditions" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_contracts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_contract_documents" (
    "id" UUID NOT NULL,
    "dailyContractId" UUID NOT NULL,
    "documentTypeId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_contract_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_contract_items" (
    "id" UUID NOT NULL,
    "dailyContractId" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "purchaseType" "PurchaseType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "uom" TEXT NOT NULL,
    "unitPrice" DECIMAL(18,4) NOT NULL,
    "vat" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "totalPrice" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "currency" TEXT,
    "exchangeRate" DECIMAL(18,6),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_contract_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_contract_item_vehicles" (
    "id" UUID NOT NULL,
    "dailyContractItemId" UUID NOT NULL,
    "vehicleType" TEXT NOT NULL,
    "vehicleNumber" TEXT NOT NULL,
    "tripNumber" TEXT,
    "quantity" INTEGER NOT NULL,
    "uom" TEXT NOT NULL,
    "rate" DECIMAL(18,4) NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_contract_item_vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "daily_contracts_dcNumber_key" ON "daily_contracts"("dcNumber");

-- CreateIndex
CREATE INDEX "daily_contracts_organisationId_idx" ON "daily_contracts"("organisationId");

-- CreateIndex
CREATE INDEX "daily_contracts_categoryId_idx" ON "daily_contracts"("categoryId");

-- CreateIndex
CREATE INDEX "daily_contracts_supplierId_idx" ON "daily_contracts"("supplierId");

-- CreateIndex
CREATE INDEX "daily_contract_documents_documentTypeId_idx" ON "daily_contract_documents"("documentTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "daily_contract_documents_dailyContractId_documentTypeId_key" ON "daily_contract_documents"("dailyContractId", "documentTypeId");

-- CreateIndex
CREATE INDEX "daily_contract_items_dailyContractId_idx" ON "daily_contract_items"("dailyContractId");

-- CreateIndex
CREATE INDEX "daily_contract_items_itemId_idx" ON "daily_contract_items"("itemId");

-- CreateIndex
CREATE INDEX "daily_contract_item_vehicles_dailyContractItemId_idx" ON "daily_contract_item_vehicles"("dailyContractItemId");

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_dailyContractId_fkey" FOREIGN KEY ("dailyContractId") REFERENCES "daily_contracts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contracts" ADD CONSTRAINT "daily_contracts_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contracts" ADD CONSTRAINT "daily_contracts_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contracts" ADD CONSTRAINT "daily_contracts_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contract_documents" ADD CONSTRAINT "daily_contract_documents_dailyContractId_fkey" FOREIGN KEY ("dailyContractId") REFERENCES "daily_contracts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contract_documents" ADD CONSTRAINT "daily_contract_documents_documentTypeId_fkey" FOREIGN KEY ("documentTypeId") REFERENCES "document_types"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contract_items" ADD CONSTRAINT "daily_contract_items_dailyContractId_fkey" FOREIGN KEY ("dailyContractId") REFERENCES "daily_contracts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contract_items" ADD CONSTRAINT "daily_contract_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_contract_item_vehicles" ADD CONSTRAINT "daily_contract_item_vehicles_dailyContractItemId_fkey" FOREIGN KEY ("dailyContractItemId") REFERENCES "daily_contract_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "RequisitionStatus" AS ENUM ('DRAFT', 'PENDING_FM', 'PENDING_PH', 'SOURCING', 'ORDERED', 'CLOSED', 'REJECTED', 'WITHDRAWN', 'NEEDS_REVISION');

-- CreateEnum
CREATE TYPE "LineType" AS ENUM ('ITEMS', 'SERVICES');

-- CreateEnum
CREATE TYPE "PurchaseType" AS ENUM ('LOCAL', 'IMPORT');

-- CreateEnum
CREATE TYPE "RfqSupplierStatus" AS ENUM ('INVITED', 'RESPONDED', 'DECLINED', 'LOCKED');

-- CreateEnum
CREATE TYPE "POStatus" AS ENUM ('DRAFT', 'PENDING_PH', 'APPROVED', 'SENT', 'ACKNOWLEDGED');

-- CreateEnum
CREATE TYPE "ModeOfTransport" AS ENUM ('BY_AIR', 'BY_SEA', 'BY_ROAD', 'BY_COURIER');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PAID', 'PARTIALLY_PAID');

-- CreateTable
CREATE TABLE "requisitions" (
    "id" UUID NOT NULL,
    "requisitionNumber" TEXT NOT NULL,
    "isoFormNo" TEXT,
    "lineType" "LineType" NOT NULL,
    "organisationId" UUID,
    "requestedById" UUID NOT NULL,
    "dateOfRequest" TIMESTAMP(3) NOT NULL,
    "factoryManagerId" UUID,
    "factoryManagerActionAt" TIMESTAMP(3),
    "factoryManagerDecision" TEXT,
    "factoryManagerComments" TEXT,
    "purchaseHeadComments" TEXT,
    "purchaseHeadDecision" TEXT,
    "purchaseHeadActionAt" TIMESTAMP(3),
    "procurementHandler1Id" UUID,
    "procurementHandler2Id" UUID,
    "purchaseType" "PurchaseType" NOT NULL,
    "status" "RequisitionStatus" NOT NULL DEFAULT 'DRAFT',
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requisitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "requisition_lines_items" (
    "id" UUID NOT NULL,
    "requisitionId" UUID NOT NULL,
    "siteId" UUID,
    "categoryId" UUID,
    "itemId" UUID NOT NULL,
    "handlerId" UUID,
    "itemName" TEXT NOT NULL,
    "itemDescription" TEXT,
    "itemCode" TEXT,
    "itemHSCode" TEXT,
    "needByDate" TIMESTAMP(3) NOT NULL,
    "quantity" DECIMAL(65,30) NOT NULL,
    "uom" TEXT NOT NULL,
    "availableStock" DECIMAL(65,30),
    "remarks" TEXT,
    "workOrderNumber" TEXT,
    "projectCode" TEXT,
    "projectDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requisition_lines_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "requisition_attachments" (
    "id" UUID NOT NULL,
    "requisitionId" UUID NOT NULL,
    "itemId" UUID,
    "type" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requisition_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rfqs" (
    "id" UUID NOT NULL,
    "requisitionId" UUID NOT NULL,
    "requisitionNumber" TEXT NOT NULL,
    "rfqNumber" TEXT NOT NULL,
    "rfqIssuedDate" TIMESTAMP(3) NOT NULL,
    "rfqDueDate" TIMESTAMP(3),
    "contactPersonId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rfqs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rfq_line_items" (
    "id" UUID NOT NULL,
    "rfqId" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "remarks" TEXT,
    "rewardedSupplierId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rfq_line_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rfq_supplier_selections" (
    "id" UUID NOT NULL,
    "rfqId" UUID NOT NULL,
    "supplierId" UUID NOT NULL,
    "currency" TEXT,
    "leadTimeDays" INTEGER,
    "quoteValidUntil" TIMESTAMP(3),
    "quotedTotal" DECIMAL(18,4),
    "remarks" TEXT,
    "selectionStatus" "RfqSupplierStatus" NOT NULL DEFAULT 'INVITED',
    "sendAt" TIMESTAMP(3),
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rfq_supplier_selections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supplier_quotes" (
    "id" UUID NOT NULL,
    "rfqSupplierId" UUID NOT NULL,
    "rfqLineId" UUID NOT NULL,
    "unitPrice" DECIMAL(18,4),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "supplier_quotes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_orders" (
    "id" UUID NOT NULL,
    "poNumber" TEXT NOT NULL,
    "requisitionNumber" TEXT NOT NULL,
    "status" "POStatus" NOT NULL DEFAULT 'DRAFT',
    "requisitionId" UUID NOT NULL,
    "rfqId" UUID NOT NULL,
    "supplierId" UUID NOT NULL,
    "poDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isoDocumentRef" TEXT,
    "deliveryRequiredBy" TIMESTAMP(3),
    "purchaseType" "PurchaseType" NOT NULL,
    "toSupplier" TEXT,
    "correspondenceAddress" TEXT,
    "currency" TEXT,
    "deliveryTo" TEXT,
    "subject" TEXT,
    "modeOfTransport" "ModeOfTransport",
    "deliveryTerms" TEXT,
    "inspectionTerms" TEXT,
    "paymentTerms" TEXT,
    "confirmationWriteup" TEXT,
    "supplierDiscountPercentage" DECIMAL(18,4),
    "hsCodeCheckStatus" TEXT,
    "importPermitStatus" TEXT,
    "dutyStatus" TEXT,
    "subtotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "vatAmount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "totalAmount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "totalAmountWords" TEXT,
    "finishedProductNotes" TEXT,
    "termsAndConditions" TEXT[],
    "documentsRequired" TEXT[],
    "poCreatedById" UUID,
    "poApprovedById" UUID,
    "approvedAt" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "acknowledgedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "po_lines_items" (
    "id" UUID NOT NULL,
    "purchaseOrderId" UUID NOT NULL,
    "rfqLineId" UUID NOT NULL,
    "requisitionLineId" UUID NOT NULL,
    "srNo" INTEGER NOT NULL,
    "productName" TEXT NOT NULL,
    "hsCode" TEXT,
    "needByDate" TIMESTAMP(3),
    "quantity" DECIMAL(12,4) NOT NULL,
    "unitRate" DECIMAL(18,4) NOT NULL,
    "vatPct" DECIMAL(5,2),
    "lineTotal" DECIMAL(18,4) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "po_lines_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "requisitions_requisitionNumber_key" ON "requisitions"("requisitionNumber");

-- CreateIndex
CREATE INDEX "requisitions_requestedById_idx" ON "requisitions"("requestedById");

-- CreateIndex
CREATE INDEX "requisition_lines_items_requisitionId_idx" ON "requisition_lines_items"("requisitionId");

-- CreateIndex
CREATE UNIQUE INDEX "rfqs_rfqNumber_key" ON "rfqs"("rfqNumber");

-- CreateIndex
CREATE UNIQUE INDEX "rfq_line_items_itemId_key" ON "rfq_line_items"("itemId");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_quotes_rfqSupplierId_rfqLineId_key" ON "supplier_quotes"("rfqSupplierId", "rfqLineId");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_poNumber_key" ON "purchase_orders"("poNumber");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_orders_requisitionId_rfqId_supplierId_key" ON "purchase_orders"("requisitionId", "rfqId", "supplierId");

-- CreateIndex
CREATE UNIQUE INDEX "po_lines_items_rfqLineId_key" ON "po_lines_items"("rfqLineId");

-- CreateIndex
CREATE UNIQUE INDEX "po_lines_items_requisitionLineId_key" ON "po_lines_items"("requisitionLineId");

-- CreateIndex
CREATE UNIQUE INDEX "po_lines_items_purchaseOrderId_srNo_key" ON "po_lines_items"("purchaseOrderId", "srNo");

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_factoryManagerId_fkey" FOREIGN KEY ("factoryManagerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_procurementHandler1Id_fkey" FOREIGN KEY ("procurementHandler1Id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisitions" ADD CONSTRAINT "requisitions_procurementHandler2Id_fkey" FOREIGN KEY ("procurementHandler2Id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_lines_items" ADD CONSTRAINT "requisition_lines_items_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_lines_items" ADD CONSTRAINT "requisition_lines_items_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "organisation_sites"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_lines_items" ADD CONSTRAINT "requisition_lines_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_lines_items" ADD CONSTRAINT "requisition_lines_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_lines_items" ADD CONSTRAINT "requisition_lines_items_handlerId_fkey" FOREIGN KEY ("handlerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_attachments" ADD CONSTRAINT "requisition_attachments_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_attachments" ADD CONSTRAINT "requisition_attachments_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "requisition_lines_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfqs" ADD CONSTRAINT "rfqs_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfqs" ADD CONSTRAINT "rfqs_contactPersonId_fkey" FOREIGN KEY ("contactPersonId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_line_items" ADD CONSTRAINT "rfq_line_items_rewardedSupplierId_fkey" FOREIGN KEY ("rewardedSupplierId") REFERENCES "rfq_supplier_selections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_line_items" ADD CONSTRAINT "rfq_line_items_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "rfqs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_line_items" ADD CONSTRAINT "rfq_line_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "requisition_lines_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_supplier_selections" ADD CONSTRAINT "rfq_supplier_selections_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "rfqs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rfq_supplier_selections" ADD CONSTRAINT "rfq_supplier_selections_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_quotes" ADD CONSTRAINT "supplier_quotes_rfqLineId_fkey" FOREIGN KEY ("rfqLineId") REFERENCES "rfq_line_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_quotes" ADD CONSTRAINT "supplier_quotes_rfqSupplierId_fkey" FOREIGN KEY ("rfqSupplierId") REFERENCES "rfq_supplier_selections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_rfqId_fkey" FOREIGN KEY ("rfqId") REFERENCES "rfqs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "rfq_supplier_selections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_poCreatedById_fkey" FOREIGN KEY ("poCreatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_poApprovedById_fkey" FOREIGN KEY ("poApprovedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_lines_items" ADD CONSTRAINT "po_lines_items_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_lines_items" ADD CONSTRAINT "po_lines_items_requisitionLineId_fkey" FOREIGN KEY ("requisitionLineId") REFERENCES "requisition_lines_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "po_lines_items" ADD CONSTRAINT "po_lines_items_rfqLineId_fkey" FOREIGN KEY ("rfqLineId") REFERENCES "rfq_line_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

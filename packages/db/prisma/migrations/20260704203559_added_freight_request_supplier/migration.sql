-- CreateEnum
CREATE TYPE "FreightRequestSupplierStatus" AS ENUM ('DRAFT', 'INVITED', 'QUOTE_DRAFTED', 'RESPONDED', 'DECLINED', 'LOCKED');

-- CreateTable
CREATE TABLE "freight_request_suppliers" (
    "id" UUID NOT NULL,
    "freightRequestId" UUID NOT NULL,
    "supplierId" UUID NOT NULL,
    "selectionStatus" "FreightRequestSupplierStatus" NOT NULL DEFAULT 'DRAFT',
    "carrier" TEXT,
    "transitDays" INTEGER,
    "rateBasis" TEXT,
    "rateValidUntil" TIMESTAMP(3),
    "paymentTerms" TEXT,
    "minimumCharge" DECIMAL(18,4),
    "certifications" TEXT,
    "currency" TEXT,
    "remarks" TEXT,
    "originBlAwbFee" DECIMAL(18,4),
    "originBaseFreight" DECIMAL(18,4),
    "originBaf" DECIMAL(18,4),
    "originLss" DECIMAL(18,4),
    "originCaf" DECIMAL(18,4),
    "originGri" DECIMAL(18,4),
    "originPss" DECIMAL(18,4),
    "originCongestion" DECIMAL(18,4),
    "originEquipImbalance" DECIMAL(18,4),
    "originWarRisk" DECIMAL(18,4),
    "originDgSurcharge" DECIMAL(18,4),
    "originReefer" DECIMAL(18,4),
    "originOogLashing" DECIMAL(18,4),
    "originInsurance" DECIMAL(18,4),
    "destDthc" DECIMAL(18,4),
    "destDoFee" DECIMAL(18,4),
    "destCustomsClearance" DECIMAL(18,4),
    "destTruckingDelivery" DECIMAL(18,4),
    "destCfsLcl" DECIMAL(18,4),
    "destDocFee" DECIMAL(18,4),
    "destCsc" DECIMAL(18,4),
    "destPortSecurity" DECIMAL(18,4),
    "destIsps" DECIMAL(18,4),
    "destContainerCleaning" DECIMAL(18,4),
    "destSealFee" DECIMAL(18,4),
    "destEdiSystemFee" DECIMAL(18,4),
    "destWarSurcharge" DECIMAL(18,4),
    "destRegionalCost" DECIMAL(18,4),
    "destScanInspection" DECIMAL(18,4),
    "destEmptyReturn" DECIMAL(18,4),
    "destReeferMonitoring" DECIMAL(18,4),
    "destOtherLocal" DECIMAL(18,4),
    "destCustomsDuties" DECIMAL(18,4),
    "freeStorageDays" INTEGER,
    "freeStorageRate" DECIMAL(18,4),
    "freeDemurrageDays" INTEGER,
    "freeDemurrageRate" DECIMAL(18,4),
    "freeDetentionDays" INTEGER,
    "freeDetentionRate" DECIMAL(18,4),
    "quotedTotal" DECIMAL(18,4),
    "sendAt" TIMESTAMP(3),
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_request_suppliers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_request_suppliers_freightRequestId_supplierId_key" ON "freight_request_suppliers"("freightRequestId", "supplierId");

-- AddForeignKey
ALTER TABLE "freight_request_suppliers" ADD CONSTRAINT "freight_request_suppliers_freightRequestId_fkey" FOREIGN KEY ("freightRequestId") REFERENCES "freight_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_request_suppliers" ADD CONSTRAINT "freight_request_suppliers_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

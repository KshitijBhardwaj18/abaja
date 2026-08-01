/*
  Warnings:

  - You are about to drop the column `destCustomsDuties` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destinationSubtotal` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freightSubtotal` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originSubtotal` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `quotedTotal` on the `freight_request_suppliers` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "FreightQuoteFieldType" AS ENUM ('TEXT', 'NUMBER', 'CURRENCY', 'DATE', 'SELECT');

-- AlterTable
ALTER TABLE "freight_request_suppliers" DROP COLUMN "destCustomsDuties",
DROP COLUMN "destinationSubtotal",
DROP COLUMN "freightSubtotal",
DROP COLUMN "originSubtotal",
DROP COLUMN "quotedTotal",
ADD COLUMN     "incoterm" TEXT,
ADD COLUMN     "landedCost" DECIMAL(18,4),
ADD COLUMN     "totalAddedCost" DECIMAL(18,4);

-- CreateTable
CREATE TABLE "freight_quote_fields" (
    "id" UUID NOT NULL,
    "freightRequestId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "fieldType" "FreightQuoteFieldType" NOT NULL DEFAULT 'CURRENCY',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_quote_fields_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freight_quote_field_values" (
    "id" UUID NOT NULL,
    "freightQuoteFieldId" UUID NOT NULL,
    "freightRequestSupplierId" UUID NOT NULL,
    "textValue" TEXT,
    "numericValue" DECIMAL(18,4),
    "dateValue" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_quote_field_values_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_quote_field_values_freightQuoteFieldId_freightReque_key" ON "freight_quote_field_values"("freightQuoteFieldId", "freightRequestSupplierId");

-- AddForeignKey
ALTER TABLE "freight_quote_fields" ADD CONSTRAINT "freight_quote_fields_freightRequestId_fkey" FOREIGN KEY ("freightRequestId") REFERENCES "freight_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_quote_field_values" ADD CONSTRAINT "freight_quote_field_values_freightQuoteFieldId_fkey" FOREIGN KEY ("freightQuoteFieldId") REFERENCES "freight_quote_fields"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_quote_field_values" ADD CONSTRAINT "freight_quote_field_values_freightRequestSupplierId_fkey" FOREIGN KEY ("freightRequestSupplierId") REFERENCES "freight_request_suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

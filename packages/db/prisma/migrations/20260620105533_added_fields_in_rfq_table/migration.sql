-- AlterTable
ALTER TABLE "rfq_supplier_selections" ADD COLUMN     "discountPct" DECIMAL(5,2),
ADD COLUMN     "qualifications" TEXT[];

-- AlterTable
ALTER TABLE "supplier_quotes" ADD COLUMN     "leadTimeDays" INTEGER,
ADD COLUMN     "paymentTerms" TEXT,
ADD COLUMN     "taxPct" DECIMAL(5,2);

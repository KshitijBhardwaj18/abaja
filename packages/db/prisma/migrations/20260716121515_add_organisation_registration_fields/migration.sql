-- DropIndex
DROP INDEX "freight_purchase_order_items_freightRequestItemId_key";

-- AlterTable
ALTER TABLE "organisations" ADD COLUMN     "customsCode" TEXT,
ADD COLUMN     "email" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "taxNumber" TEXT,
ADD COLUMN     "vatNumber" TEXT,
ADD COLUMN     "vatSuspensionNo" TEXT,
ADD COLUMN     "website" TEXT;

-- CreateIndex
CREATE INDEX "freight_purchase_order_items_freightRequestItemId_idx" ON "freight_purchase_order_items"("freightRequestItemId");

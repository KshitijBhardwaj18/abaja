-- AlterTable
ALTER TABLE "po_lines_items" ADD COLUMN     "itemId" UUID;

-- AlterTable
ALTER TABLE "purchase_orders" ADD COLUMN     "rateToOmanRial" DECIMAL(18,4);

-- AddForeignKey
ALTER TABLE "po_lines_items" ADD CONSTRAINT "po_lines_items_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

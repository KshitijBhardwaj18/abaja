-- AlterTable
ALTER TABLE "items" ADD COLUMN     "actionedById" UUID,
ADD COLUMN     "requestedById" UUID;

-- AddForeignKey
ALTER TABLE "items" ADD CONSTRAINT "items_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items" ADD CONSTRAINT "items_actionedById_fkey" FOREIGN KEY ("actionedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

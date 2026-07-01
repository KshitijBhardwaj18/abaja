-- AlterTable
ALTER TABLE "organisations" ADD COLUMN     "factoryManagerId" UUID;

-- AddForeignKey
ALTER TABLE "organisations" ADD CONSTRAINT "organisations_factoryManagerId_fkey" FOREIGN KEY ("factoryManagerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

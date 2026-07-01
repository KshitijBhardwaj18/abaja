-- CreateEnum
CREATE TYPE "ItemType" AS ENUM ('ITEM', 'SERVICE');

-- CreateEnum
CREATE TYPE "ItemStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "items" (
    "id" UUID NOT NULL,
    "type" "ItemType" NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "uom" TEXT NOT NULL,
    "categoryId" UUID NOT NULL,
    "status" "ItemStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "hsCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_sites" (
    "id" UUID NOT NULL,
    "itemId" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "item_sites_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "items_code_key" ON "items"("code");

-- CreateIndex
CREATE INDEX "items_type_idx" ON "items"("type");

-- CreateIndex
CREATE INDEX "item_sites_siteId_idx" ON "item_sites"("siteId");

-- CreateIndex
CREATE UNIQUE INDEX "item_sites_itemId_siteId_key" ON "item_sites"("itemId", "siteId");

-- AddForeignKey
ALTER TABLE "items" ADD CONSTRAINT "items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_sites" ADD CONSTRAINT "item_sites_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_sites" ADD CONSTRAINT "item_sites_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "organisation_sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

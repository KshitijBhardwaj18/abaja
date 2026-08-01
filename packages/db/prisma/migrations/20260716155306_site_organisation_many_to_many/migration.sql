/*
  Warnings:

  - You are about to drop the column `organisationId` on the `organisation_sites` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "organisation_sites" DROP CONSTRAINT "organisation_sites_organisationId_fkey";

-- AlterTable
ALTER TABLE "organisation_sites" DROP COLUMN "organisationId";

-- CreateTable
CREATE TABLE "site_organisations" (
    "id" UUID NOT NULL,
    "siteId" UUID NOT NULL,
    "organisationId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_organisations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_organisations_organisationId_idx" ON "site_organisations"("organisationId");

-- CreateIndex
CREATE UNIQUE INDEX "site_organisations_siteId_organisationId_key" ON "site_organisations"("siteId", "organisationId");

-- AddForeignKey
ALTER TABLE "site_organisations" ADD CONSTRAINT "site_organisations_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "organisation_sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_organisations" ADD CONSTRAINT "site_organisations_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

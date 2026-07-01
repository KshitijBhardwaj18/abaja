/*
  Warnings:

  - A unique constraint covering the columns `[code]` on the table `organisation_sites` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `code` to the `organisation_sites` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "organisation_sites" ADD COLUMN     "code" TEXT NOT NULL,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "organisations" ADD COLUMN     "footerUrl" TEXT,
ADD COLUMN     "headerUrl" TEXT,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "stampUrl" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "organisation_sites_code_key" ON "organisation_sites"("code");

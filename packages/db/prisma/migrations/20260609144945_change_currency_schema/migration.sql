/*
  Warnings:

  - You are about to drop the column `description` on the `currencies` table. All the data in the column will be lost.
  - Added the required column `currencyName` to the `currencies` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "currencies" DROP COLUMN "description",
ADD COLUMN     "countryOrRegion" TEXT,
ADD COLUMN     "currencyName" TEXT NOT NULL;

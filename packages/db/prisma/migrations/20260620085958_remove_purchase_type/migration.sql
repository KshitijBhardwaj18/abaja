/*
  Warnings:

  - You are about to drop the column `purchaseType` on the `purchase_orders` table. All the data in the column will be lost.
  - You are about to drop the column `purchaseType` on the `requisitions` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "purchase_orders" DROP COLUMN "purchaseType";

-- AlterTable
ALTER TABLE "requisitions" DROP COLUMN "purchaseType";

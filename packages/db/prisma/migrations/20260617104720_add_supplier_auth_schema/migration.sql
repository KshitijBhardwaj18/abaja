/*
  Warnings:

  - You are about to drop the column `onboardingToken` on the `suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `onboardingTokenExpiresAt` on the `suppliers` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "UserType" AS ENUM ('STAFF', 'SUPPLIER');

-- DropIndex
DROP INDEX "suppliers_onboardingToken_key";

-- AlterTable
ALTER TABLE "suppliers" DROP COLUMN "onboardingToken",
DROP COLUMN "onboardingTokenExpiresAt";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "userType" "UserType" NOT NULL DEFAULT 'STAFF',
ALTER COLUMN "designationId" DROP NOT NULL;

-- CreateTable
CREATE TABLE "supplier_users" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "supplierId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "supplier_users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "supplier_users_userId_key" ON "supplier_users"("userId");

-- CreateIndex
CREATE INDEX "supplier_users_supplierId_idx" ON "supplier_users"("supplierId");

-- AddForeignKey
ALTER TABLE "supplier_users" ADD CONSTRAINT "supplier_users_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_users" ADD CONSTRAINT "supplier_users_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

/*
  Warnings:

  - You are about to drop the `supplier_onboarding_audit_logs` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "AuditLogCategory" AS ENUM ('REQUEST', 'SUPPLIER', 'ADMIN');

-- DropForeignKey
ALTER TABLE "supplier_onboarding_audit_logs" DROP CONSTRAINT "supplier_onboarding_audit_logs_actorId_fkey";

-- DropForeignKey
ALTER TABLE "supplier_onboarding_audit_logs" DROP CONSTRAINT "supplier_onboarding_audit_logs_supplierId_fkey";

-- DropTable
DROP TABLE "supplier_onboarding_audit_logs";

-- DropEnum
DROP TYPE "SupplierAuditAction";

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "activity" TEXT NOT NULL,
    "category" "AuditLogCategory" NOT NULL,
    "requestId" UUID,
    "supplierId" UUID,
    "userId" UUID,
    "description" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "audit_logs_requestId_idx" ON "audit_logs"("requestId");

-- CreateIndex
CREATE INDEX "audit_logs_supplierId_idx" ON "audit_logs"("supplierId");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_category_idx" ON "audit_logs"("category");

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "requisitions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

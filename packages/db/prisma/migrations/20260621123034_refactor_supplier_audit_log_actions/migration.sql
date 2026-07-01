/*
  Warnings:

  - You are about to drop the column `section` on the `supplier_onboarding_audit_logs` table. All the data in the column will be lost.
  - Added the required column `action` to the `supplier_onboarding_audit_logs` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "SupplierAuditAction" AS ENUM ('CREATED', 'INVITE_SENT', 'INVITE_RESENT', 'COMPANY_UPDATED', 'CONTACTS_UPDATED', 'ADDRESSES_UPDATED', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "supplier_onboarding_audit_logs" DROP COLUMN "section",
ADD COLUMN     "action" "SupplierAuditAction" NOT NULL,
ADD COLUMN     "description" TEXT,
ALTER COLUMN "changes" DROP NOT NULL;

-- DropEnum
DROP TYPE "SupplierOnboardingSection";

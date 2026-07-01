/*
  Warnings:

  - The values [REJECTED] on the enum `RequisitionLineItemStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "RequisitionLineItemStatus_new" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'RETURNED', 'CANCELLED');
ALTER TABLE "public"."requisition_lines_items" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "requisition_lines_items" ALTER COLUMN "status" TYPE "RequisitionLineItemStatus_new" USING ("status"::text::"RequisitionLineItemStatus_new");
ALTER TYPE "RequisitionLineItemStatus" RENAME TO "RequisitionLineItemStatus_old";
ALTER TYPE "RequisitionLineItemStatus_new" RENAME TO "RequisitionLineItemStatus";
DROP TYPE "public"."RequisitionLineItemStatus_old";
ALTER TABLE "requisition_lines_items" ALTER COLUMN "status" SET DEFAULT 'PENDING_APPROVAL';
COMMIT;

-- AlterTable
ALTER TABLE "requisition_lines_items" ADD COLUMN     "rejectionReason" TEXT;

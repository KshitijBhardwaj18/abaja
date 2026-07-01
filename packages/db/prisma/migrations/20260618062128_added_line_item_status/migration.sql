-- CreateEnum
CREATE TYPE "RequisitionLineItemStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'CANCELLED');

-- AlterTable
ALTER TABLE "requisition_lines_items" ADD COLUMN     "status" "RequisitionLineItemStatus" NOT NULL DEFAULT 'PENDING_APPROVAL';

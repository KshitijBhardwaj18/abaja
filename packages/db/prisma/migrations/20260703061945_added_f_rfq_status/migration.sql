-- CreateEnum
CREATE TYPE "FreightRequestStatus" AS ENUM ('NOT_SENT', 'RFQ_SENT', 'PO_ISSUED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED');

-- AlterTable
ALTER TABLE "freight_requests" ADD COLUMN     "status" "FreightRequestStatus" NOT NULL DEFAULT 'NOT_SENT';

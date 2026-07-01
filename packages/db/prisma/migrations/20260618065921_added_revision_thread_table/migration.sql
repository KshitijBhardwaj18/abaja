-- AlterTable
ALTER TABLE "requisitions" ADD COLUMN     "returnFrom" TEXT;

-- CreateTable
CREATE TABLE "requisition_revision_threads" (
    "id" UUID NOT NULL,
    "requisitionId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "comments" TEXT NOT NULL,
    "type" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requisition_revision_threads_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "requisition_revision_threads" ADD CONSTRAINT "requisition_revision_threads_requisitionId_fkey" FOREIGN KEY ("requisitionId") REFERENCES "requisitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_revision_threads" ADD CONSTRAINT "requisition_revision_threads_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "ImportDocumentType" AS ENUM ('PERMIT', 'EXEMPTION');

-- CreateEnum
CREATE TYPE "ImportDocumentStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'EXPIRED', 'USED_UP');

-- CreateTable
CREATE TABLE "import_documents" (
    "id" UUID NOT NULL,
    "type" "ImportDocumentType" NOT NULL,
    "organisationId" UUID NOT NULL,
    "hsCode" TEXT NOT NULL,
    "itemDescription" TEXT NOT NULL,
    "expiryDate" TIMESTAMP(3),
    "originalQty" DECIMAL(12,4),
    "originalUom" TEXT,
    "availableQty" DECIMAL(12,4),
    "availableUom" TEXT,
    "notes" TEXT,
    "status" "ImportDocumentStatus" NOT NULL DEFAULT 'ACTIVE',
    "permitNumber" TEXT,
    "tradeName" TEXT,
    "manufacturer" TEXT,
    "category" TEXT,
    "exemptionNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "import_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_document_attachments" (
    "id" UUID NOT NULL,
    "documentId" UUID NOT NULL,
    "type" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "import_document_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "import_documents_type_idx" ON "import_documents"("type");

-- CreateIndex
CREATE INDEX "import_documents_organisationId_idx" ON "import_documents"("organisationId");

-- CreateIndex
CREATE INDEX "import_documents_status_idx" ON "import_documents"("status");

-- CreateIndex
CREATE INDEX "import_document_attachments_documentId_idx" ON "import_document_attachments"("documentId");

-- AddForeignKey
ALTER TABLE "import_documents" ADD CONSTRAINT "import_documents_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_document_attachments" ADD CONSTRAINT "import_document_attachments_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "import_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "po_lines_items" ADD COLUMN     "importDocumentId" UUID;

-- CreateTable
CREATE TABLE "box_labels" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "refNumber" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sizeL" INTEGER,
    "sizeB" INTEGER,
    "sizeH" INTEGER,
    "colour" TEXT,
    "board" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "box_labels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cartons" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT,
    "organisationId" UUID NOT NULL,
    "categoryId" UUID,
    "description" TEXT,
    "boxType" TEXT,
    "topLiner" TEXT,
    "fluteType" TEXT,
    "plyCount" INTEGER,
    "printFinish" TEXT,
    "gsm" INTEGER,
    "lengthMm" INTEGER,
    "widthMm" INTEGER,
    "heightMm" INTEGER,
    "uom" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cartons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "box_labels_code_key" ON "box_labels"("code");

-- CreateIndex
CREATE INDEX "box_labels_isActive_idx" ON "box_labels"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "cartons_code_key" ON "cartons"("code");

-- CreateIndex
CREATE INDEX "cartons_organisationId_idx" ON "cartons"("organisationId");

-- CreateIndex
CREATE INDEX "cartons_categoryId_idx" ON "cartons"("categoryId");

-- CreateIndex
CREATE INDEX "cartons_isActive_idx" ON "cartons"("isActive");

-- AddForeignKey
ALTER TABLE "po_lines_items" ADD CONSTRAINT "po_lines_items_importDocumentId_fkey" FOREIGN KEY ("importDocumentId") REFERENCES "import_documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cartons" ADD CONSTRAINT "cartons_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cartons" ADD CONSTRAINT "cartons_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

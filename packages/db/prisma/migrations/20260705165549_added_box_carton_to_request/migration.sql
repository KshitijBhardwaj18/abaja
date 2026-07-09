-- AlterTable
ALTER TABLE "box_labels" ADD COLUMN     "categoryId" UUID;

-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "showBoxSpec" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showCartonSpec" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "items" ALTER COLUMN "uom" DROP NOT NULL;

-- CreateTable
CREATE TABLE "requisition_line_carton_specs" (
    "id" UUID NOT NULL,
    "lineId" UUID NOT NULL,
    "sourceCartonId" UUID,
    "boxType" TEXT,
    "fluteType" TEXT,
    "plyCount" INTEGER,
    "topLiner" TEXT,
    "printFinish" TEXT,
    "gsm" INTEGER,
    "lengthMm" INTEGER,
    "widthMm" INTEGER,
    "heightMm" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requisition_line_carton_specs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "requisition_line_box_specs" (
    "id" UUID NOT NULL,
    "lineId" UUID NOT NULL,
    "sourceBoxLabelId" UUID,
    "code" TEXT,
    "refNumber" TEXT,
    "description" TEXT,
    "sizeL" INTEGER,
    "sizeB" INTEGER,
    "sizeH" INTEGER,
    "colour" TEXT,
    "board" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "requisition_line_box_specs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "requisition_line_carton_specs_lineId_key" ON "requisition_line_carton_specs"("lineId");

-- CreateIndex
CREATE INDEX "requisition_line_carton_specs_sourceCartonId_idx" ON "requisition_line_carton_specs"("sourceCartonId");

-- CreateIndex
CREATE UNIQUE INDEX "requisition_line_box_specs_lineId_key" ON "requisition_line_box_specs"("lineId");

-- CreateIndex
CREATE INDEX "requisition_line_box_specs_sourceBoxLabelId_idx" ON "requisition_line_box_specs"("sourceBoxLabelId");

-- CreateIndex
CREATE INDEX "box_labels_categoryId_idx" ON "box_labels"("categoryId");

-- AddForeignKey
ALTER TABLE "requisition_line_carton_specs" ADD CONSTRAINT "requisition_line_carton_specs_lineId_fkey" FOREIGN KEY ("lineId") REFERENCES "requisition_lines_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_line_carton_specs" ADD CONSTRAINT "requisition_line_carton_specs_sourceCartonId_fkey" FOREIGN KEY ("sourceCartonId") REFERENCES "cartons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_line_box_specs" ADD CONSTRAINT "requisition_line_box_specs_lineId_fkey" FOREIGN KEY ("lineId") REFERENCES "requisition_lines_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "requisition_line_box_specs" ADD CONSTRAINT "requisition_line_box_specs_sourceBoxLabelId_fkey" FOREIGN KEY ("sourceBoxLabelId") REFERENCES "box_labels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "box_labels" ADD CONSTRAINT "box_labels_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

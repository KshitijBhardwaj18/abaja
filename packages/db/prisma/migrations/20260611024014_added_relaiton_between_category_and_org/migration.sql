-- CreateTable
CREATE TABLE "organisation_categories" (
    "id" UUID NOT NULL,
    "organisationId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "organisation_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "organisation_categories_categoryId_idx" ON "organisation_categories"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "organisation_categories_organisationId_categoryId_key" ON "organisation_categories"("organisationId", "categoryId");

-- AddForeignKey
ALTER TABLE "organisation_categories" ADD CONSTRAINT "organisation_categories_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organisation_categories" ADD CONSTRAINT "organisation_categories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "user_organisations" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "organisationId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_organisations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_organisations_organisationId_idx" ON "user_organisations"("organisationId");

-- CreateIndex
CREATE UNIQUE INDEX "user_organisations_userId_organisationId_key" ON "user_organisations"("userId", "organisationId");

-- AddForeignKey
ALTER TABLE "user_organisations" ADD CONSTRAINT "user_organisations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_organisations" ADD CONSTRAINT "user_organisations_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "organisations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

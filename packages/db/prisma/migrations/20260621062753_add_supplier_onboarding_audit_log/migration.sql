-- CreateEnum
CREATE TYPE "SupplierOnboardingSection" AS ENUM ('COMPANY', 'CONTACTS', 'ADDRESSES', 'STATUS');

-- CreateTable
CREATE TABLE "supplier_onboarding_audit_logs" (
    "id" UUID NOT NULL,
    "supplierId" UUID NOT NULL,
    "actorId" UUID NOT NULL,
    "section" "SupplierOnboardingSection" NOT NULL,
    "changes" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_onboarding_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "supplier_onboarding_audit_logs_supplierId_createdAt_idx" ON "supplier_onboarding_audit_logs"("supplierId", "createdAt");

-- AddForeignKey
ALTER TABLE "supplier_onboarding_audit_logs" ADD CONSTRAINT "supplier_onboarding_audit_logs_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_onboarding_audit_logs" ADD CONSTRAINT "supplier_onboarding_audit_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

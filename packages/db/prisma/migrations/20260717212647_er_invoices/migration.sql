-- CreateEnum
CREATE TYPE "InvoicePaymentStatus" AS ENUM ('PAYMENT_PENDING', 'PARTIALLY_PAID', 'FULLY_PAID', 'OVERDUE');

-- CreateEnum
CREATE TYPE "InvoicePaymentRowStatus" AS ENUM ('OPEN', 'PAID');

-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "billingInvoiceId" UUID;

-- CreateTable
CREATE TABLE "supplier_invoices" (
    "id" UUID NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "purchaseOrderId" UUID NOT NULL,
    "invoiceDate" TIMESTAMP(3),
    "dueDate" TIMESTAMP(3) NOT NULL,
    "currency" TEXT NOT NULL,
    "amount" DECIMAL(18,4),
    "exchangeRate" DECIMAL(18,4) NOT NULL,
    "vatRate" TEXT NOT NULL,
    "vatAmountRo" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "totalWithVatRo" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "finalPayableRo" DECIMAL(18,4) NOT NULL,
    "remark" TEXT,
    "status" "InvoicePaymentStatus" NOT NULL DEFAULT 'PAYMENT_PENDING',
    "createdById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "supplier_invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supplier_invoice_payments" (
    "id" UUID NOT NULL,
    "supplierInvoiceId" UUID NOT NULL,
    "currency" TEXT NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "paidDate" TIMESTAMP(3),
    "attachmentUrl" TEXT,
    "attachmentMeta" JSONB,
    "status" "InvoicePaymentRowStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "supplier_invoice_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "supplier_invoices_purchaseOrderId_idx" ON "supplier_invoices"("purchaseOrderId");

-- CreateIndex
CREATE INDEX "supplier_invoices_status_idx" ON "supplier_invoices"("status");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_invoices_purchaseOrderId_invoiceNumber_key" ON "supplier_invoices"("purchaseOrderId", "invoiceNumber");

-- CreateIndex
CREATE INDEX "supplier_invoice_payments_supplierInvoiceId_idx" ON "supplier_invoice_payments"("supplierInvoiceId");

-- CreateIndex
CREATE INDEX "audit_logs_billingInvoiceId_idx" ON "audit_logs"("billingInvoiceId");

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_billingInvoiceId_fkey" FOREIGN KEY ("billingInvoiceId") REFERENCES "supplier_invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_invoices" ADD CONSTRAINT "supplier_invoices_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "purchase_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_invoices" ADD CONSTRAINT "supplier_invoices_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplier_invoice_payments" ADD CONSTRAINT "supplier_invoice_payments_supplierInvoiceId_fkey" FOREIGN KEY ("supplierInvoiceId") REFERENCES "supplier_invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

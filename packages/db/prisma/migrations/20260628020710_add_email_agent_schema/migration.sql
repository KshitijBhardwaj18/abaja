/*
  Warnings:

  - A unique constraint covering the columns `[ticketRef]` on the table `rfq_supplier_selections` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "QuoteSource" AS ENUM ('MANUAL', 'AI');

-- CreateEnum
CREATE TYPE "InboundEmailStatus" AS ENUM ('QUEUED', 'PROCESSING', 'PROCESSED', 'FAILED');

-- CreateEnum
CREATE TYPE "EmailMatchMethod" AS ENUM ('THREAD', 'SENDER', 'TICKET', 'MANUAL');

-- CreateEnum
CREATE TYPE "EmailIntent" AS ENUM ('QUOTE', 'QUESTION', 'DECLINE', 'OTHER');

-- CreateEnum
CREATE TYPE "EmailActionTag" AS ENUM ('TO_REVIEW', 'TO_RESPOND', 'AWAITING_SUPPLIER', 'INFORMATIONAL', 'IGNORED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "QuoteReviewStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DISCARDED');

-- CreateEnum
CREATE TYPE "OutboundEmailCategory" AS ENUM ('QUESTION_ANSWER', 'CLARIFICATION', 'ACK', 'REMINDER');

-- CreateEnum
CREATE TYPE "OutboundEmailStatus" AS ENUM ('DRAFT', 'SENT', 'FAILED', 'DISCARDED');

-- CreateEnum
CREATE TYPE "EmailAgentAction" AS ENUM ('RFQ_EMAILED', 'EMAIL_POLLED', 'EMAIL_MATCHED', 'EMAIL_UNMATCHED', 'QUOTE_EXTRACTED', 'QUOTE_CONFIRMED', 'REPLY_DRAFTED', 'REPLY_SENT', 'ERROR');

-- AlterEnum
ALTER TYPE "RfqSupplierStatus" ADD VALUE 'QUOTE_DRAFTED';

-- AlterTable
ALTER TABLE "rfq_supplier_selections" ADD COLUMN     "emailConversationId" TEXT,
ADD COLUMN     "emailMessageId" TEXT,
ADD COLUMN     "emailSentAt" TIMESTAMP(3),
ADD COLUMN     "lastInboundAt" TIMESTAMP(3),
ADD COLUMN     "quoteSource" "QuoteSource",
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedById" UUID,
ADD COLUMN     "ticketRef" TEXT;

-- AlterTable
ALTER TABLE "suppliers" ADD COLUMN     "knownEmailAliases" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "inbound_emails" (
    "id" UUID NOT NULL,
    "outlookMessageId" TEXT NOT NULL,
    "conversationId" TEXT,
    "fromAddress" TEXT NOT NULL,
    "fromDomain" TEXT NOT NULL,
    "toRecipients" TEXT[],
    "ccRecipients" TEXT[],
    "subject" TEXT,
    "bodyText" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "hasAttachments" BOOLEAN NOT NULL DEFAULT false,
    "processingStatus" "InboundEmailStatus" NOT NULL DEFAULT 'QUEUED',
    "matchMethod" "EmailMatchMethod",
    "matchConfidence" DECIMAL(4,3),
    "matchedRfqSupplierId" UUID,
    "intent" "EmailIntent",
    "actionTag" "EmailActionTag",
    "aiReasoning" TEXT,
    "errorMessage" TEXT,
    "extractedAt" TIMESTAMP(3),
    "reviewStatus" "QuoteReviewStatus",
    "lineEvidence" JSONB,
    "missingFields" JSONB,
    "openQuestions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inbound_emails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inbound_email_attachments" (
    "id" UUID NOT NULL,
    "inboundEmailId" UUID NOT NULL,
    "fileName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "storageKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inbound_email_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "outbound_emails" (
    "id" UUID NOT NULL,
    "rfqSupplierId" UUID NOT NULL,
    "inboundEmailId" UUID,
    "category" "OutboundEmailCategory" NOT NULL,
    "status" "OutboundEmailStatus" NOT NULL DEFAULT 'DRAFT',
    "bodyText" TEXT NOT NULL,
    "aiReasoning" TEXT,
    "replyToMessageId" TEXT,
    "sentAt" TIMESTAMP(3),
    "sentById" UUID,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "outbound_emails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_agent_logs" (
    "id" UUID NOT NULL,
    "action" "EmailAgentAction" NOT NULL,
    "description" TEXT NOT NULL,
    "rfqId" UUID,
    "rfqSupplierId" UUID,
    "inboundEmailId" UUID,
    "outboundEmailId" UUID,
    "metadata" JSONB,
    "success" BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "email_agent_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "inbound_emails_outlookMessageId_key" ON "inbound_emails"("outlookMessageId");

-- CreateIndex
CREATE INDEX "inbound_emails_processingStatus_idx" ON "inbound_emails"("processingStatus");

-- CreateIndex
CREATE INDEX "inbound_emails_actionTag_receivedAt_idx" ON "inbound_emails"("actionTag", "receivedAt");

-- CreateIndex
CREATE INDEX "inbound_emails_matchedRfqSupplierId_idx" ON "inbound_emails"("matchedRfqSupplierId");

-- CreateIndex
CREATE INDEX "inbound_email_attachments_inboundEmailId_idx" ON "inbound_email_attachments"("inboundEmailId");

-- CreateIndex
CREATE INDEX "outbound_emails_rfqSupplierId_idx" ON "outbound_emails"("rfqSupplierId");

-- CreateIndex
CREATE INDEX "outbound_emails_inboundEmailId_idx" ON "outbound_emails"("inboundEmailId");

-- CreateIndex
CREATE INDEX "outbound_emails_status_idx" ON "outbound_emails"("status");

-- CreateIndex
CREATE INDEX "email_agent_logs_createdAt_idx" ON "email_agent_logs"("createdAt");

-- CreateIndex
CREATE INDEX "email_agent_logs_rfqSupplierId_createdAt_idx" ON "email_agent_logs"("rfqSupplierId", "createdAt");

-- CreateIndex
CREATE INDEX "email_agent_logs_rfqId_createdAt_idx" ON "email_agent_logs"("rfqId", "createdAt");

-- CreateIndex
CREATE INDEX "email_agent_logs_inboundEmailId_idx" ON "email_agent_logs"("inboundEmailId");

-- CreateIndex
CREATE UNIQUE INDEX "rfq_supplier_selections_ticketRef_key" ON "rfq_supplier_selections"("ticketRef");

-- CreateIndex
CREATE INDEX "rfq_supplier_selections_emailConversationId_idx" ON "rfq_supplier_selections"("emailConversationId");

-- AddForeignKey
ALTER TABLE "inbound_emails" ADD CONSTRAINT "inbound_emails_matchedRfqSupplierId_fkey" FOREIGN KEY ("matchedRfqSupplierId") REFERENCES "rfq_supplier_selections"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inbound_email_attachments" ADD CONSTRAINT "inbound_email_attachments_inboundEmailId_fkey" FOREIGN KEY ("inboundEmailId") REFERENCES "inbound_emails"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "outbound_emails" ADD CONSTRAINT "outbound_emails_rfqSupplierId_fkey" FOREIGN KEY ("rfqSupplierId") REFERENCES "rfq_supplier_selections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "ReplyState" AS ENUM ('NONE', 'NEEDS_REPLY', 'ANSWERED');

-- AlterTable
ALTER TABLE "inbound_emails" ADD COLUMN     "answeredQuestions" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "replyState" "ReplyState" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "supersededById" UUID;

-- AddForeignKey
ALTER TABLE "inbound_emails" ADD CONSTRAINT "inbound_emails_supersededById_fkey" FOREIGN KEY ("supersededById") REFERENCES "inbound_emails"("id") ON DELETE SET NULL ON UPDATE CASCADE;

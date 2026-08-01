/*
  Warnings:

  - You are about to drop the `daily_contract_documents` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "daily_contract_documents" DROP CONSTRAINT "daily_contract_documents_dailyContractId_fkey";

-- DropForeignKey
ALTER TABLE "daily_contract_documents" DROP CONSTRAINT "daily_contract_documents_documentTypeId_fkey";

-- DropTable
DROP TABLE "daily_contract_documents";

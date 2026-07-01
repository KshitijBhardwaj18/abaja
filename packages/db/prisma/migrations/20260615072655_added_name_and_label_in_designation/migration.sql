/*
  Warnings:

  - Added the required column `label` to the `designations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "designations" ADD COLUMN     "label" TEXT NOT NULL;

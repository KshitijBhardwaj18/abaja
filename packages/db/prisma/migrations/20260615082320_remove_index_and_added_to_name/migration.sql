/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `designations` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "designations_name_level_key";

-- CreateIndex
CREATE UNIQUE INDEX "designations_name_key" ON "designations"("name");

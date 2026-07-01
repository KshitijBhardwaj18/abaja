/*
  Warnings:

  - The values [ITEMS,SERVICES] on the enum `LineType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "LineType_new" AS ENUM ('ITEM', 'SERVICE');
ALTER TABLE "requisitions" ALTER COLUMN "lineType" TYPE "LineType_new" USING ("lineType"::text::"LineType_new");
ALTER TYPE "LineType" RENAME TO "LineType_old";
ALTER TYPE "LineType_new" RENAME TO "LineType";
DROP TYPE "public"."LineType_old";
COMMIT;

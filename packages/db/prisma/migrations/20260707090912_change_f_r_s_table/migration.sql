/*
  Warnings:

  - The values [DRAFT] on the enum `RequisitionStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `carrier` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destCfsLcl` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destContainerCleaning` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destCsc` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destCustomsClearance` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destDoFee` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destDocFee` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destDthc` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destEdiSystemFee` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destEmptyReturn` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destIsps` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destOtherLocal` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destPortSecurity` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destReeferMonitoring` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destRegionalCost` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destScanInspection` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destSealFee` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destTruckingDelivery` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `destWarSurcharge` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freeDemurrageDays` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freeDemurrageRate` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freeDetentionDays` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freeDetentionRate` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freeStorageDays` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `freeStorageRate` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `minimumCharge` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originBaf` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originBaseFreight` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originBlAwbFee` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originCaf` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originCongestion` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originDgSurcharge` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originEquipImbalance` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originGri` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originInsurance` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originLss` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originOogLashing` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originPss` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originReefer` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `originWarRisk` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `rateBasis` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - You are about to drop the column `remarks` on the `freight_request_suppliers` table. All the data in the column will be lost.
  - The `certifications` column on the `freight_request_suppliers` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "RequisitionStatus_new" AS ENUM ('PENDING_FM', 'PENDING_PH', 'SOURCING', 'COMPARISON', 'ORDERED', 'CLOSED', 'REJECTED', 'WITHDRAWN', 'NEEDS_REVISION');
ALTER TABLE "public"."requisitions" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "requisitions" ALTER COLUMN "status" TYPE "RequisitionStatus_new" USING ("status"::text::"RequisitionStatus_new");
ALTER TYPE "RequisitionStatus" RENAME TO "RequisitionStatus_old";
ALTER TYPE "RequisitionStatus_new" RENAME TO "RequisitionStatus";
DROP TYPE "public"."RequisitionStatus_old";
COMMIT;

-- AlterTable
ALTER TABLE "freight_request_suppliers" DROP COLUMN "carrier",
DROP COLUMN "destCfsLcl",
DROP COLUMN "destContainerCleaning",
DROP COLUMN "destCsc",
DROP COLUMN "destCustomsClearance",
DROP COLUMN "destDoFee",
DROP COLUMN "destDocFee",
DROP COLUMN "destDthc",
DROP COLUMN "destEdiSystemFee",
DROP COLUMN "destEmptyReturn",
DROP COLUMN "destIsps",
DROP COLUMN "destOtherLocal",
DROP COLUMN "destPortSecurity",
DROP COLUMN "destReeferMonitoring",
DROP COLUMN "destRegionalCost",
DROP COLUMN "destScanInspection",
DROP COLUMN "destSealFee",
DROP COLUMN "destTruckingDelivery",
DROP COLUMN "destWarSurcharge",
DROP COLUMN "freeDemurrageDays",
DROP COLUMN "freeDemurrageRate",
DROP COLUMN "freeDetentionDays",
DROP COLUMN "freeDetentionRate",
DROP COLUMN "freeStorageDays",
DROP COLUMN "freeStorageRate",
DROP COLUMN "minimumCharge",
DROP COLUMN "originBaf",
DROP COLUMN "originBaseFreight",
DROP COLUMN "originBlAwbFee",
DROP COLUMN "originCaf",
DROP COLUMN "originCongestion",
DROP COLUMN "originDgSurcharge",
DROP COLUMN "originEquipImbalance",
DROP COLUMN "originGri",
DROP COLUMN "originInsurance",
DROP COLUMN "originLss",
DROP COLUMN "originOogLashing",
DROP COLUMN "originPss",
DROP COLUMN "originReefer",
DROP COLUMN "originWarRisk",
DROP COLUMN "rateBasis",
DROP COLUMN "remarks",
ADD COLUMN     "destinationSubtotal" DECIMAL(18,4),
ADD COLUMN     "freightSubtotal" DECIMAL(18,4),
ADD COLUMN     "originSubtotal" DECIMAL(18,4),
DROP COLUMN "certifications",
ADD COLUMN     "certifications" TEXT[];

-- AlterTable
ALTER TABLE "requisitions" ALTER COLUMN "status" DROP DEFAULT;

-- AlterEnum: rename BY_* → AIR/SEA/ROAD/COURIER (map existing rows)
BEGIN;
CREATE TYPE "ModeOfTransport_new" AS ENUM ('AIR', 'SEA', 'ROAD', 'COURIER');

ALTER TABLE "purchase_orders" ALTER COLUMN "modeOfTransport" TYPE "ModeOfTransport_new" USING (
  CASE "modeOfTransport"::text
    WHEN 'BY_AIR' THEN 'AIR'
    WHEN 'BY_SEA' THEN 'SEA'
    WHEN 'BY_ROAD' THEN 'ROAD'
    WHEN 'BY_COURIER' THEN 'COURIER'
    ELSE "modeOfTransport"::text
  END::"ModeOfTransport_new"
);

ALTER TABLE "freight_requests" ALTER COLUMN "modeOfTransport" TYPE "ModeOfTransport_new" USING (
  CASE "modeOfTransport"::text
    WHEN 'BY_AIR' THEN 'AIR'
    WHEN 'BY_SEA' THEN 'SEA'
    WHEN 'BY_ROAD' THEN 'ROAD'
    WHEN 'BY_COURIER' THEN 'COURIER'
    ELSE "modeOfTransport"::text
  END::"ModeOfTransport_new"
);

ALTER TYPE "ModeOfTransport" RENAME TO "ModeOfTransport_old";
ALTER TYPE "ModeOfTransport_new" RENAME TO "ModeOfTransport";
DROP TYPE "public"."ModeOfTransport_old";
COMMIT;

-- CreateTable
CREATE TABLE "freight_purchase_order_trackings" (
    "id" UUID NOT NULL,
    "freightPurchaseOrderId" UUID NOT NULL,
    "trackingCoordinatorId" UUID,
    "airlineId" UUID,
    "masterAwbNo" TEXT,
    "houseAwbNo" TEXT,
    "flightPrefix" TEXT,
    "flightNumber" TEXT,
    "fromPortId" UUID,
    "toPortId" UUID,
    "etdDate" TIMESTAMP(3),
    "etaDate" TIMESTAMP(3),
    "bookingCompleted" BOOLEAN NOT NULL DEFAULT false,
    "atdDate" TIMESTAMP(3),
    "transitCompleted" BOOLEAN NOT NULL DEFAULT false,
    "ataDate" TIMESTAMP(3),
    "customsAgentId" UUID,
    "arrivalNoticeDate" TIMESTAMP(3),
    "customsBayanNo" TEXT,
    "customsBayanDate" TIMESTAMP(3),
    "customsCompleted" BOOLEAN NOT NULL DEFAULT false,
    "deliveryCompleted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_purchase_order_trackings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freight_tracking_transit_legs" (
    "id" UUID NOT NULL,
    "trackingId" UUID NOT NULL,
    "legOrder" INTEGER NOT NULL,
    "mode" "ModeOfTransport" NOT NULL,
    "airlineId" UUID,
    "masterAwbNo" TEXT,
    "houseAwbNo" TEXT,
    "flightPrefix" TEXT,
    "flightNumber" TEXT,
    "fromPortId" UUID,
    "toPortId" UUID,
    "containerTypeId" UUID,
    "shippingLine" TEXT,
    "masterBlNo" TEXT,
    "houseBlNo" TEXT,
    "vesselVoyageNo" TEXT,
    "containerNosSeal" TEXT,
    "numberOfContainers" INTEGER,
    "deliveryOrderDate" TIMESTAMP(3),
    "transporterName" TEXT,
    "vehicleTruckNo" TEXT,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "consignmentCmrNo" TEXT,
    "borderCrossingDate" TIMESTAMP(3),
    "courierCompany" TEXT,
    "waybillTrackingNo" TEXT,
    "courierAccountRef" TEXT,
    "arrivalNoticeDate" TIMESTAMP(3),
    "bayanNo" TEXT,
    "bayanDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_tracking_transit_legs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freight_tracking_delivery_legs" (
    "id" UUID NOT NULL,
    "trackingId" UUID NOT NULL,
    "fromPortId" UUID,
    "pickupDate" TIMESTAMP(3),
    "toAddress" TEXT,
    "deliveryDate" TIMESTAMP(3),
    "transporterName" TEXT,
    "vehicleTruckNo" TEXT,
    "driverName" TEXT,
    "driverPhone" TEXT,
    "consignmentCmrNo" TEXT,
    "actualDeliveryDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freight_tracking_delivery_legs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "freight_purchase_order_trackings_freightPurchaseOrderId_key" ON "freight_purchase_order_trackings"("freightPurchaseOrderId");

-- CreateIndex
CREATE UNIQUE INDEX "freight_tracking_delivery_legs_trackingId_key" ON "freight_tracking_delivery_legs"("trackingId");

-- AddForeignKey
ALTER TABLE "freight_purchase_order_trackings" ADD CONSTRAINT "freight_purchase_order_trackings_freightPurchaseOrderId_fkey" FOREIGN KEY ("freightPurchaseOrderId") REFERENCES "freight_purchase_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_trackings" ADD CONSTRAINT "freight_purchase_order_trackings_trackingCoordinatorId_fkey" FOREIGN KEY ("trackingCoordinatorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_trackings" ADD CONSTRAINT "freight_purchase_order_trackings_airlineId_fkey" FOREIGN KEY ("airlineId") REFERENCES "airlines"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_trackings" ADD CONSTRAINT "freight_purchase_order_trackings_fromPortId_fkey" FOREIGN KEY ("fromPortId") REFERENCES "port_and_airports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_trackings" ADD CONSTRAINT "freight_purchase_order_trackings_toPortId_fkey" FOREIGN KEY ("toPortId") REFERENCES "port_and_airports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_purchase_order_trackings" ADD CONSTRAINT "freight_purchase_order_trackings_customsAgentId_fkey" FOREIGN KEY ("customsAgentId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_transit_legs" ADD CONSTRAINT "freight_tracking_transit_legs_trackingId_fkey" FOREIGN KEY ("trackingId") REFERENCES "freight_purchase_order_trackings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_transit_legs" ADD CONSTRAINT "freight_tracking_transit_legs_airlineId_fkey" FOREIGN KEY ("airlineId") REFERENCES "airlines"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_transit_legs" ADD CONSTRAINT "freight_tracking_transit_legs_fromPortId_fkey" FOREIGN KEY ("fromPortId") REFERENCES "port_and_airports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_transit_legs" ADD CONSTRAINT "freight_tracking_transit_legs_toPortId_fkey" FOREIGN KEY ("toPortId") REFERENCES "port_and_airports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_transit_legs" ADD CONSTRAINT "freight_tracking_transit_legs_containerTypeId_fkey" FOREIGN KEY ("containerTypeId") REFERENCES "container_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_delivery_legs" ADD CONSTRAINT "freight_tracking_delivery_legs_trackingId_fkey" FOREIGN KEY ("trackingId") REFERENCES "freight_purchase_order_trackings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freight_tracking_delivery_legs" ADD CONSTRAINT "freight_tracking_delivery_legs_fromPortId_fkey" FOREIGN KEY ("fromPortId") REFERENCES "port_and_airports"("id") ON DELETE SET NULL ON UPDATE CASCADE;

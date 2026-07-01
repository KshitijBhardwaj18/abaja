-- CreateEnum
CREATE TYPE "PortAndAirportType" AS ENUM ('PORT', 'AIRPORT');

-- CreateTable
CREATE TABLE "port_and_airports" (
    "id" UUID NOT NULL,
    "type" "PortAndAirportType" NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT,
    "country" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "port_and_airports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "port_and_airports_code_key" ON "port_and_airports"("code");

// IMPORTANT:
// This script is used to seed all the units of measure.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type UomConfig = {
	uom: string;
	uomDesc: string;
	uomClass: string;
	uomClassDesc: string;
};

const UOMS: UomConfig[] = [
	{
		uom: 'KG',
		uomDesc: 'Kilogram',
		uomClass: 'WEIGHT',
		uomClassDesc: 'Weight Measurements',
	},
	{
		uom: 'GM',
		uomDesc: 'Gram',
		uomClass: 'WEIGHT',
		uomClassDesc: 'Weight Measurements',
	},
	{
		uom: 'MG',
		uomDesc: 'Milligram',
		uomClass: 'WEIGHT',
		uomClassDesc: 'Weight Measurements',
	},
	{
		uom: 'TON',
		uomDesc: 'Metric Ton',
		uomClass: 'WEIGHT',
		uomClassDesc: 'Weight Measurements',
	},
	{
		uom: 'LB',
		uomDesc: 'Pound',
		uomClass: 'WEIGHT',
		uomClassDesc: 'Weight Measurements',
	},
	{
		uom: 'LTR',
		uomDesc: 'Litre',
		uomClass: 'VOLUME',
		uomClassDesc: 'Volume Measurements',
	},
	{
		uom: 'ML',
		uomDesc: 'Millilitre',
		uomClass: 'VOLUME',
		uomClassDesc: 'Volume Measurements',
	},
	{
		uom: 'GAL',
		uomDesc: 'Gallon',
		uomClass: 'VOLUME',
		uomClassDesc: 'Volume Measurements',
	},
	{
		uom: 'CBM',
		uomDesc: 'Cubic Metre',
		uomClass: 'VOLUME',
		uomClassDesc: 'Volume Measurements',
	},
	{
		uom: 'MTR',
		uomDesc: 'Metre',
		uomClass: 'LENGTH',
		uomClassDesc: 'Length Measurements',
	},
	{
		uom: 'CM',
		uomDesc: 'Centimetre',
		uomClass: 'LENGTH',
		uomClassDesc: 'Length Measurements',
	},
	{
		uom: 'MM',
		uomDesc: 'Millimetre',
		uomClass: 'LENGTH',
		uomClassDesc: 'Length Measurements',
	},
	{
		uom: 'FT',
		uomDesc: 'Foot',
		uomClass: 'LENGTH',
		uomClassDesc: 'Length Measurements',
	},
	{
		uom: 'IN',
		uomDesc: 'Inch',
		uomClass: 'LENGTH',
		uomClassDesc: 'Length Measurements',
	},
	{
		uom: 'SQM',
		uomDesc: 'Square Metre',
		uomClass: 'AREA',
		uomClassDesc: 'Area Measurements',
	},
	{
		uom: 'SQFT',
		uomDesc: 'Square Foot',
		uomClass: 'AREA',
		uomClassDesc: 'Area Measurements',
	},
	{
		uom: 'PCS',
		uomDesc: 'Pieces',
		uomClass: 'QUANTITY',
		uomClassDesc: 'Quantity Units',
	},
	{
		uom: 'EA',
		uomDesc: 'Each',
		uomClass: 'QUANTITY',
		uomClassDesc: 'Quantity Units',
	},
	{
		uom: 'DZ',
		uomDesc: 'Dozen',
		uomClass: 'QUANTITY',
		uomClassDesc: 'Quantity Units',
	},
	{
		uom: 'BOX',
		uomDesc: 'Box',
		uomClass: 'PACKAGING',
		uomClassDesc: 'Packaging Units',
	},
	{
		uom: 'PKT',
		uomDesc: 'Packet',
		uomClass: 'PACKAGING',
		uomClassDesc: 'Packaging Units',
	},
	{
		uom: 'SET',
		uomDesc: 'Set',
		uomClass: 'PACKAGING',
		uomClassDesc: 'Packaging Units',
	},
	{
		uom: 'ROLL',
		uomDesc: 'Roll',
		uomClass: 'PACKAGING',
		uomClassDesc: 'Packaging Units',
	},
	{
		uom: 'PAL',
		uomDesc: 'Pallet',
		uomClass: 'PACKAGING',
		uomClassDesc: 'Packaging Units',
	},
];

export async function seedUoms(prisma: PrismaClient): Promise<void> {
	console.log('📏 Seeding units of measure...');

	for (const item of UOMS) {
		const existing = await prisma.uom.findUnique({
			where: { uom: item.uom },
		});

		if (existing) {
			await prisma.uom.update({
				where: { id: existing.id },
				data: {
					uomDesc: item.uomDesc,
					uomClass: item.uomClass,
					uomClassDesc: item.uomClassDesc,
				},
			});
			console.log(`  ✓ Updated UOM: ${item.uom} - ${item.uomDesc}`);
		} else {
			await prisma.uom.create({
				data: {
					uom: item.uom,
					uomDesc: item.uomDesc,
					uomClass: item.uomClass,
					uomClassDesc: item.uomClassDesc,
				},
			});
			console.log(`  ✓ Created UOM: ${item.uom} - ${item.uomDesc}`);
		}
	}

	console.log('✅ UOM seeding completed!');
}

export const description = 'Seed units of measure';

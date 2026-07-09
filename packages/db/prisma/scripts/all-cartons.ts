// IMPORTANT:
// This script is used to seed carton master data.
// It is idempotent - running it multiple times will not create duplicates.
// Requires organisations to be seeded first (looks up by code).

import { PrismaClient } from '../../generated/prisma';

type CartonConfig = {
	code: string;
	name: string;
	orgCode: string;
	boxType: string;
	fluteType: string;
	plyCount: number;
	lengthMm: number;
	widthMm: number;
	heightMm: number;
	isActive: boolean;
};

const CARTONS: CartonConfig[] = [
	{
		code: '1CTN5PLY',
		name: 'Shipper Carton 5-ply',
		orgCode: 'ADD',
		boxType: 'RSC',
		fluteType: 'BC',
		plyCount: 5,
		lengthMm: 400,
		widthMm: 300,
		heightMm: 250,
		isActive: true,
	},
	{
		code: '1CTN3PLY',
		name: 'Sachet Carton 3-ply',
		orgCode: 'ADD',
		boxType: 'RSC',
		fluteType: 'B',
		plyCount: 3,
		lengthMm: 350,
		widthMm: 250,
		heightMm: 200,
		isActive: true,
	},
	{
		code: '1CTNDIECUT',
		name: 'Hygiene Die-cut Tray',
		orgCode: 'ADD',
		boxType: 'Die-cut tray',
		fluteType: 'E',
		plyCount: 3,
		lengthMm: 320,
		widthMm: 240,
		heightMm: 120,
		isActive: false,
	},
];

export async function seedCartons(prisma: PrismaClient): Promise<void> {
	console.log('📦 Seeding cartons...');

	// Look up organisations by code
	const orgCodes = [...new Set(CARTONS.map((c) => c.orgCode))];
	const orgs = await prisma.organisation.findMany({
		where: { code: { in: orgCodes } },
		select: { id: true, code: true },
	});
	const orgMap = new Map(orgs.map((o) => [o.code, o.id]));

	const missing = orgCodes.filter((c) => !orgMap.has(c));
	if (missing.length > 0) {
		console.error(
			`  ✗ Missing organisations: ${missing.join(', ')}. Seed organisations first.`
		);
		return;
	}

	let created = 0;
	let updated = 0;

	for (const ct of CARTONS) {
		const organisationId = orgMap.get(ct.orgCode)!;
		const existing = await prisma.carton.findUnique({
			where: { code: ct.code },
		});

		const data = {
			name: ct.name,
			organisationId,
			boxType: ct.boxType,
			fluteType: ct.fluteType,
			plyCount: ct.plyCount,
			lengthMm: ct.lengthMm,
			widthMm: ct.widthMm,
			heightMm: ct.heightMm,
			isActive: ct.isActive,
		};

		if (existing) {
			await prisma.carton.update({ where: { id: existing.id }, data });
			updated++;
		} else {
			await prisma.carton.create({ data: { code: ct.code, ...data } });
			created++;
		}

		console.log(
			`  ✓ ${existing ? 'Updated' : 'Created'} carton: ${ct.name} (${ct.code})`
		);
	}

	console.log(`  ✓ Created ${created}, updated ${updated}`);
	console.log('✅ Cartons seeding completed!');
}

export const description = 'Seed carton master data';

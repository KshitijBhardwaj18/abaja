// IMPORTANT:
// This script is used to seed seaports into the ports_and_airports table.
// It is idempotent - running it multiple times will not create duplicates.

import { PortAndAirportType, PrismaClient } from '../../generated/prisma';

type SeaportConfig = {
	code: string;
	name: string;
	city: string;
	country: string;
};

const SEAPORTS: SeaportConfig[] = [
	{
		code: 'OMSOH',
		name: 'Port of Sohar',
		city: 'Sohar',
		country: 'Oman',
	},
	{
		code: 'OMSLL',
		name: 'Port of Salalah',
		city: 'Salalah',
		country: 'Oman',
	},
	{
		code: 'OMMCT',
		name: 'Port Sultan Qaboos',
		city: 'Muscat',
		country: 'Oman',
	},
	{
		code: 'OMDQM',
		name: 'Port of Duqm',
		city: 'Duqm',
		country: 'Oman',
	},
	{
		code: 'AEJEA',
		name: 'Jebel Ali Port',
		city: 'Dubai',
		country: 'United Arab Emirates',
	},
	{
		code: 'INNSA',
		name: 'Jawaharlal Nehru Port (Nhava Sheva)',
		city: 'Mumbai',
		country: 'India',
	},
	{
		code: 'CNSHA',
		name: 'Port of Shanghai',
		city: 'Shanghai',
		country: 'China',
	},
];

export async function seedSeaports(prisma: PrismaClient): Promise<void> {
	console.log('🚢 Seeding seaports...');

	for (const port of SEAPORTS) {
		const existing = await prisma.portAndAirport.findUnique({
			where: { code: port.code },
		});

		if (existing) {
			await prisma.portAndAirport.update({
				where: { id: existing.id },
				data: {
					name: port.name,
					city: port.city,
					country: port.country,
				},
			});
			console.log(`  ✓ Updated seaport: ${port.name} (${port.code})`);
		} else {
			await prisma.portAndAirport.create({
				data: {
					type: PortAndAirportType.PORT,
					code: port.code,
					name: port.name,
					city: port.city,
					country: port.country,
				},
			});
			console.log(`  ✓ Created seaport: ${port.name} (${port.code})`);
		}
	}

	console.log('✅ Seaports seeding completed!');
}

export const description = 'Seed seaports';

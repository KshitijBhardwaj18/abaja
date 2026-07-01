// IMPORTANT:
// This script is used to seed all airports from the data file.
// It is idempotent - running it multiple times will not create duplicates.

import { PortAndAirportType, type PrismaClient } from '../../generated/prisma';
import { AIRPORTS } from '../data/airports';

export async function seedAirports(prisma: PrismaClient): Promise<void> {
	console.log(`✈️  Seeding ${AIRPORTS.length} airports...`);

	for (const airport of AIRPORTS) {
		await prisma.portAndAirport.upsert({
			where: { code: airport.iata },
			update: {
				name: airport.iata,
				city: airport.city,
				country: airport.country,
			},
			create: {
				type: PortAndAirportType.AIRPORT,
				code: airport.iata,
				name: airport.iata,
				city: airport.city,
				country: airport.country,
			},
		});
	}

	console.log('✅ Airports seeding completed!');
}

export const description = 'Seed airports';

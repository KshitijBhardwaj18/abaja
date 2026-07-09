// IMPORTANT:
// This script is used to seed all airline master data.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type AirlineConfig = {
	code: string;
	name: string;
	country: string;
};

const AIRLINES: AirlineConfig[] = [
	{ code: 'WY', name: 'Oman Air', country: 'Oman' },
	{ code: 'EK', name: 'Emirates', country: 'United Arab Emirates' },
	{ code: 'EY', name: 'Etihad Airways', country: 'United Arab Emirates' },
	{ code: 'FZ', name: 'flydubai', country: 'United Arab Emirates' },
	{ code: 'QR', name: 'Qatar Airways', country: 'Qatar' },
	{ code: 'GF', name: 'Gulf Air', country: 'Bahrain' },
	{ code: 'SV', name: 'Saudia', country: 'Saudi Arabia' },
	{ code: 'XY', name: 'flynas', country: 'Saudi Arabia' },
	{ code: 'KU', name: 'Kuwait Airways', country: 'Kuwait' },
	{ code: 'J9', name: 'Jazeera Airways', country: 'Kuwait' },
	{ code: 'WJ', name: 'Salam Air', country: 'Oman' },
	{ code: 'ME', name: 'Middle East Airlines', country: 'Lebanon' },
	{ code: 'RJ', name: 'Royal Jordanian', country: 'Jordan' },
	{ code: 'MS', name: 'EgyptAir', country: 'Egypt' },
	{ code: 'IR', name: 'Iran Air', country: 'Iran' },
	{ code: 'AI', name: 'Air India', country: 'India' },
	{ code: '6E', name: 'IndiGo', country: 'India' },
	{ code: 'UK', name: 'Vistara', country: 'India' },
	{ code: 'TK', name: 'Turkish Airlines', country: 'Türkiye' },
	{
		code: 'PK',
		name: 'Pakistan International Airlines',
		country: 'Pakistan',
	},
	{ code: 'UL', name: 'SriLankan Airlines', country: 'Sri Lanka' },
	{
		code: 'BG',
		name: 'Biman Bangladesh Airlines',
		country: 'Bangladesh',
	},
	{ code: 'SQ', name: 'Singapore Airlines', country: 'Singapore' },
	{ code: 'CX', name: 'Cathay Pacific', country: 'Hong Kong' },
	{ code: 'CA', name: 'Air China', country: 'China' },
	{ code: 'CZ', name: 'China Southern Airlines', country: 'China' },
	{ code: 'MU', name: 'China Eastern Airlines', country: 'China' },
	{ code: 'NH', name: 'All Nippon Airways', country: 'Japan' },
	{ code: 'JL', name: 'Japan Airlines', country: 'Japan' },
	{ code: 'KE', name: 'Korean Air', country: 'South Korea' },
	{ code: 'OZ', name: 'Asiana Airlines', country: 'South Korea' },
	{ code: 'TG', name: 'Thai Airways', country: 'Thailand' },
	{ code: 'MH', name: 'Malaysia Airlines', country: 'Malaysia' },
	{ code: 'GA', name: 'Garuda Indonesia', country: 'Indonesia' },
	{ code: 'PR', name: 'Philippine Airlines', country: 'Philippines' },
	{ code: 'VN', name: 'Vietnam Airlines', country: 'Vietnam' },
	{ code: 'QF', name: 'Qantas', country: 'Australia' },
	{ code: 'NZ', name: 'Air New Zealand', country: 'New Zealand' },
	{ code: 'LH', name: 'Lufthansa', country: 'Germany' },
	{ code: 'BA', name: 'British Airways', country: 'United Kingdom' },
	{ code: 'VS', name: 'Virgin Atlantic', country: 'United Kingdom' },
	{ code: 'AF', name: 'Air France', country: 'France' },
	{
		code: 'KL',
		name: 'KLM Royal Dutch Airlines',
		country: 'Netherlands',
	},
	{ code: 'IB', name: 'Iberia', country: 'Spain' },
	{ code: 'AZ', name: 'ITA Airways', country: 'Italy' },
	{ code: 'LX', name: 'SWISS', country: 'Switzerland' },
	{ code: 'OS', name: 'Austrian Airlines', country: 'Austria' },
	{
		code: 'SK',
		name: 'SAS Scandinavian Airlines',
		country: 'Sweden',
	},
	{ code: 'AY', name: 'Finnair', country: 'Finland' },
	{ code: 'TP', name: 'TAP Air Portugal', country: 'Portugal' },
	{ code: 'SU', name: 'Aeroflot', country: 'Russia' },
	{ code: 'FR', name: 'Ryanair', country: 'Ireland' },
	{ code: 'U2', name: 'easyJet', country: 'United Kingdom' },
	{ code: 'AA', name: 'American Airlines', country: 'United States' },
	{ code: 'DL', name: 'Delta Air Lines', country: 'United States' },
	{ code: 'UA', name: 'United Airlines', country: 'United States' },
	{ code: 'B6', name: 'JetBlue Airways', country: 'United States' },
	{
		code: 'WN',
		name: 'Southwest Airlines',
		country: 'United States',
	},
	{ code: 'AC', name: 'Air Canada', country: 'Canada' },
	{ code: 'LA', name: 'LATAM Airlines', country: 'Chile' },
	{ code: 'AM', name: 'Aeroméxico', country: 'Mexico' },
	{ code: 'AV', name: 'Avianca', country: 'Colombia' },
	{ code: 'G3', name: 'Gol Linhas Aéreas', country: 'Brazil' },
	{ code: 'ET', name: 'Ethiopian Airlines', country: 'Ethiopia' },
	{ code: 'KQ', name: 'Kenya Airways', country: 'Kenya' },
	{
		code: 'SA',
		name: 'South African Airways',
		country: 'South Africa',
	},
	{ code: 'AT', name: 'Royal Air Maroc', country: 'Morocco' },
	{ code: 'WB', name: 'RwandAir', country: 'Rwanda' },
	{ code: 'FX', name: 'FedEx Express', country: 'United States' },
	{ code: '5X', name: 'UPS Airlines', country: 'United States' },
	{ code: 'CV', name: 'Cargolux', country: 'Luxembourg' },
	{ code: 'PO', name: 'Polar Air Cargo', country: 'United States' },
	{ code: '3S', name: 'AirBridgeCargo', country: 'Russia' },
];

export async function seedAirlines(prisma: PrismaClient): Promise<void> {
	console.log('✈️  Seeding airlines...');

	let created = 0;
	let updated = 0;

	for (const airline of AIRLINES) {
		const existing = await prisma.airline.findUnique({
			where: { code: airline.code },
		});

		if (existing) {
			await prisma.airline.update({
				where: { id: existing.id },
				data: { name: airline.name, country: airline.country },
			});
			updated++;
		} else {
			await prisma.airline.create({ data: airline });
			created++;
		}
	}

	console.log(
		`  ✓ Created ${created}, updated ${updated} (total ${AIRLINES.length})`
	);
	console.log('✅ Airlines seeding completed!');
}

export const description = 'Seed airline master data';

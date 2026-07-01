// IMPORTANT:
// This script is used to seed all the organisations.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type OrganisationConfig = {
	code: string;
	name: string;
};

const ORGANISATIONS: OrganisationConfig[] = [
	{ code: 'ADD', name: 'Ajay Diwan Div' },
	{ code: 'AEL', name: 'Ajay Enterprises LLC' },
	{ code: 'OCC', name: 'Oman Chemical Co LLC' },
	{ code: 'OSS', name: 'Oman Solar Systems LLC' },
	{ code: 'OHP', name: 'Oman Hygienic Products LLC' },
	{ code: 'OAI', name: 'Oman Agro Industries LLC' },
	{ code: 'FLV', name: 'Oman Agro (Flavour Div)' },
	{ code: 'FTN', name: 'Foton Oman LLC' },
	{ code: 'MAB', name: 'Markaz Al Bahja' },
	{ code: 'OPP', name: 'Oman Pharmaceutical Products' },
	{ code: 'OLS', name: 'Oasis Lifestyle LLC' },
	{ code: 'NUH', name: 'Nuhas Oman LLC' },
	{ code: 'HLT', name: 'HARIDAS LALJI TRADING' },
];

export async function seedOrganisations(prisma: PrismaClient): Promise<void> {
	console.log('🏢 Seeding organisations...');

	for (const org of ORGANISATIONS) {
		const existing = await prisma.organisation.findUnique({
			where: { code: org.code },
		});

		if (existing) {
			await prisma.organisation.update({
				where: { id: existing.id },
				data: { name: org.name },
			});
			console.log(`  ✓ Updated organisation: ${org.name} (${org.code})`);
		} else {
			await prisma.organisation.create({
				data: {
					code: org.code,
					name: org.name,
				},
			});
			console.log(`  ✓ Created organisation: ${org.name} (${org.code})`);
		}
	}

	console.log('✅ Organisations seeding completed!');
}

export const description = 'Seed organisations';

// IMPORTANT:
// This script is used to seed all the organisations.
// It is idempotent - running it multiple times will not create duplicates.
// Source: client-provided "MASTER FILE FOR COMPANYS, SITES AND CATEGORY.csv"
// code = Commercial Registration Number.

import { PrismaClient } from '../../generated/prisma';

type OrganisationConfig = {
	code: string;
	name: string;
	address: string;
	vatNumber: string | null;
	taxNumber: string | null;
	phone: string | null;
	email: string | null;
	website: string | null;
	vatSuspensionNo: string | null;
	customsCode: string | null;
};

const ORGANISATIONS: OrganisationConfig[] = [
	{
		code: '1157531',
		name: 'AJAY ENTERPRISES LLC',
		address:
			'P.O. Box 54, PC 100, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8288134',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: 'C00002539',
	},
	{
		code: '1284266',
		name: 'OMAN CHEMICAL CO. LLC',
		address:
			'P.O. Box 54, PC 100, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8292001',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: 'C00003792',
	},
	{
		code: '1651870',
		name: 'OMAN HYGIENIC PRODUCTS LLC',
		address:
			'P.O. Box 54, PC 100, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8292017',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: 'C00002542',
	},
	{
		code: '1350870',
		name: 'OMAN AGRO INDUSTRIES LLC',
		address:
			'P.O. Box 54, PC 100, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8291945',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: 'C00002541',
	},
	{
		code: '1309919',
		name: 'OMAN SOLAR SYSTEMS LLC',
		address:
			'P.O. Box 1922, PC 112, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8292028',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: 'C00002540',
	},
	{
		code: '1636596',
		name: 'AL BAHJA SHOPPING CENTER LLC(MARKAZ AL BAHJA)',
		address:
			'P.O. Box 54, PC 100, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8291936',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: null,
	},
	{
		code: '1703420',
		name: 'OASIS LYFESTYLE LLC',
		address:
			'P.O. Box 54, PC 100, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8291955',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: 'C00002538',
	},
	{
		code: '1691830',
		name: 'FOTON OMAN LLC',
		address:
			'P.O. Box 809, PC 121, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8291968',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: null,
	},
	{
		code: '2152460',
		name: 'OMAN PHARMACUTICAL CO LLC',
		address:
			'P.O. Box 1885, PC 111, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM120017807X',
		taxNumber: null,
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: null,
		customsCode: 'C00004038',
	},
	{
		code: '1674099',
		name: 'NUHAS OMAN LLC',
		address:
			'P.O. Box 186, PC 124, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1100006809',
		taxNumber: '11063',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: null,
		customsCode: 'C00002331',
	},
	{
		code: '1256076',
		name: 'HARIDAS LALJI TRADING',
		address:
			'P.O. Box 54, PC 113, Building 1620, Way 5229, Wadi Kabir, Muscat, Oman',
		vatNumber: 'OM1200040791',
		taxNumber: '8291997',
		phone: '24815485/86',
		email: 'purchase@albahja.com',
		website: 'www.albahja.com',
		vatSuspensionNo: '13144033',
		customsCode: null,
	},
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
				data: org,
			});
			console.log(`  ✓ Updated organisation: ${org.name} (${org.code})`);
		} else {
			await prisma.organisation.create({ data: org });
			console.log(`  ✓ Created organisation: ${org.name} (${org.code})`);
		}
	}

	console.log('✅ Organisations seeding completed!');
}

export const description = 'Seed organisations';

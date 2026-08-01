// IMPORTANT:
// This script seeds all sites and links each one to the organisation(s) it
// belongs to. It is idempotent - running it multiple times will not create
// duplicates.
// Source: client-provided "SITES.csv". A companyName of 'ALL COMPANIES'
// means the site is linked to every organisation currently in the database.

import { PrismaClient } from '../../generated/prisma';

type SiteConfig = {
	name: string;
	companyName: string;
};

const ALL_COMPANIES = 'ALL COMPANIES';

const SITES: SiteConfig[] = [
	{ name: 'OMAN AGRO STORES', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Ketchup Line', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Hot Sauce Line', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Sachet Lines', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'PET Bottle Ketchup Line', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Moulding Section', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Utilities', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Support Systems', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Electrical & Lighting', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Nursery (New) – 1', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Green House – 1', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Green House – 2', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Green House – 3', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Nursery (Old) – 2', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Green House – 4', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Green House – 5', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Pump House', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Miscellaneous Equipment', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	// NOTE: 'Utilities' for OMAN AGRO INDUSTRIES LLC was listed twice in the
	// source CSV (rows 8 and 20) - treated as one duplicate row, not two sites.
	{ name: 'Garden Maintenance', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Suwaig Garden', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: '20 Acres Garden & Villa', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: '40 Acre Garden', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: '60 Acre Garden', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: '5 Acre Garden', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: '10 Acres Jijoba Garden', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'Oman chemical Barka Stores', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'Automatic Aerosol Line', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'Semi-Auto Aerosol Section', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'Odoquit Section', companyName: 'OMAN CHEMICAL CO. LLC' },
	{
		name: 'Bhatti & Distillation Section',
		companyName: 'OMAN CHEMICAL CO. LLC',
	},
	{ name: 'Bakhour Section', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'Rose Water Section', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'Perfume Section (Cologne)', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'OCC Laboratory', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'Utilities', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'oman hygienic stores', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Moulding Section', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'FMCG Production', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'OTC Production', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Engineering & Utilities',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Quality Control Lab', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Calibration Instruments',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Ajay Enterprises Barka Store', companyName: 'AJAY ENTERPRISES LLC' },
	{ name: 'OSS FACTORY', companyName: ALL_COMPANIES },
	{ name: 'OSS OFFICE', companyName: ALL_COMPANIES },
	{ name: 'OSS BUILDING', companyName: ALL_COMPANIES },
	{ name: 'OPP BUILDING', companyName: ALL_COMPANIES },
	{ name: 'JUMBO BUILDING', companyName: ALL_COMPANIES },
	{ name: 'wadi kabir 1234', companyName: ALL_COMPANIES },
	{ name: 'wadi kabir 5366', companyName: ALL_COMPANIES },
	{ name: 'wadi kabir 309', companyName: ALL_COMPANIES },
	{ name: 'bpo bldg 5838', companyName: ALL_COMPANIES },
	{ name: 'al hail bld 3182', companyName: ALL_COMPANIES },
	{ name: 'al hail bld 3180', companyName: ALL_COMPANIES },
	{ name: 'al hail bld 3184', companyName: ALL_COMPANIES },
	{ name: 'al hail bld 3178', companyName: ALL_COMPANIES },
	{ name: 'al hail bld 3176', companyName: ALL_COMPANIES },
	{ name: 'Mawaleh building', companyName: ALL_COMPANIES },
	{ name: 'BARKA ACCOMMODATION', companyName: ALL_COMPANIES },
	{ name: 'BARKA SITE', companyName: ALL_COMPANIES },
	{ name: 'BARKA FACTORY', companyName: ALL_COMPANIES },
	{ name: 'BARKA CAMP', companyName: ALL_COMPANIES },
	{ name: 'new accomodation', companyName: ALL_COMPANIES },
	{ name: 'Factory Premises', companyName: ALL_COMPANIES },
	{ name: '(old Accomdation 1)', companyName: ALL_COMPANIES },
	{ name: '(old Accomdation 2)', companyName: ALL_COMPANIES },
	{ name: '(old Accomdation 3)', companyName: ALL_COMPANIES },
	{ name: 'OTC', companyName: ALL_COMPANIES },
	{ name: 'HO BUILDING', companyName: ALL_COMPANIES },
	{ name: 'TEEB BUILDINGS', companyName: ALL_COMPANIES },
	{ name: 'AJAY VILLA', companyName: ALL_COMPANIES },
	{ name: 'SUJAY VILLA', companyName: ALL_COMPANIES },
	{ name: 'NITI VILLA', companyName: ALL_COMPANIES },
	{ name: 'STOCK AT HEAD OFFICE', companyName: ALL_COMPANIES },
	{ name: 'CARPENTERY WORKSHOP', companyName: ALL_COMPANIES },
	{ name: 'STAFF MESS', companyName: ALL_COMPANIES },
	{ name: 'LABOUR MESS', companyName: ALL_COMPANIES },
	{ name: 'OMAN HYGIENIC FACTORY', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'OMAN AGRO FACTORY', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'OMAN CHEMICAL FACTORY', companyName: 'OMAN CHEMICAL CO. LLC' },
	{ name: 'AJAY ENTERPRISES FACTORY', companyName: ALL_COMPANIES },
];

function codeFromName(name: string): string {
	const words = name.trim().split(/\s+/);
	const initials = words.map((w) => w.charAt(0).toUpperCase()).join('');
	return initials || 'SITE';
}

async function generateUniqueSiteCode(
	prisma: PrismaClient,
	name: string
): Promise<string> {
	const baseCode = codeFromName(name);

	const existing = await prisma.organisationSite.findUnique({
		where: { code: baseCode },
	});
	if (!existing) {
		return baseCode;
	}

	let suffix = 1;
	while (true) {
		const candidate = `${baseCode}${suffix}`;
		const found = await prisma.organisationSite.findUnique({
			where: { code: candidate },
		});
		if (!found) {
			return candidate;
		}
		suffix++;
	}
}

export async function seedSites(prisma: PrismaClient): Promise<void> {
	console.log('📍 Seeding sites...');

	const allOrgs = await prisma.organisation.findMany({
		select: { id: true, name: true },
	});
	const orgIdByName = new Map(allOrgs.map((o) => [o.name, o.id]));
	const allOrgIds = allOrgs.map((o) => o.id);

	let created = 0;
	let skipped = 0;
	let orgNotFound = 0;

	for (const row of SITES) {
		const isAllCompanies = row.companyName === ALL_COMPANIES;

		let targetOrgIds: string[];
		if (isAllCompanies) {
			targetOrgIds = allOrgIds;
		} else {
			const orgId = orgIdByName.get(row.companyName);
			if (!orgId) {
				console.warn(
					`  ⚠ Organisation '${row.companyName}' not found for site '${row.name}', skipping`
				);
				orgNotFound++;
				continue;
			}
			targetOrgIds = [orgId];
		}

		const existing = isAllCompanies
			? await prisma.organisationSite.findFirst({
					where: { name: row.name },
					select: { id: true },
				})
			: await prisma.organisationSite.findFirst({
					where: {
						name: row.name,
						organisations: { some: { organisationId: targetOrgIds[0] } },
					},
					select: { id: true },
				});

		if (existing) {
			skipped++;
			continue;
		}

		const code = await generateUniqueSiteCode(prisma, row.name);

		await prisma.organisationSite.create({
			data: {
				name: row.name,
				code,
				isActive: false,
				organisations: {
					create: targetOrgIds.map((organisationId) => ({ organisationId })),
				},
			},
		});
		created++;
		console.log(
			`  ✓ Created site: ${row.name} (${code}) → ${
				isAllCompanies ? 'ALL COMPANIES' : row.companyName
			}`
		);
	}

	console.log(
		`✅ Sites seeding completed! Created: ${created}, Skipped (already exist): ${skipped}, Organisation not found: ${orgNotFound}`
	);
}

export const description = 'Seed sites and link them to organisations';

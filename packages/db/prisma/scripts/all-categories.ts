// IMPORTANT:
// This script seeds all categories and links each one to the organisation(s)
// it applies to. It is idempotent - running it multiple times will not
// create duplicates.
// Source: client-provided "CATEGORY (1).csv". A companyName of
// 'ALL COMPANIES' means the category is linked to every organisation
// currently in the database. The same category name appearing under two
// different specific companies (e.g. FLAVOURS under both Oman Chemical and
// Ajay Enterprises) is treated as ONE shared category linked to both, since
// Category is a global catalog here, not a per-org entity like sites.

import { PrismaClient } from '../../generated/prisma';

type CategoryLink = {
	name: string;
	companyName: string;
};

const ALL_COMPANIES = 'ALL COMPANIES';

// Known typos in the source CSV's company names, normalized to match the
// seeded organisation names exactly.
const COMPANY_NAME_ALIASES: Record<string, string> = {
	'AJAY EENTERPRISES LLC': 'AJAY ENTERPRISES LLC',
	'OMAN CHEMICAL CO LLC': 'OMAN CHEMICAL CO. LLC',
};

const CATEGORY_LINKS: CategoryLink[] = [
	{ name: 'Electrical', companyName: ALL_COMPANIES },
	{ name: 'Mechanical', companyName: ALL_COMPANIES },
	{ name: 'Plumbing', companyName: ALL_COMPANIES },
	{ name: 'Furniture Home', companyName: ALL_COMPANIES },
	{ name: 'Furniture office', companyName: ALL_COMPANIES },
	{ name: 'electronic', companyName: ALL_COMPANIES },
	{ name: 'Printing & Staioneary', companyName: ALL_COMPANIES },
	{ name: 'Home Décor', companyName: ALL_COMPANIES },
	{ name: 'Accomodation Maintance', companyName: ALL_COMPANIES },
	{ name: 'Spare Parts', companyName: ALL_COMPANIES },
	{ name: 'Safety items', companyName: ALL_COMPANIES },
	{ name: 'Cleaning Items', companyName: ALL_COMPANIES },
	{ name: 'Tools', companyName: ALL_COMPANIES },
	{ name: 'Painting items', companyName: ALL_COMPANIES },
	{ name: 'Lab equipment', companyName: ALL_COMPANIES },
	{
		name: 'Reparing of  Equipment & Elecric items',
		companyName: ALL_COMPANIES,
	},
	{ name: 'Packing Items', companyName: ALL_COMPANIES },
	{ name: 'AMC', companyName: ALL_COMPANIES },
	{ name: 'Factory Maintance', companyName: ALL_COMPANIES },
	{ name: 'TOMATO KETCHUP GROUP', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'TOMATO PASTE GROUP', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'PACKING MATERIALS AGRO', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{
		name: 'CANNED FOODS AND VEGETABLES',
		companyName: 'OMAN AGRO INDUSTRIES LLC',
	},
	{ name: 'RAW MATERIALS AGRO', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'OTHER TRADED GOODS', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'HOT SAUCE', companyName: 'OMAN AGRO INDUSTRIES LLC' },
	{ name: 'INSECT KILLER', companyName: 'OMAN CHEMICAL CO LLC' },
	{
		name: 'HOUSEHOLD AND INDUSTRIAL PRODUCTS',
		companyName: 'OMAN CHEMICAL CO LLC',
	},
	{ name: 'AIR PURIFIERS', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'FLAVOURS', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'MISCELLANEOUS PRODUCTS', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'TRADED GOODS', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'PROMOTIONAL PACKING', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'RAW MATERIALS OCC', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'PACKING MATERIALS OCC', companyName: 'OMAN CHEMICAL CO LLC' },
	{ name: 'Equipment OCC', companyName: 'OMAN CHEMICAL CO LLC' },
	{
		name: 'FMCG HOUSEHOLD PRODUCTS',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{
		name: 'AUTOMOBILE INDUSTRIAL PRODUCTS',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'OTC HYGIENIC PRODUCTS', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'OTC CONSUMABLES ZERO VAT',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{
		name: 'RAW MATERIAL RESEARCH AND DEVELOPMENT',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{
		name: 'RAW MATERIALS HYGIENIC PRODUCTS',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'RAW MATERIALS FMCG', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'PACKING MATERIALS OTC', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'PACKING MATERIALS GEN', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'PACKING MATERIALS NM', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Blow Moulding Machines', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'PET Blow Machines', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Injection Moulding Machines',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Leakage Testing', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Auxiliary Equipment', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Filling Machines', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Labelling Machines', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Sealing & Packing', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Sachet Filling Machines',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Tube Filling', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Coding & Printing', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Sealing & Packaging', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Filtration Units', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Colloid Mills', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Bottle Cleaning', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Manufacturing Tanks', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Storage & Pressure Vessels',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Mixing & Stirrers', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'SS Drums – 25 Ltr', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'SS Drums – 50 Ltr', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'SS Drums – 100 Ltr', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'SS Drums – 200 Ltr', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'SS Drums – 80 Ltr', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Weighing Balances', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Clean Room & Sterilisation',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Stability Chambers', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Material Handling', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Compressed Air System', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Purified Water System', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Distillation System', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Steam Boiler', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'HVAC – AHU', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Split A/C', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Analytical Instruments', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Ovens & Furnaces', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Microbiology', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Temperature & Humidity', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Pressure Gauges (PWGS)', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'Differential Pressure Gauges',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'Flow Meters & Switches', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'Pressure Switches', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{
		name: 'pH & Conductivity Sensors',
		companyName: 'OMAN HYGIENIC PRODUCTS LLC',
	},
	{ name: 'PWSD Instruments', companyName: 'OMAN HYGIENIC PRODUCTS LLC' },
	{ name: 'AIR-FRESHENER', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'ATTAR & ROLL-ON', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'BAKHOUR PRODUCT', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'COLOGNE', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'FLAVOURS', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'MISCELLANEOUS PRODUCTS', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'PACKING MATERIAL AE', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'PERFUME & SPRAY', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'PROMOTIONAL PACKING', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'RAW MATERIAL AE', companyName: 'AJAY EENTERPRISES LLC' },
	{ name: 'Split', companyName: ALL_COMPANIES },
	{ name: 'WINDOW', companyName: ALL_COMPANIES },
	{ name: 'Package AC 10T', companyName: ALL_COMPANIES },
	{ name: 'Package AC 4T', companyName: ALL_COMPANIES },
	{ name: 'Chiller', companyName: ALL_COMPANIES },
	{ name: 'STANDING AC', companyName: ALL_COMPANIES },
	{ name: 'Air handling unit', companyName: ALL_COMPANIES },
	{ name: 'ductable split unit', companyName: ALL_COMPANIES },
	{ name: 'CASSATE TYPE', companyName: ALL_COMPANIES },
	{ name: 'CEILLING TYPE', companyName: ALL_COMPANIES },
];

function codeFromName(name: string): string {
	const words = name.trim().split(/\s+/);
	const initials = words.map((w) => w.charAt(0).toUpperCase()).join('');
	return initials || 'CAT';
}

async function generateUniqueCategoryCode(
	prisma: PrismaClient,
	name: string
): Promise<string> {
	const baseCode = codeFromName(name);

	const existing = await prisma.category.findUnique({
		where: { code: baseCode },
	});
	if (!existing) {
		return baseCode;
	}

	let suffix = 1;
	while (true) {
		const candidate = `${baseCode}${suffix}`;
		const found = await prisma.category.findUnique({
			where: { code: candidate },
		});
		if (!found) {
			return candidate;
		}
		suffix++;
	}
}

export async function seedCategories(prisma: PrismaClient): Promise<void> {
	console.log('🏷️  Seeding categories...');

	const uniqueNames = [...new Set(CATEGORY_LINKS.map((c) => c.name))];
	const categoryIdByName = new Map<string, string>();
	let categoriesCreated = 0;

	for (const name of uniqueNames) {
		const existing = await prisma.category.findFirst({
			where: { name },
			select: { id: true },
		});
		if (existing) {
			categoryIdByName.set(name, existing.id);
			continue;
		}

		const code = await generateUniqueCategoryCode(prisma, name);
		const created = await prisma.category.create({
			data: { name, code },
			select: { id: true },
		});
		categoryIdByName.set(name, created.id);
		categoriesCreated++;
		console.log(`  ✓ Created category: ${name} (${code})`);
	}

	const allOrgs = await prisma.organisation.findMany({
		select: { id: true, name: true },
	});
	const orgIdByName = new Map(allOrgs.map((o) => [o.name, o.id]));
	const allOrgIds = allOrgs.map((o) => o.id);

	let linksProcessed = 0;
	let orgNotFound = 0;

	for (const row of CATEGORY_LINKS) {
		const categoryId = categoryIdByName.get(row.name);
		if (!categoryId) continue;

		const isAllCompanies = row.companyName === ALL_COMPANIES;
		let targetOrgIds: string[];

		if (isAllCompanies) {
			targetOrgIds = allOrgIds;
		} else {
			const normalizedName =
				COMPANY_NAME_ALIASES[row.companyName] ?? row.companyName;
			const orgId = orgIdByName.get(normalizedName);
			if (!orgId) {
				console.warn(
					`  ⚠ Organisation '${row.companyName}' not found for category '${row.name}', skipping`
				);
				orgNotFound++;
				continue;
			}
			targetOrgIds = [orgId];
		}

		for (const organisationId of targetOrgIds) {
			await prisma.organisationCategory.upsert({
				where: {
					organisationId_categoryId: { organisationId, categoryId },
				},
				update: {},
				create: { organisationId, categoryId },
			});
			linksProcessed++;
		}
	}

	console.log(
		`✅ Categories seeding completed! Categories created: ${categoriesCreated}, org-category links processed: ${linksProcessed}, organisation not found: ${orgNotFound}`
	);
}

export const description = 'Seed categories and link them to organisations';

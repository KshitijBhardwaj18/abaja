// IMPORTANT:
// This script is used to seed all categories.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type CategoryConfig = {
	code: string;
	name: string;
	description: string;
};

const CATEGORIES: CategoryConfig[] = [
	{
		code: '201801',
		name: 'Raw Material',
		description: 'Direct raw materials for production.',
	},
	{
		code: '201802',
		name: 'Packing Material',
		description: 'Primary and secondary packing materials.',
	},
	{
		code: '201821',
		name: 'Food & Agro Products',
		description: 'Food, flavour and agro raw materials & finished goods.',
	},
	{
		code: '201815',
		name: 'Product with artwork / printed design',
		description: 'Printed/branded packaging components.',
	},
	{
		code: '201816',
		name: 'New Product Development',
		description: 'Trial and development materials.',
	},
	{
		code: '201811',
		name: 'Trading Items',
		description: 'Finished goods bought for resale.',
	},
	{
		code: '201803',
		name: 'Spare Parts',
		description: 'Mechanical and electrical spares.',
	},
	{
		code: '201817',
		name: 'Factory Items',
		description: 'General factory consumables.',
	},
	{
		code: '201805',
		name: 'Plant & Machinery (Items)',
		description: 'Capital equipment and machinery.',
	},
	{
		code: '201807',
		name: 'Head Office Items',
		description: 'Office supplies and equipment.',
	},
	{
		code: '201804',
		name: 'Factory Maintenance',
		description: 'Maintenance services and contracts.',
	},
	{
		code: '201819',
		name: 'Head Office Services',
		description: 'Corporate / head-office services.',
	},
	{
		code: '201806',
		name: 'Staff Accommodation Maintenance',
		description: 'Accommodation upkeep services.',
	},
	{
		code: '201810',
		name: 'Clearing and Forwarding',
		description: 'Customs clearance and freight forwarding.',
	},
	{
		code: '201820',
		name: 'Transportation Service',
		description: 'Inbound/outbound transport services.',
	},
];

export async function seedCategories(prisma: PrismaClient): Promise<void> {
	console.log('🏷️  Seeding categories...');

	for (const cat of CATEGORIES) {
		const existing = await prisma.category.findUnique({
			where: { code: cat.code },
		});

		if (existing) {
			await prisma.category.update({
				where: { id: existing.id },
				data: { name: cat.name, description: cat.description },
			});
			console.log(`  ✓ Updated category: ${cat.name} (${cat.code})`);
		} else {
			await prisma.category.create({ data: cat });
			console.log(`  ✓ Created category: ${cat.name} (${cat.code})`);
		}
	}

	console.log('✅ Categories seeding completed!');
}

export const description = 'Seed categories';

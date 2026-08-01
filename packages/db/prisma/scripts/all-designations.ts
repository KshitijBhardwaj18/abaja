// IMPORTANT:
// This script is used to seed all the designations for the procurement workflow.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type DesignationConfig = {
	name: string;
	label: string;
	level: string;
	description: string;
	permissions: string[];
};

const DESIGNATIONS: DesignationConfig[] = [
	{
		name: 'PURCHASE_HEAD',
		label: 'Purchase Head',
		level: 'L1',
		description:
			'Full access. Approve/reject all requisitions, approve new items, assign procurement handler to requests',
		permissions: [],
	},
	{
		name: 'PROCUREMENT_HANDLER',
		label: 'Procurement Handler',
		level: 'L2',
		description:
			'Source suppliers, send RFQs, compare quotes, issue POs, track delivery. Can delegate to another handler for local shipment cases',
		permissions: [],
	},
	{
		name: 'FACTORY_MANAGER',
		label: 'Factory Manager',
		level: 'L3',
		description:
			'First-level approval for Barka-store requisitions before they reach Purchase Head',
		permissions: [],
	},
	{
		name: 'REQUESTER',
		label: 'Requester',
		level: 'L4',
		description:
			'Raise a purchase request, create a requisition, provide item details and justification',
		permissions: [],
	},
	{
		name: 'SUPPLIER',
		label: 'Supplier',
		level: 'EXT',
		description: 'Acknowledge the PO',
		permissions: [],
	},
	{
		name: 'QA_QC_DEPARTMENT',
		label: 'QA / QC Department',
		level: 'L5',
		description: 'Receive goods, verify quantity and quality (GRN)',
		permissions: [],
	},
	{
		name: 'FINANCE_ACCOUNTS',
		label: 'Finance / Accounts',
		level: 'L6',
		description:
			'Record vendor bills, run the 3-way match, raise and track invoices, payment tracking',
		permissions: [],
	},
	{
		name: 'OPERATIONS',
		label: 'Operations',
		level: 'L6',
		description: 'Track freight purchase orders, create tracking numbers',
		permissions: [],
	},
];

export async function seedDesignations(prisma: PrismaClient): Promise<void> {
	console.log('📋 Seeding designations...');

	for (const designation of DESIGNATIONS) {
		const existing = await prisma.designation.findUnique({
			where: { name: designation.name },
		});

		if (existing) {
			await prisma.designation.update({
				where: { id: existing.id },
				data: {
					label: designation.label,
					level: designation.level,
					description: designation.description,
					permissions: designation.permissions,
				},
			});
			console.log(
				`  ✓ Updated designation: ${designation.name} (${designation.level})`
			);
		} else {
			await prisma.designation.create({
				data: {
					name: designation.name,
					label: designation.label,
					level: designation.level,
					description: designation.description,
					permissions: designation.permissions,
				},
			});
			console.log(
				`  ✓ Created designation: ${designation.name} (${designation.level})`
			);
		}
	}

	console.log('✅ Designations seeding completed!');
}

export const description = 'Seed procurement workflow designations';

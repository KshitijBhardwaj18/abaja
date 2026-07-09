// IMPORTANT:
// This script is used to seed all document types.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type DocTypeConfig = {
	name: string;
	description: string;
};

const DOCUMENT_TYPES: DocTypeConfig[] = [
	{
		name: 'Purchase Order',
		description: 'Issued purchase order sent to the supplier.',
	},
	{
		name: 'Supplier Quotation',
		description: 'Price quotation received from a supplier.',
	},
	{
		name: 'Proforma Invoice',
		description: 'Preliminary invoice issued before shipment.',
	},
	{
		name: 'Commercial Invoice',
		description: 'Final commercial invoice for the goods.',
	},
	{
		name: 'Packing List',
		description: 'Itemised packing list for the consignment.',
	},
	{
		name: 'Bill of Lading / Air Waybill',
		description: 'Transport document — B/L (sea) or AWB (air).',
	},
	{
		name: 'Certificate of Origin',
		description: 'Declares the country of origin of the goods.',
	},
	{
		name: 'Certificate of Analysis',
		description: 'Lab analysis confirming product specification.',
	},
	{
		name: 'MSDS / Safety Data Sheet',
		description: 'Material safety data sheet for hazardous goods.',
	},
	{
		name: 'Inspection / QC Report',
		description: 'Quality inspection report for the goods.',
	},
	{
		name: 'Ministry Permit',
		description: 'Import/clearance permit issued by a ministry.',
	},
	{
		name: 'Duty Exemption Certificate',
		description: 'Certificate granting customs duty exemption.',
	},
	{
		name: 'Goods Receipt Note',
		description: 'Confirms receipt of goods against the order.',
	},
	{
		name: 'Quality Certificate (ISO / HALAL)',
		description: 'Supplier quality / compliance certificate.',
	},
	{
		name: 'Trade License / Registration',
		description: 'Supplier trade license or registration document.',
	},
	{ name: 'Other', description: 'Any document type not otherwise listed.' },
];

export async function seedDocumentTypes(prisma: PrismaClient): Promise<void> {
	console.log('📄 Seeding document types...');

	for (const dt of DOCUMENT_TYPES) {
		const existing = await prisma.documentType.findFirst({
			where: { name: dt.name },
		});

		if (existing) {
			await prisma.documentType.update({
				where: { id: existing.id },
				data: { description: dt.description },
			});
			console.log(`  ✓ Updated document type: ${dt.name}`);
		} else {
			await prisma.documentType.create({
				data: { name: dt.name, description: dt.description },
			});
			console.log(`  ✓ Created document type: ${dt.name}`);
		}
	}

	console.log('✅ Document types seeding completed!');
}

export const description = 'Seed document types';

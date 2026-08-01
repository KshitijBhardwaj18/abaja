// IMPORTANT:
// This script resets the database and seeds all master data.
// It asks for confirmation before proceeding.
// Order: clean DB → roles → designations → organisations → categories → sites → currencies → UOMs → users → airports → seaports → airlines → container types → document types → box labels → cartons

import * as readline from 'node:readline';
import { PrismaClient } from '../../generated/prisma';
import { seedUsers } from './add-new-user';
import { seedAirlines } from './all-airlines';
import { seedAirports } from './all-airports';
import { seedBoxLabels } from './all-box-labels';
import { seedCartons } from './all-cartons';
import { seedCategories } from './all-categories';
import { seedContainerTypes } from './all-container-types';
import { seedCurrencies } from './all-currencies';
import { seedDesignations } from './all-designations';
import { seedDocumentTypes } from './all-document-types';
import { seedAirConditioners } from './all-items-air-conditioners';
import { seedAjayEnterprisesItems } from './all-items-ajay-enterprises';
import { seedOmanAgroItems } from './all-items-oman-agro';
import { seedOmanChemicalsItems } from './all-items-oman-chemicals';
import { seedOmanHygienicItems } from './all-items-oman-hygienic';
import { seedOrganisations } from './all-organisations';
import { seedPayTerms } from './all-pay-terms';
import { seedRoles } from './all-roles';
import { seedSeaports } from './all-seaports';
import { seedSites } from './all-sites';
import { seedUoms } from './all-uoms';

async function confirm(message: string): Promise<boolean> {
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout,
	});

	return new Promise((resolve) => {
		rl.question(`${message} (y/N): `, (answer) => {
			rl.close();
			resolve(answer.trim().toLowerCase() === 'y');
		});
	});
}

async function cleanDatabase(prisma: PrismaClient): Promise<void> {
	console.log('🗑️  Cleaning database...');

	// Delete in reverse dependency order
	const tables = [
		'po_lines_items',
		'purchase_orders',
		'supplier_quotes',
		'rfq_supplier_selections',
		'rfq_line_items',
		'rfqs',
		'requisition_attachments',
		'requisition_lines_items',
		'requisitions',
		'item_sites',
		'items',
		'supplier_categories',
		'suppliers',
		'organisation_categories',
		'site_organisations',
		'organisation_sites',
		'organisations',
		'categories',
		'cartons',
		'box_labels',
		'airlines',
		'document_types',
		'port_and_airports',
		'container_types',
		'currencies',
		'pay_terms',
		'uoms',
		'user_organisations',
		'user_roles',
		'users',
		'designations',
		'roles',
		'verifications',
		'accounts',
		'sessions',
	];

	for (const table of tables) {
		try {
			await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${table}" CASCADE;`);
			console.log(`  ✓ Truncated ${table}`);
		} catch {
			console.log(`  ⚠ Skipped ${table} (may not exist)`);
		}
	}

	console.log('✅ Database cleaned!\n');
}

export async function resetAndSeed(prisma: PrismaClient): Promise<void> {
	const confirmed = await confirm(
		'⚠️  This will DELETE ALL DATA and re-seed the database. Are you sure?'
	);

	if (!confirmed) {
		console.log('Aborted.');
		return;
	}

	await cleanDatabase(prisma);

	console.log('🌱 Starting seed...\n');

	await seedRoles(prisma);
	console.log('');

	await seedDesignations(prisma);
	console.log('');

	await seedOrganisations(prisma);
	console.log('');

	await seedCategories(prisma);
	console.log('');

	await seedSites(prisma);
	console.log('');

	await seedOmanAgroItems(prisma);
	console.log('');

	await seedOmanChemicalsItems(prisma);
	console.log('');

	await seedOmanHygienicItems(prisma);
	console.log('');

	await seedAjayEnterprisesItems(prisma);
	console.log('');

	await seedAirConditioners(prisma);
	console.log('');

	await seedCurrencies(prisma);
	console.log('');

	await seedPayTerms(prisma);
	console.log('');

	await seedUoms(prisma);
	console.log('');

	await seedUsers(prisma);
	console.log('');

	await seedAirports(prisma);
	console.log('');

	await seedSeaports(prisma);
	console.log('');

	await seedAirlines(prisma);
	console.log('');

	await seedContainerTypes(prisma);
	console.log('');

	await seedDocumentTypes(prisma);
	console.log('');

	await seedBoxLabels(prisma);
	console.log('');

	await seedCartons(prisma);
	console.log('');

	console.log('🎉 Reset and seed completed successfully!');
}

export const description = 'Reset database and seed all master data';

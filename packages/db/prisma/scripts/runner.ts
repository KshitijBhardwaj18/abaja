import { PrismaPg } from '@prisma/adapter-pg';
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
import { seedOrganisations } from './all-organisations';
import { seedPayTerms } from './all-pay-terms';
import { seedRoles } from './all-roles';
import { seedSeaports } from './all-seaports';
import { seedUoms } from './all-uoms';
import { resetAndSeed } from './reset-and-seed';

function createPrismaClient(): PrismaClient {
	let connectionString = process.env.DATABASE_URL;
	if (!connectionString) {
		throw new Error('DATABASE_URL environment variable is not set');
	}

	const url = new URL(connectionString);
	const sslmode = url.searchParams.get('sslmode');

	url.searchParams.delete('sslmode');
	connectionString = url.toString();

	let ssl: boolean | { rejectUnauthorized: boolean } = false;
	if (sslmode && sslmode !== 'disable') {
		ssl = { rejectUnauthorized: false };
	}

	const adapter = new PrismaPg({
		connectionString,
		ssl,
	});

	return new PrismaClient({ adapter });
}

const scriptName = process.argv[2];

const scripts: Record<string, (prisma: PrismaClient) => Promise<void>> = {
	'add-new-user': seedUsers,
	'all-airlines': seedAirlines,
	'all-airports': seedAirports,
	'all-box-labels': seedBoxLabels,
	'all-cartons': seedCartons,
	'all-categories': seedCategories,
	'all-container-types': seedContainerTypes,
	'all-currencies': seedCurrencies,
	'all-designations': seedDesignations,
	'all-document-types': seedDocumentTypes,
	'all-organisations': seedOrganisations,
	'all-pay-terms': seedPayTerms,
	'all-roles': seedRoles,
	'all-seaports': seedSeaports,
	'all-uoms': seedUoms,
	'reset-and-seed': resetAndSeed,
};

async function main() {
	if (!scriptName || !scripts[scriptName]) {
		console.error(`Usage: runner.ts <script-name>`);
		console.error(`Available scripts: ${Object.keys(scripts).join(', ')}`);
		process.exit(1);
	}

	const prisma = createPrismaClient();
	try {
		await scripts[scriptName](prisma);
	} finally {
		await prisma.$disconnect();
	}
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});

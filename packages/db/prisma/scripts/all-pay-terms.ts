import { PrismaClient } from '../../generated/prisma';
import { PAY_TERMS } from '../data/pay-terms';

function parseDate(value: string | null): Date | null {
	if (!value) return null;
	if (/^\d{4}-\d{2}-\d{2}/.test(value)) return new Date(value);
	const [d, m, y] = value.split(/[-/]/);
	return new Date(Number(y), Number(m) - 1, Number(d));
}

export async function seedPayTerms(prisma: PrismaClient): Promise<void> {
	console.log('💳 Seeding payment terms...');

	for (const term of PAY_TERMS) {
		await prisma.payTerm.upsert({
			where: { id: term.id },
			update: {
				code: term.code,
				description: term.description,
				effectiveFrom: parseDate(term.effectiveFrom),
				effectiveTo: parseDate(term.effectiveTo),
			},
			create: {
				id: term.id,
				code: term.code,
				description: term.description,
				effectiveFrom: parseDate(term.effectiveFrom),
				effectiveTo: parseDate(term.effectiveTo),
			},
		});
		console.log(`  ✓ ${term.code}`);
	}

	console.log('✅ Payment terms seeding completed!');
}

export const description = 'Seed payment terms';

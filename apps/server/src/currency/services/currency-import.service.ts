import { Injectable, Logger } from '@nestjs/common';
import type { ParsedCurrencyRow } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { CurrencyParseService } from './currency-parse.service';

@Injectable()
export class CurrencyImportService {
	private readonly logger = new Logger(CurrencyImportService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly currencyParseService: CurrencyParseService
	) {}

	async uploadCurrencies(file: Express.Multer.File) {
		const { currencies } = this.currencyParseService.parseCurrenciesFile(
			file.buffer
		);

		let created = 0;
		let updated = 0;

		await this.prisma.$transaction(async (tx) => {
			for (const currency of currencies) {
				const result = await this.upsertCurrency(tx, currency);
				if (result === 'created') created++;
				else updated++;
			}
		});

		this.logger.log(
			`Currency upload complete: ${created} created, ${updated} updated`
		);

		return {
			success: true,
			message: `Currencies uploaded successfully: ${created} created, ${updated} updated`,
			created,
			updated,
		};
	}

	private async upsertCurrency(
		tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
		currency: ParsedCurrencyRow
	): Promise<'created' | 'updated'> {
		const existing = await tx.currency.findUnique({
			where: { isoCode: currency.isoCode },
		});

		await tx.currency.upsert({
			where: { isoCode: currency.isoCode },
			update: {
				numericIsoCode: currency.numericIsoCode,
				symbol: currency.symbol,
				currencyName: currency.currencyName,
			},
			create: {
				isoCode: currency.isoCode,
				numericIsoCode: currency.numericIsoCode,
				symbol: currency.symbol,
				currencyName: currency.currencyName,
			},
		});

		return existing ? 'updated' : 'created';
	}
}

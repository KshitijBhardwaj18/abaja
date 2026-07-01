// IMPORTANT:
// This script is used to seed all the currencies.
// It is idempotent - running it multiple times will not create duplicates.

import { PrismaClient } from '../../generated/prisma';

type CurrencyConfig = {
	isoCode: string;
	numericIsoCode: string;
	symbol: string;
	currencyName: string;
};

const CURRENCIES: CurrencyConfig[] = [
	{
		isoCode: 'USD',
		numericIsoCode: '840',
		symbol: '$',
		currencyName: 'US Dollar',
	},
	{ isoCode: 'EUR', numericIsoCode: '978', symbol: '€', currencyName: 'Euro' },
	{
		isoCode: 'GBP',
		numericIsoCode: '826',
		symbol: '£',
		currencyName: 'British Pound Sterling',
	},
	{
		isoCode: 'JPY',
		numericIsoCode: '392',
		symbol: '¥',
		currencyName: 'Japanese Yen',
	},
	{
		isoCode: 'AUD',
		numericIsoCode: '036',
		symbol: 'A$',
		currencyName: 'Australian Dollar',
	},
	{
		isoCode: 'CAD',
		numericIsoCode: '124',
		symbol: 'C$',
		currencyName: 'Canadian Dollar',
	},
	{
		isoCode: 'CHF',
		numericIsoCode: '756',
		symbol: 'Fr',
		currencyName: 'Swiss Franc',
	},
	{
		isoCode: 'CNY',
		numericIsoCode: '156',
		symbol: '¥',
		currencyName: 'Chinese Yuan',
	},
	{
		isoCode: 'HKD',
		numericIsoCode: '344',
		symbol: 'HK$',
		currencyName: 'Hong Kong Dollar',
	},
	{
		isoCode: 'NZD',
		numericIsoCode: '554',
		symbol: 'NZ$',
		currencyName: 'New Zealand Dollar',
	},
	{
		isoCode: 'SEK',
		numericIsoCode: '752',
		symbol: 'kr',
		currencyName: 'Swedish Krona',
	},
	{
		isoCode: 'NOK',
		numericIsoCode: '578',
		symbol: 'kr',
		currencyName: 'Norwegian Krone',
	},
	{
		isoCode: 'MXN',
		numericIsoCode: '484',
		symbol: '$',
		currencyName: 'Mexican Peso',
	},
	{
		isoCode: 'BRL',
		numericIsoCode: '986',
		symbol: 'R$',
		currencyName: 'Brazilian Real',
	},
	{
		isoCode: 'RUB',
		numericIsoCode: '643',
		symbol: '₽',
		currencyName: 'Russian Ruble',
	},
	{
		isoCode: 'ZAR',
		numericIsoCode: '710',
		symbol: 'R',
		currencyName: 'South African Rand',
	},
	{
		isoCode: 'TRY',
		numericIsoCode: '949',
		symbol: '₺',
		currencyName: 'Turkish Lira',
	},
	{
		isoCode: 'INR',
		numericIsoCode: '356',
		symbol: '₹',
		currencyName: 'Indian Rupee',
	},
];

export async function seedCurrencies(prisma: PrismaClient): Promise<void> {
	console.log('💰 Seeding currencies...');

	for (const currency of CURRENCIES) {
		const existing = await prisma.currency.findUnique({
			where: { isoCode: currency.isoCode },
		});

		if (existing) {
			await prisma.currency.update({
				where: { id: existing.id },
				data: {
					numericIsoCode: currency.numericIsoCode,
					symbol: currency.symbol,
					currencyName: currency.currencyName,
				},
			});
			console.log(
				`  ✓ Updated currency: ${currency.currencyName} (${currency.isoCode})`
			);
		} else {
			await prisma.currency.create({
				data: {
					isoCode: currency.isoCode,
					numericIsoCode: currency.numericIsoCode,
					symbol: currency.symbol,
					currencyName: currency.currencyName,
				},
			});
			console.log(
				`  ✓ Created currency: ${currency.currencyName} (${currency.isoCode})`
			);
		}
	}

	console.log('✅ Currencies seeding completed!');
}

export const description = 'Seed currencies';

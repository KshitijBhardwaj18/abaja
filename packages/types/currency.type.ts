import { Currency } from '@repo/db';
import { CurrencySchema, UploadCurrenciesSchema } from '@repo/schemas';
import { z } from 'zod';
import { PaginatedRequestType } from './pagination.type';
export interface RawCurrencyRow {
	'ISO Currency Code'?: string;
	'Numeric ISO Currency Code'?: string;
	'Currency Symbol'?: string;
	'Currency Name'?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedCurrencyRow {
	isoCode: string;
	numericIsoCode: string | null;
	currencyName: string;
	countryOrRegion: string | null;
	symbol: string | null;
}

export interface ParsedCurrenciesOutput {
	currencies: ParsedCurrencyRow[];
}

export type CurrencyType = Currency;

export type CreateCurrencyInput = z.infer<typeof CurrencySchema>;

export type UploadCurrenciesInput = z.infer<typeof UploadCurrenciesSchema>;

export type CurrencyQueryParams = PaginatedRequestType & {
	search?: string;
	ids?: string[];
};

export type CurrencyStats = {
	total: number;
	withFxRate: number;
	withSymbol: number;
	countries: number;
};

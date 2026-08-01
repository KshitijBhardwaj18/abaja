import { ToWords } from 'to-words';

const toWords = new ToWords({
	localeCode: 'en-US',
	converterOptions: { currency: false, ignoreDecimal: true },
});

// Whole-number amount in words, uppercased, matching the wording style used
// on printed POs (e.g. "EIGHT THOUSAND THREE HUNDRED SEVENTY ONLY"). The
// "Only" suffix is only added by the library in currency mode, so it's
// appended here to keep this usable for a dynamic, non-fixed currency code.
export function numberToWords(amount: number): string {
	return `${toWords.convert(Math.round(Math.abs(amount))).toUpperCase()} ONLY`;
}

export const getInitials = (name: string, limit: number = 2) => {
	limit = Math.min(limit, 2);
	return name
		?.split(' ')
		?.map((word) => word.charAt(0).toUpperCase())
		?.join('')
		?.slice(0, limit)
		?.toUpperCase();
};

export const enumToText = (
	enumValue?: string | null,
	allCaps: boolean = true
): string => {
	if (!enumValue) return '';
	const values = enumValue.split('_');
	return allCaps
		? values.map((value) => value.toUpperCase()).join(' ')
		: values
				.map((value) =>
					value
						.split(' ')
						.map(
							(word) =>
								word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
						)
						.join(' ')
				)
				.join(' ');
};

export function formatCurrency(
	amount: number,
	currency: string = 'OMR'
): string {
	return new Intl.NumberFormat('en-IN', {
		style: 'currency',
		currency,
		minimumFractionDigits: 0,
		maximumFractionDigits: 1,
	}).format(amount);
}

// Unlike formatCurrency, this doesn't go through Intl.NumberFormat - the
// currency label here is often a display prefix like "RO" rather than a
// real ISO 4217 code, which Intl would reject outright. Always shows 3
// fraction digits to match OMR's baisa subdivision, which is what every
// quote/PO amount using this needs regardless of the label shown.
export function formatMoney(
	value: number | null | undefined,
	currencyLabel: string | null | undefined
): string {
	if (value == null) return '-';
	return `${currencyLabel ?? ''} ${Number(value).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`;
}

export const deepTrim = (obj: unknown): unknown => {
	if (typeof obj === 'string') {
		return obj.trim();
	} else if (Array.isArray(obj)) {
		return obj.map(deepTrim);
	} else if (typeof obj === 'object' && obj !== null) {
		return Object.fromEntries(
			Object.entries(obj).map(([key, value]) => [key, deepTrim(value)])
		);
	}
	return obj;
};

export const normalizeText = (text: string) =>
	text
		.trim()
		.replaceAll(/[^a-zA-Z0-9\s]/g, '') // remove special chars
		.replaceAll(/\s+/g, ' ')
		.toUpperCase();

export const areValuesDifferent = (
	existingValue: unknown,
	updatedValue: unknown
): boolean => {
	if (
		typeof existingValue !== 'object' ||
		existingValue === null ||
		typeof updatedValue !== 'object' ||
		updatedValue === null
	) {
		return existingValue !== updatedValue;
	}

	return JSON.stringify(existingValue) !== JSON.stringify(updatedValue);
};

export const humanizeKey = (key: string): string => {
	return key
		.replaceAll(/([a-z])([A-Z])/g, '$1 $2')
		.replaceAll(/([A-Za-z])(\d+)/g, '$1 $2')
		.replaceAll(/_/g, ' ')
		.replaceAll(/\s+/g, ' ')
		.trim()
		.replaceAll(/\b\w/g, (char) => char.toUpperCase());
};

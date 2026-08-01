import type { AddressData, ContactData } from '@repo/types';

export const CONTACT_LABEL: Record<ContactData['type'], string> = {
	PRIMARY: 'Primary contact',
	SALES: 'Sales contact',
	FINANCE: 'Finance contact',
	COMPLIANCE: 'Compliance contact',
};

export const show = (value: string | number | null | undefined) => {
	if (value === null || value === undefined) return '-';
	const text = String(value).trim();
	return text === '' ? '-' : text;
};

export const formatAddress = (address: AddressData) =>
	[
		address.addressLine1,
		address.addressLine2,
		address.city,
		[address.state, address.postalCode].filter(Boolean).join(' '),
		address.country,
	]
		.map((part) => (part ?? '').trim())
		.filter(Boolean)
		.join(', ');

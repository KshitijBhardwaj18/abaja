import type { ContactsFormValues } from '@repo/schemas';
import type { ContactData, SaveContactsPayload } from '@repo/types';

export type Prefix = 'primary' | 'sales' | 'finance' | 'compliance';

const find = (data: ContactData[], type: ContactData['type']) =>
	data.find((contact) => contact.type === type);

export const toFormValues = (data: ContactData[]): ContactsFormValues => {
	const p = find(data, 'PRIMARY');
	const s = find(data, 'SALES');
	const f = find(data, 'FINANCE');
	const c = find(data, 'COMPLIANCE');
	return {
		primary: {
			name: p?.name ?? '',
			email: p?.email ?? '',
			phone: p?.phone ?? '',
			designation: p?.designation ?? '',
		},
		sales: {
			name: s?.name ?? '',
			email: s?.email ?? '',
			phone: s?.phone ?? '',
		},
		finance: {
			name: f?.name ?? '',
			email: f?.email ?? '',
			phone: f?.phone ?? '',
		},
		compliance: {
			name: c?.name ?? '',
			email: c?.email ?? '',
			phone: c?.phone ?? '',
		},
	};
};

const str = (value?: string) =>
	value && value.trim() !== '' ? value.trim() : null;

export const toPayload = (v: ContactsFormValues): SaveContactsPayload => ({
	contacts: [
		{
			type: 'PRIMARY',
			name: str(v.primary.name),
			email: str(v.primary.email),
			phone: str(v.primary.phone),
			designation: str(v.primary.designation),
		},
		{
			type: 'SALES',
			name: str(v.sales.name),
			email: str(v.sales.email),
			phone: str(v.sales.phone),
			designation: null,
		},
		{
			type: 'FINANCE',
			name: str(v.finance.name),
			email: str(v.finance.email),
			phone: str(v.finance.phone),
			designation: null,
		},
		{
			type: 'COMPLIANCE',
			name: str(v.compliance.name),
			email: str(v.compliance.email),
			phone: str(v.compliance.phone),
			designation: null,
		},
	],
});

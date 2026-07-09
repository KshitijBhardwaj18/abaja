import type { InboxQueryParams } from '@/services/inbox.service';

export const toDateParam = (d: Date) =>
	`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const parseDateParam = (s: string) => {
	const [y, m, d] = s.split('-');
	return new Date(Number(y), Number(m) - 1, Number(d));
};

export const dayStartISO = (s: string) => {
	const d = parseDateParam(s);
	d.setHours(0, 0, 0, 0);
	return d.toISOString();
};

export const dayEndISO = (s: string) => {
	const d = parseDateParam(s);
	d.setHours(23, 59, 59, 999);
	return d.toISOString();
};

export const parseCsvParam = (value: string | null): string[] =>
	(value ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

export function readInboxFilters(sp: URLSearchParams): InboxQueryParams {
	const tag = sp.get('tag') || undefined;
	const from = sp.get('from') || undefined;
	const to = sp.get('to') || undefined;
	const supplierIds = parseCsvParam(sp.get('supplier'));
	const handlerIds = parseCsvParam(sp.get('handler'));
	return {
		tag: tag && tag !== 'ALL' ? tag : undefined,
		box: sp.get('box') === 'sent' ? 'sent' : undefined,
		search: sp.get('q')?.trim() || undefined,
		supplierIds: supplierIds.length ? supplierIds : undefined,
		handlerIds: handlerIds.length ? handlerIds : undefined,
		dateFrom: from ? dayStartISO(from) : undefined,
		dateTo: to ? dayEndISO(to) : undefined,
	};
}

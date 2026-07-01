export const displayValue = (value: unknown) => {
	if (value === null || value === undefined) return '—';
	if (typeof value === 'boolean') return value ? 'Yes' : 'No';
	if (typeof value === 'object') return '…';
	const text = String(value).trim();
	return text === '' ? '—' : text;
};

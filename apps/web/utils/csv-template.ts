export function downloadCsvFromHeaders(
	headers: readonly string[],
	filename: string
) {
	const csv = headers.join(',');
	downloadCsvBlob(csv, filename);
}

// Cells starting with =, +, -, or @ are interpreted as formulas by Excel/
// Sheets/LibreOffice when the CSV is opened (CSV/formula injection). Prefix
// with a single quote to force those tools to treat it as plain text.
const FORMULA_TRIGGER_PATTERN = /^[=+\-@]/;

function escapeCsvCell(value: unknown): string {
	let str = value === null || value === undefined ? '' : String(value);
	if (FORMULA_TRIGGER_PATTERN.test(str)) {
		str = `'${str}`;
	}
	return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function downloadCsvFromRows(
	headers: readonly string[],
	rows: readonly (readonly unknown[])[],
	filename: string
) {
	const csv = [headers, ...rows]
		.map((row) => row.map(escapeCsvCell).join(','))
		.join('\n');
	downloadCsvBlob(csv, filename);
}

function downloadCsvBlob(csv: string, filename: string) {
	const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}

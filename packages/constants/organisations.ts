export const ORGANISATIONS_EXPORT_HEADERS = [
	'Organisation',
	'Code',
	'ISO Form',
	'Address',
	'FM Approval',
	'Sites',
	'Categories',
] as const;

export const SITES_EXPORT_HEADERS = [
	'Code',
	'Name',
	'Organisation',
	'Status',
] as const;

export const ORGANISATIONS_IMPORT_HEADERS = [
	'Code',
	'Organisation',
	'ISO Form',
	'Address',
	'Status',
] as const;

export const SITES_IMPORT_HEADERS = [
	'Site Code',
	'Site Name',
	'Org Code',
] as const;

export const SITES_REQUIRED_IMPORT_HEADERS = ['Site Name', 'Org Code'] as const;

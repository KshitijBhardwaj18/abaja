export const ITEMS_EXPORT_HEADERS = [
	'Code',
	'Name',
	'Description',
	'UOM',
	'Category',
	'HS Code',
	'Status',
	'Sites',
] as const;

export const ITEMS_IMPORT_HEADERS = [
	'Code',
	'Name',
	'Category Code',
	'UOM',
	'HS Code',
	'Description',
	'Status',
	'Sites',
] as const;

export const ITEMS_REQUIRED_IMPORT_HEADERS = [
	'Name',
	'Category Code',
	'UOM',
] as const;

export const SERVICES_IMPORT_HEADERS = [
	'Code',
	'Name',
	'Category Code',
	'Description',
	'Status',
	'Sites',
] as const;

export const SERVICES_REQUIRED_IMPORT_HEADERS = [
	'Name',
	'Category Code',
] as const;

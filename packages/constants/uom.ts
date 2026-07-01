export const UOM_EXPORT_HEADERS = [
	'Code',
	'Name',
	'Class',
	'Class Description',
] as const;

export const UOM_IMPORT_HEADERS = [
	'UOM',
	'UOM Desc.',
	'UOM Class',
	'UOM Class Desc.',
] as const;

export const UOM_CLASSES = [
	{ value: 'QUANTITY', label: 'Quantity Units' },
	{ value: 'PACKAGING', label: 'Packaging Units' },
	{ value: 'WEIGHT', label: 'Weight Measurements' },
	{ value: 'VOLUME', label: 'Volume Measurements' },
	{ value: 'LENGTH', label: 'Length Measurements' },
	{ value: 'AREA', label: 'Area Measurements' },
	{ value: 'SERVICE', label: 'Service & Commercial' },
] as const;

export type UomClassValue = (typeof UOM_CLASSES)[number]['value'];

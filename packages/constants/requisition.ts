import { ItemTypeEnum } from '@repo/enums';

export const CONTRACT_DURATIONS = [
	{ label: '3 months', value: '3_months' },
	{ label: '6 months', value: '6_months' },
	{ label: '1 year', value: '1_year' },
	{ label: '2 years', value: '2_years' },
	{ label: 'Custom', value: 'custom' },
] as const;

export const LINE_TYPES = [ItemTypeEnum.ITEM, ItemTypeEnum.SERVICE] as const;

export const REQUISITIONS_EXPORT_HEADERS = [
	'Number',
	'Org',
	'Category',
	'Requester',
	'Requested',
	'Status',
] as const;

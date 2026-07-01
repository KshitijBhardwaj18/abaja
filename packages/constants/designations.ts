export const DESIGNATION_LEVELS = [
	'L1',
	'L2',
	'L3',
	'L4',
	'L5',
	'L6',
	'L7',
	'EXT', // External
] as const;

export type DesignationLevel = (typeof DESIGNATION_LEVELS)[number];

export const DESIGNATION_RANK = Object.fromEntries(
	DESIGNATION_LEVELS.map((level, index, arr) => [level, arr.length - index])
) as Record<DesignationLevel, number>;

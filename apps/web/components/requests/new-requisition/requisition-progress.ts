import { CreateRequisitionSchema, LineItemSchema } from '@repo/schemas';
import type { CreateRequisitionInput } from '@repo/types';
import type { ZodTypeAny } from 'zod';

export interface RequisitionProgressChip {
	label: string;
	done: boolean;
}

export interface RequisitionProgress {
	percent: number;
	chips: RequisitionProgressChip[];
}

// Top-level keys that aren't a simple "did the user fill this in" field -
// lines/attachments have their own tracking, lineType is a toggle that's
// always pre-set to a default.
const TOP_LEVEL_EXCLUDED = new Set(['lines', 'attachments', 'lineType']);

// A field counts as "required" for progress purposes if its own schema
// rejects an empty value of ITS type - this is derived straight from
// whatever .min(1)/etc rules already exist in the schema (packages/schemas),
// so adding, removing, or loosening a required field there automatically
// updates the progress bar with no changes needed here.
//
// The probe value has to match the field's own type (array fields need [],
// object fields need {}) - probing everything with '' made every optional
// array/object field (supportingFiles, cartonSpec, boxSpec) look required,
// since '' is simply the wrong type for them regardless of optionality.
function unwrapOptional(schema: ZodTypeAny): ZodTypeAny {
	let current = schema;
	// biome-ignore lint/suspicious/noExplicitAny: zod internal _def shape isn't exported
	let def = (current as any)._def;
	while (
		(def?.type === 'optional' ||
			def?.type === 'nullable' ||
			def?.type === 'default') &&
		typeof (current as { unwrap?: () => ZodTypeAny }).unwrap === 'function'
	) {
		current = (current as unknown as { unwrap: () => ZodTypeAny }).unwrap();
		// biome-ignore lint/suspicious/noExplicitAny: zod internal _def shape isn't exported
		def = (current as any)._def;
	}
	return current;
}

function emptyProbeFor(schema: ZodTypeAny): unknown {
	const unwrapped = unwrapOptional(schema);
	// biome-ignore lint/suspicious/noExplicitAny: zod internal _def shape isn't exported
	const type = (unwrapped as any)._def?.type;
	if (type === 'array') return [];
	if (type === 'object') return {};
	return '';
}

function isRequiredField(schema: ZodTypeAny): boolean {
	return !schema.safeParse(emptyProbeFor(schema)).success;
}

function requiredKeys(
	shape: Record<string, ZodTypeAny>,
	excluded: Set<string> = new Set()
): string[] {
	return Object.keys(shape).filter(
		(key) => !excluded.has(key) && isRequiredField(shape[key] as ZodTypeAny)
	);
}

const TOP_LEVEL_REQUIRED_KEYS = requiredKeys(
	CreateRequisitionSchema.shape,
	TOP_LEVEL_EXCLUDED
);
const LINE_REQUIRED_KEYS = requiredKeys(LineItemSchema.shape);

const LABELS: Record<string, string> = {
	departmentId: 'Organisation',
	requesterId: 'Requester',
};

function isFieldFilled(
	shape: Record<string, ZodTypeAny>,
	key: string,
	value: unknown
): boolean {
	return (shape[key] as ZodTypeAny).safeParse(value).success;
}

export function calculateRequisitionProgress(
	values: Pick<CreateRequisitionInput, 'departmentId' | 'requesterId' | 'lines'>
): RequisitionProgress {
	const lines = values.lines ?? [];

	const topLevelChips: RequisitionProgressChip[] = TOP_LEVEL_REQUIRED_KEYS.map(
		(key) => ({
			label: LABELS[key] ?? key,
			done: isFieldFilled(
				CreateRequisitionSchema.shape,
				key,
				(values as Record<string, unknown>)[key]
			),
		})
	);

	const lineChips: RequisitionProgressChip[] = lines.map((line, i) => {
		const filledCount = LINE_REQUIRED_KEYS.filter((key) =>
			isFieldFilled(
				LineItemSchema.shape,
				key,
				(line as Record<string, unknown>)[key]
			)
		).length;
		return {
			label: `Item ${i + 1} (${filledCount}/${LINE_REQUIRED_KEYS.length})`,
			done: filledCount === LINE_REQUIRED_KEYS.length,
		};
	});

	const totalFields =
		TOP_LEVEL_REQUIRED_KEYS.length + lines.length * LINE_REQUIRED_KEYS.length;
	const filledFields =
		topLevelChips.filter((c) => c.done).length +
		lines.reduce(
			(sum, line) =>
				sum +
				LINE_REQUIRED_KEYS.filter((key) =>
					isFieldFilled(
						LineItemSchema.shape,
						key,
						(line as Record<string, unknown>)[key]
					)
				).length,
			0
		);

	const percent =
		totalFields === 0 ? 0 : Math.round((filledFields / totalFields) * 100);

	return {
		percent,
		chips: [...topLevelChips, ...lineChips],
	};
}

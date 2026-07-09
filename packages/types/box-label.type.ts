import type { BoxLabel } from '@repo/db';
import type {
	CreateBoxLabelSchema,
	UpdateBoxLabelSchema,
	UploadBoxLabelsSchema,
} from '@repo/schemas';
import type { z } from 'zod';

export type BoxLabelType = BoxLabel;

export type CreateBoxLabelInput = z.infer<typeof CreateBoxLabelSchema>;
export type UpdateBoxLabelInput = z.infer<typeof UpdateBoxLabelSchema>;
export type UploadBoxLabelsInput = z.infer<typeof UploadBoxLabelsSchema>;

export type { BoxLabelFormValues } from '@repo/schemas';

export interface ParsedBoxLabelRow {
	code: string;
	refNumber?: string;
	description?: string;
	sizeL?: number;
	sizeB?: number;
	sizeH?: number;
	colour?: string;
	board?: string;
	isActive: boolean;
}

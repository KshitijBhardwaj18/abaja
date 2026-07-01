import type {
	ImportDocument,
	ImportDocumentAttachment,
	ImportDocumentStatus,
	ImportDocumentType,
} from '@repo/db';
import type {
	CreateExemptionSchema,
	CreatePermitSchema,
	UpdateExemptionSchema,
	UpdatePermitSchema,
	UploadExemptionsSchema,
	UploadPermitsSchema,
} from '@repo/schemas';
import type { z } from 'zod';

export type { ImportDocumentStatus, ImportDocumentType };

export type ImportDocumentItem = ImportDocument & {
	organisation: { id: string; name: string; code: string };
	attachments: ImportDocumentAttachment[];
};

// Frontend aliases — permits and exemptions pages use these
export type PermitType = ImportDocumentItem;
export type ExemptionType = ImportDocumentItem;

// Input types used by frontend services and queries
export type CreatePermitInput = z.infer<typeof CreatePermitSchema>;
export type UpdatePermitInput = z.infer<typeof UpdatePermitSchema>;
export type UploadPermitsInput = z.infer<typeof UploadPermitsSchema>;

export type CreateExemptionInput = z.infer<typeof CreateExemptionSchema>;
export type UpdateExemptionInput = z.infer<typeof UpdateExemptionSchema>;
export type UploadExemptionsInput = z.infer<typeof UploadExemptionsSchema>;

// Form value types used by frontend form components
export type { ExemptionFormValues, PermitFormValues } from '@repo/schemas';

// Parse types for bulk import (used by server import-documents module)
export interface RawPermitRow {
	'Organisation Code'?: string;
	'HS Code'?: string;
	'Permit Number'?: string;
	'Item Description'?: string;
	'Trade Name'?: string;
	Manufacturer?: string;
	'Original Qty'?: string | number;
	'Original UOM'?: string;
	'Available Qty'?: string | number;
	'Available UOM'?: string;
	'Expiry Date'?: string;
	Notes?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedPermitRow {
	organisationCode: string;
	hsCode: string;
	permitNumber: string;
	itemDescription: string;
	tradeName: string;
	manufacturer: string;
	originalQty: number;
	originalUom: string;
	availableQty: number;
	availableUom: string;
	expiryDate?: string;
	notes?: string;
}

export interface ParsedPermitsOutput {
	permits: ParsedPermitRow[];
}

export interface RawExemptionRow {
	'Organisation Code'?: string;
	Category?: string;
	'HS Code'?: string;
	'Exemption Number'?: string;
	'Item Description'?: string;
	'Original Qty'?: string | number;
	'Original UOM'?: string;
	'Available Qty'?: string | number;
	'Available UOM'?: string;
	'Expiry Date'?: string;
	Notes?: string;
	[key: string]: string | number | null | undefined;
}

export interface ParsedExemptionRow {
	organisationCode: string;
	category: string;
	hsCode: string;
	exemptionNumber?: string;
	itemDescription: string;
	originalQty?: number;
	originalUom?: string;
	availableQty?: number;
	availableUom?: string;
	expiryDate?: string;
	notes?: string;
}

export interface ParsedExemptionsOutput {
	exemptions: ParsedExemptionRow[];
}

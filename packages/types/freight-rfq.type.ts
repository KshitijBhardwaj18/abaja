import type { FreightRequestSupplier, Supplier } from '@repo/db';
import type { FreightQuoteSchema } from '@repo/schemas';
import type { z } from 'zod';

export type FreightRfqSupplierType = FreightRequestSupplier & {
	supplier: Pick<Supplier, 'id' | 'name' | 'email' | 'code' | 'country'>;
};

export type FreightRfqCargoItemType = {
	id: string;
	description: string;
	quantity: number;
	uom: string | null;
	packages: number | null;
	grossWeightKg: number | null;
	hsCode: string | null;
	poLineItem?: { hsCode: string | null };
};

export type FreightRfqDetailType = {
	id: string;
	requestNumber: string;
	status: string;
	modeOfTransport: string;
	awardedSupplierId: string | null;
	cargoItems: FreightRfqCargoItemType[];
	freightRequestSuppliers: FreightRfqSupplierType[];
};

export type FreightQuoteInput = z.infer<typeof FreightQuoteSchema>;

export type SaveFreightQuotePayload = FreightQuoteInput;

export type FreightQuoteComparisonSupplier = {
	id: string;
	supplier: Pick<Supplier, 'id' | 'name'>;
	transitDays: number | null;
	rateValidUntil: string | null;
	paymentTerms: string | null;
	certifications: string[];
	currency: string | null;
	originSubtotal: number | null;
	freightSubtotal: number | null;
	destinationSubtotal: number | null;
	quotedTotal: number | null;
	destCustomsDuties: number | null;
};

export type FreightQuoteComparisonType = {
	id: string;
	awardedSupplierId: string | null;
	suppliers: FreightQuoteComparisonSupplier[];
};

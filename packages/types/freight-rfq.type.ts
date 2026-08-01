import type {
	FreightQuoteField as DbFreightQuoteField,
	FreightRequestItem,
	FreightRequestSupplier,
	Supplier,
} from '@repo/db';

export type FreightRfqSupplierType = FreightRequestSupplier & {
	supplier: Pick<Supplier, 'id' | 'name' | 'email' | 'code' | 'country'>;
};

export type FreightRfqCargoItemType = Pick<
	FreightRequestItem,
	'id' | 'description' | 'quantity' | 'uom' | 'packages' | 'grossWeightKg'
> & {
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

export type FreightQuoteField = Pick<
	DbFreightQuoteField,
	'id' | 'name' | 'fieldType' | 'sortOrder'
>;

export type FreightQuoteComparisonSupplier = Pick<
	FreightRequestSupplier,
	| 'id'
	| 'incoterm'
	| 'transitDays'
	| 'rateValidUntil'
	| 'paymentTerms'
	| 'certifications'
	| 'currency'
> & {
	supplier: Pick<Supplier, 'id' | 'name'>;
	totalAddedCost: number | null;
	landedCost: number | null;
	fieldValues: Record<string, number | null>;
};

export type FreightQuoteComparisonType = {
	id: string;
	awardedSupplierId: string | null;
	quoteFields: FreightQuoteField[];
	suppliers: FreightQuoteComparisonSupplier[];
};

export type FreightQuoteFieldValue = {
	fieldId: string;
	numericValue: number | null;
};

export type SaveFieldValuesPayload = {
	values: FreightQuoteFieldValue[];
	incoterm?: string | null;
	transitDays?: number | null;
	rateValidUntil?: string | null;
	paymentTerms?: string | null;
	certifications?: string[];
	currency?: string | null;
};

export type SupplierSaveData = Omit<SaveFieldValuesPayload, 'values'> & {
	fieldValues: FreightQuoteFieldValue[];
};

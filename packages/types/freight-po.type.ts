import type { FreightPurchaseOrder } from '@repo/db';

export type FreightPoType = FreightPurchaseOrder & {
	freightSupplier: { supplier: { id: string; name: string } };
	items: Array<{
		id: string;
		freightRequestItem: {
			id: string;
			description: string;
			quantity: number;
			uom: string | null;
		};
	}>;
};

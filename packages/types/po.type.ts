import type { POLineItem, PurchaseOrder } from '@repo/db';
import type { PurchaseOrderSchema } from '@repo/schemas';
import type { z } from 'zod';

export interface PoSupplierItem {
	rfqLineId: string;
	itemId: string;
	itemName: string;
	quantity: string;
	uom: string;
	unitPrice: string | null;
	taxPct: string | null;
	leadTimeDays: number | null;
	paymentTerms: string | null;
}

export interface PoSupplierData {
	rfqSupplierId: string;
	supplier: { id: string; name: string; code: string };
	currency: string | null;
	items: PoSupplierItem[];
	purchaseOrders: {
		id: string;
		poNumber: string;
		status: string;
	}[];
}

export interface LetterheadOrganisation {
	id: string;
	name: string;
	address: string | null;
	isoFormNumber: string | null;
	headerUrl: string | null;
	footerUrl: string | null;
	stampUrl: string | null;
}

export type PurchaseOrderType = PurchaseOrder & {
	polines: (POLineItem & {
		requisitionLine: { uom: string };
		importDocumentId?: string | null;
	})[];
	requisition?: {
		organisation: LetterheadOrganisation | null;
	} | null;
	letterheadOrganisation?: LetterheadOrganisation | null;
	footerOrganisation?: LetterheadOrganisation | null;
	stampOrganisation?: LetterheadOrganisation | null;
	poCreatedBy?: { id: string; name: string } | null;
	poApprovedBy?: { id: string; name: string } | null;
};

export type CreatePurchaseOrderInput = z.infer<typeof PurchaseOrderSchema>;

export type ShipmentPo = {
	id: string;
	poNumber: string;
	toSupplier: string | null;
	deliveryTo: string | null;
	requisitionNumber: string;
	requisition?: {
		organisationId: string | null;
		organisation?: {
			id: string;
			name: string;
			code: string;
			address: string | null;
		} | null;
	};
	polines: {
		id: string;
		productName: string;
		hsCode: string | null;
		quantity: number;
		srNo: number;
		requisitionLine?: { uom: string | null };
	}[];
};

import type {
	POAdditionalCharge,
	POLineItem,
	PurchaseOrder,
	SupplierAddress,
} from '@repo/db';
import type { PurchaseOrderSchema } from '@repo/schemas';
import type { z } from 'zod';

// Derived from the real SupplierAddress model (not hand-duplicated) so it
// can't silently drift if the schema changes - only the fields actually
// needed to build the free-text `toSupplierAddress` block on a PO.
export type MinimalSupplierAddress = Pick<
	SupplierAddress,
	'addressLine1' | 'addressLine2' | 'city' | 'state' | 'postalCode' | 'country'
> | null;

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
		requisitionLine?: { uom: string; purchaseType: string | null } | null;
		importDocumentId?: string | null;
	})[];
	additionalCharges: POAdditionalCharge[];
	requisition?: {
		organisation: LetterheadOrganisation | null;
	} | null;
	letterheadOrganisation?: LetterheadOrganisation | null;
	footerOrganisation?: LetterheadOrganisation | null;
	stampOrganisation?: LetterheadOrganisation | null;
	poCreatedBy?: { id: string; name: string } | null;
	poApprovedBy?: { id: string; name: string } | null;
	masterSupplier?: { id: string; name: string; code: string } | null;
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

import type { FreightPurchaseOrder } from '@repo/db';

export type FreightPoType = FreightPurchaseOrder & {
	freightSupplier: {
		supplier: { id: string; name: string };
		incoterm?: string | null;
		paymentTerms?: string | null;
	};
	items: Array<{
		id: string;
		freightRequestItem: {
			id: string;
			description: string;
			quantity: number;
			uom: string | null;
			packages: number | null;
			packageType: string | null;
			grossWeightKg: number | null;
			poLineItem?: { hsCode: string | null } | null;
		};
	}>;
};

export type FreightPoDetailType = FreightPoType & {
	freightRequest: {
		id: string;
		requestNumber: string;
		modeOfTransport: string;
		pol: string | null;
		pod: string | null;
		originCity: string | null;
		destinationCity: string | null;
		purchaseOrder: {
			id: string;
			poNumber: string;
			letterheadOrganisation?: {
				id: string;
				name: string;
				headerUrl: string | null;
			} | null;
			footerOrganisation?: {
				id: string;
				name: string;
				footerUrl: string | null;
			} | null;
			stampOrganisation?: {
				id: string;
				name: string;
				stampUrl: string | null;
			} | null;
		};
		requisition: {
			id: string;
			requisitionNumber: string;
		};
	};
	requiredDocuments: Array<{
		id: string;
		documentTypeId: string;
		documentType: { id: string; name: string };
	}>;
};

export type SaveFreightPoPayload = {
	etdDate?: string | null;
	etaDate?: string | null;
	subject?: string | null;
	documentRef?: string | null;
	paymentTerms?: string | null;
	termsAndConditions?: string[];
	documentTypeIds?: string[];
};

export type FreightPoTransitionResult = {
	id: string;
	status: string;
};

export type FreightPoCargoItem = {
	id: string;
	description: string;
	quantity: number;
	uom: string | null;
	assignedPoId: string | null;
};

export type FreightPoListResponse = {
	pos: FreightPoType[];
	cargoItems: FreightPoCargoItem[];
};

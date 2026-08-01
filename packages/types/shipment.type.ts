import type {
	FreightRequest,
	FreightRequestItem,
	FreightRequestStatus,
	ModeOfTransport,
	Organisation,
	POLineItem,
	PurchaseOrder,
	Requisition,
} from '@repo/db';
import type {
	CargoItemSchema,
	CreateFreightRequestSchema,
} from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type FreightRequestType = FreightRequest;
export type CreateFreightRequestInput = z.infer<
	typeof CreateFreightRequestSchema
>;
export type CargoItemInput = z.infer<typeof CargoItemSchema>;

export type ShipmentQueryParams = PaginatedRequestType & {
	search?: string;
	status?: string[];
	modeOfTransport?: string[];
	ids?: string[];
};

export type ShipmentCargoItem = FreightRequestItem & {
	poLineItem?: Pick<
		POLineItem,
		'id' | 'productName' | 'hsCode' | 'quantity' | 'srNo'
	> & {
		requisitionLine?: { uom: string | null };
	};
};

export type ShipmentWithRelations = FreightRequestType & {
	purchaseOrder?: Pick<
		PurchaseOrder,
		'id' | 'poNumber' | 'requisitionId' | 'requisitionNumber'
	>;
	requisition?: Pick<Requisition, 'id' | 'requisitionNumber'>;
	containerType?: { id: string; name: string } | null;
	deliveryOrganisation?: Pick<
		Organisation,
		'id' | 'name' | 'code' | 'address'
	> | null;
	cargoItems?: ShipmentCargoItem[];
};

export type CargoRow = {
	id?: string;
	poLineItemId: string;
	description: string;
	hsCode: string;
	quantity: number;
	uom: string;
	packages: number | null;
	packageType: string | null;
	lengthCm: number | null;
	breadthCm: number | null;
	heightCm: number | null;
	grossWeightKg: number | null;
	netWeightKg: number | null;
};

export type ShipmentSummary = {
	id: string;
	requestNumber: string;
	status: FreightRequestStatus;
	modeOfTransport: ModeOfTransport;
	awardedSupplierId: string | null;
	awardedSupplier: {
		id: string;
		supplier: { id: string; name: string };
	} | null;
	pol: string | null;
	pod: string | null;
	originCity: string | null;
	destinationCity: string | null;
	needByDate: Date | null;
	commodity: string | null;
	cargoReadyDate: Date | null;
	deliveryOrganisation: string | null;
	purchaseOrder: Pick<PurchaseOrder, 'id' | 'poNumber'>;
	requisition: Pick<Requisition, 'id' | 'requisitionNumber'>;
	hasFreightPo: boolean;
	incoterms: string | null;
};

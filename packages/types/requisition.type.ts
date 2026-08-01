import type {
	POStatus,
	Requisition,
	RequisitionAttachment,
	RequisitionLineItem,
	RequisitionRevisionThread,
} from '@repo/db';
import {
	BoxSpecSchema,
	CartonSpecSchema,
	CreateRequisitionSchema,
	LineItemSchema,
} from '@repo/schemas';
import { z } from 'zod';

export type LineItemInput = z.infer<typeof LineItemSchema>;
export type CreateRequisitionInput = z.infer<typeof CreateRequisitionSchema>;
export type CartonSpec = z.infer<typeof CartonSpecSchema>;
export type BoxSpec = z.infer<typeof BoxSpecSchema>;

export type CreateRequisitionPayload = CreateRequisitionInput;

export type UpdateRequisitionPayload = Partial<
	Omit<CreateRequisitionInput, 'lines' | 'lineType'>
> & {
	deletedLineIds?: string[];
	lines?: (Partial<LineItemInput> & { id?: string })[];
};

export type AttachmentType = Pick<
	RequisitionAttachment,
	'id' | 'name' | 'url' | 'type' | 'key'
>;

export type RequisitionLineType = RequisitionLineItem & {
	category?: { id: string; name: string } | null;
	site?: { id: string; name: string } | null;
	item?: { id: string; name: string; type?: string } | null;
	handler?: { id: string; name: string } | null;
	attachments?: AttachmentType[];
	cartonSpec?: CartonSpec | null;
	boxSpec?: BoxSpec | null;
	poline?: {
		id: string;
		purchaseOrder: { status: string };
	} | null;
	rfqLineItem?: {
		id: string;
		_count: { rfqSupplierItems: number };
	} | null;
};

export type RevisionThreadEntryType = RequisitionRevisionThread & {
	user: { id: string; name: string };
};

export type RequisitionPurchaseOrderType = {
	id: string;
	poNumber: string;
	poDate: Date;
	totalAmount: string;
	currency: string | null;
	status: POStatus;
};

export type RequisitionType = Requisition & {
	requestedBy: { id: string; name: string; email: string };
	organisation?: { id: string; name: string; code: string } | null;
	factoryManager?: { id: string; name: string } | null;
	purchaseHead?: { id: string; name: string } | null;
	procurementHandler?: { id: string; name: string } | null;
	lines: RequisitionLineType[];
	attachments?: AttachmentType[];
	purchaseOrders?: RequisitionPurchaseOrderType[];
};

export interface LineAssignmentInput {
	lineId: string;
	handlerId?: string;
	purchaseType: string;
}

export interface ApproveRequisitionInput {
	handlerId?: string;
	notes?: string;
	lineAssignments?: LineAssignmentInput[];
}

export interface ReassignLineInput {
	lineId: string;
	// undefined = leave unchanged; null = explicitly clear back to default handler
	handlerId?: string | null;
	purchaseType?: string;
}

export interface ReassignHandlersInput {
	lineAssignments: ReassignLineInput[];
}

export interface RequisitionsQueryParams {
	page?: number;
	limit?: number;
	status?: string[];
	search?: string;
	ids?: string[];
	organisationId?: string[];
	requesterId?: string[];
	handlerId?: string[];
	dateFrom?: string;
	dateTo?: string;
}

export interface RequisitionFilterOptionsType {
	organisations: { id: string; name: string; code: string }[];
	requesters: { id: string; name: string }[];
	handlers: { id: string; name: string }[];
}

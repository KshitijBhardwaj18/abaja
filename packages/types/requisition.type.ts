import type {
	Requisition,
	RequisitionAttachment,
	RequisitionLineItem,
	RequisitionRevisionThread,
} from '@repo/db';
import { CreateRequisitionSchema, LineItemSchema } from '@repo/schemas';
import { z } from 'zod';

export type LineItemInput = z.infer<typeof LineItemSchema>;
export type CreateRequisitionInput = z.infer<typeof CreateRequisitionSchema>;

export type CreateRequisitionPayload = CreateRequisitionInput & {
	isDraft?: boolean;
};

export type UpdateRequisitionPayload = Partial<
	Omit<CreateRequisitionInput, 'lines' | 'lineType'>
> & {
	isDraft?: boolean;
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
};

export type RevisionThreadEntryType = RequisitionRevisionThread & {
	user: { id: string; name: string };
};

export type RequisitionType = Requisition & {
	requestedBy: { id: string; name: string; email: string };
	organisation?: { id: string; name: string; code: string } | null;
	factoryManager?: { id: string; name: string } | null;
	purchaseHead?: { id: string; name: string } | null;
	procurementHandler1?: { id: string; name: string } | null;
	lines: RequisitionLineType[];
	attachments?: AttachmentType[];
};

export interface ApproveRequisitionInput {
	handlerId?: string;
	purchaseType?: string;
	notes?: string;
	lineHandlers?: { lineId: string; handlerId: string }[];
}

export interface RequisitionsQueryParams {
	page?: number;
	limit?: number;
	status?: string;
	search?: string;
}

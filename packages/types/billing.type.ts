import type {
	PurchaseOrder,
	SupplierInvoice,
	SupplierInvoicePayment,
	User,
} from '@repo/db';
import type { CreateSupplierInvoiceSchema } from '@repo/schemas';
import type { z } from 'zod';
import type { PaginatedRequestType } from './pagination.type';

export type SupplierInvoicePaymentType = SupplierInvoicePayment;

export type SupplierInvoiceType = SupplierInvoice & {
	purchaseOrder: Pick<PurchaseOrder, 'id' | 'poNumber' | 'toSupplier'> & {
		requisition: {
			procurementHandler: Pick<User, 'id' | 'name'> | null;
		};
	};
	createdBy: Pick<User, 'id' | 'name'> | null;
	handlerClosedBy: Pick<User, 'id' | 'name'> | null;
	accountsClosedBy: Pick<User, 'id' | 'name'> | null;
	payments: SupplierInvoicePaymentType[];
};

export type SupplierInvoiceQueryParams = PaginatedRequestType & {
	ids?: string[];
	search?: string;
	status?: string[];
	supplierId?: string[];
	purchaseOrderId?: string;
	dateFrom?: string;
	dateTo?: string;
};

export type CreateSupplierInvoiceInput = z.infer<
	typeof CreateSupplierInvoiceSchema
>;
export type UpdateSupplierInvoiceInput = Partial<CreateSupplierInvoiceInput>;

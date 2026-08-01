import type {
	CreateSupplierInvoiceInput,
	SupplierInvoiceType,
} from '@repo/types';
import { formatDate } from '@repo/utils';

export const getInvoiceFormDefaults = (
	invoice?: SupplierInvoiceType | null
): CreateSupplierInvoiceInput => ({
	purchaseOrderId: invoice?.purchaseOrderId ?? '',
	invoiceNumber: invoice?.invoiceNumber ?? '',
	invoiceDate: formatDate(invoice?.invoiceDate, 'yyyy-MM-dd') ?? '',
	dueDate: formatDate(invoice?.dueDate, 'yyyy-MM-dd') ?? '',
	amount: invoice?.amount != null ? Number(invoice.amount) : undefined,
	currency: invoice?.currency ?? 'USD',
	exchangeRate: invoice?.exchangeRate ? Number(invoice.exchangeRate) : 0,
	vatRate: invoice?.vatRate ?? '0_IMPORTS',
	finalPayableRo: invoice?.finalPayableRo
		? Number(invoice.finalPayableRo)
		: undefined,
	remark: invoice?.remark ?? '',
	payments: invoice?.payments?.length
		? invoice.payments.map((p) => ({
				id: p.id,
				currency: p.currency,
				amount: Number(p.amount),
				dueDate: formatDate(p.dueDate, 'yyyy-MM-dd') ?? '',
				paidDate: formatDate(p.paidDate, 'yyyy-MM-dd'),
				status: p.status,
				attachmentUrl: p.attachmentUrl,
				attachmentMeta: p.attachmentMeta as {
					name: string;
					type: string;
					size: number;
				} | null,
			}))
		: [],
});

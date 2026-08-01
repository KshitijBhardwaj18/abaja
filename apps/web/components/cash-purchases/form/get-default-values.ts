import type { CashPurchaseType, CreateCashPurchaseInput } from '@repo/types';
import { format } from 'date-fns';

export function getDefaultValues(
	cashPurchase?: CashPurchaseType | null
): CreateCashPurchaseInput {
	if (!cashPurchase) {
		return {
			requisitionId: '',
			organisationId: '',
			siteId: undefined,
			categoryId: '',
			supplierId: undefined,
			handlerId: undefined,
			logOnBehalfOfId: undefined,
			purchaseDate: format(new Date(), 'yyyy-MM-dd'),
			receiptNumber: undefined,
			notes: undefined,
			items: [{ itemId: '', quantity: 1, uom: '', amount: 0 }],
		};
	}

	return {
		requisitionId: cashPurchase.requisitionId,
		organisationId: cashPurchase.organisationId,
		siteId: cashPurchase.siteId ?? undefined,
		categoryId: cashPurchase.categoryId,
		supplierId: cashPurchase.supplierId ?? undefined,
		handlerId: cashPurchase.handlerId ?? undefined,
		logOnBehalfOfId: cashPurchase.logOnBehalfOfId ?? undefined,
		purchaseDate: format(new Date(cashPurchase.purchaseDate), 'yyyy-MM-dd'),
		receiptNumber: cashPurchase.receiptNumber ?? undefined,
		notes: cashPurchase.notes ?? undefined,
		items: cashPurchase.items.map((item) => ({
			itemId: item.itemId,
			quantity: Number(item.quantity),
			uom: item.uom,
			amount: Number(item.amount),
		})),
	};
}

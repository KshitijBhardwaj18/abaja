import type { CreateDailyContractInput, DailyContractType } from '@repo/types';
import { format } from 'date-fns';

export function getDefaultValues(
	dailyContract?: DailyContractType | null
): CreateDailyContractInput {
	if (!dailyContract) {
		return {
			organisationId: '',
			categoryId: '',
			supplierId: undefined,
			contractAmount: 0,
			poNumber: undefined,
			isoReference: undefined,
			issueDate: format(new Date(), 'yyyy-MM-dd'),
			duration: '',
			expiryDate: format(new Date(), 'yyyy-MM-dd'),
			deliveryTerms: undefined,
			paymentTerms: undefined,
			deliverTo: undefined,
			supplierContact: undefined,
			notesSpecialTerms: undefined,
			termsAndConditions: [],
		};
	}

	return {
		organisationId: dailyContract.organisationId,
		categoryId: dailyContract.categoryId,
		supplierId: dailyContract.supplierId ?? undefined,
		contractAmount: Number(dailyContract.contractAmount),
		poNumber: dailyContract.poNumber ?? undefined,
		isoReference: dailyContract.isoReference ?? undefined,
		issueDate: format(new Date(dailyContract.issueDate), 'yyyy-MM-dd'),
		duration: dailyContract.duration,
		expiryDate: format(new Date(dailyContract.expiryDate), 'yyyy-MM-dd'),
		deliveryTerms: dailyContract.deliveryTerms ?? undefined,
		paymentTerms: dailyContract.paymentTerms ?? undefined,
		deliverTo: dailyContract.deliverTo ?? undefined,
		supplierContact: dailyContract.supplierContact ?? undefined,
		notesSpecialTerms: dailyContract.notesSpecialTerms ?? undefined,
		termsAndConditions: dailyContract.termsAndConditions ?? [],
	};
}

import type { CreatePayTermInput, PayTermType } from '@repo/types';

export function getDefaultValues(
	payTerm?: PayTermType | null
): CreatePayTermInput {
	return {
		code: payTerm?.code ?? '',
		description: payTerm?.description ?? '',
		effectiveFrom: payTerm?.effectiveFrom
			? new Date(payTerm.effectiveFrom).toISOString().split('T')[0]
			: undefined,
		effectiveTo: payTerm?.effectiveTo
			? new Date(payTerm.effectiveTo).toISOString().split('T')[0]
			: undefined,
		isActive: payTerm?.isActive ?? true,
	};
}

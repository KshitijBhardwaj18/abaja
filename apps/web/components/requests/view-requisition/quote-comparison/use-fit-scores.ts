import type { QuoteComparisonType } from '@repo/types';
import { useMemo, useState } from 'react';

export interface IsoWeights {
	price: number;
	quality: number;
	delivery: number;
	responsiveness: number;
	paymentTerms: number;
	availability: number;
}

export const WEIGHT_FIELDS = [
	{ key: 'price', label: 'Price / landed' },
	{ key: 'quality', label: 'Quality & compliance' },
	{ key: 'delivery', label: 'Delivery / lead time' },
	{ key: 'responsiveness', label: 'Responsiveness' },
	{ key: 'paymentTerms', label: 'Payment terms' },
	{ key: 'availability', label: 'Availability' },
] as const;

const DEFAULT_WEIGHTS: IsoWeights = {
	price: 30,
	quality: 24,
	delivery: 20,
	responsiveness: 10,
	paymentTerms: 10,
	availability: 5,
};

// More favourable credit = higher score
const PAYMENT_TERMS_SCORE: Record<string, number> = {
	'60_days_net': 100,
	'60_days_lc': 100,
	'45_days_net': 80,
	'30_days_net': 60,
	against_documents: 50,
	cash_on_delivery: 40,
	'50_advance_50_delivery': 30,
	'100_advance': 20,
};

function computeFitScores(
	suppliers: QuoteComparisonType['suppliers'],
	lineItems: QuoteComparisonType['lineItems'],
	weights: IsoWeights
): Map<string, number> {
	const scores = new Map<string, number>();
	const totalLines = lineItems.length;

	const lineMinPrices = new Map<string, Map<string, number>>();
	for (const line of lineItems) {
		const byCurrency = new Map<string, number>();
		for (const si of line.supplierItems) {
			if (!si.unitPrice || si.unitPrice <= 0) continue;
			const supplier = suppliers.find((s) => s.id === si.rfqSupplierId);
			const currency = supplier?.currency ?? 'UNKNOWN';
			const existing = byCurrency.get(currency);
			if (existing == null || si.unitPrice < existing) {
				byCurrency.set(currency, si.unitPrice);
			}
		}
		lineMinPrices.set(line.id, byCurrency);
	}

	const minLeadTime = Math.min(
		...suppliers.map((s) => s.leadTimeDays ?? Number.POSITIVE_INFINITY)
	);

	for (const supplier of suppliers) {
		let priceScoreSum = 0;
		let priceScoreCount = 0;
		for (const line of lineItems) {
			const si = line.supplierItems.find(
				(i) => i.rfqSupplierId === supplier.id
			);
			if (!si?.unitPrice || si.unitPrice <= 0) continue;
			const currency = supplier.currency ?? 'UNKNOWN';
			const minPrice = lineMinPrices.get(line.id)?.get(currency);
			if (minPrice == null) continue;
			priceScoreSum += (minPrice / si.unitPrice) * 100;
			priceScoreCount++;
		}
		const priceScore =
			priceScoreCount > 0 ? priceScoreSum / priceScoreCount : 50;

		// 2 qualifications = full score; each adds 50 points. Capped at 100.
		const QUALIFICATIONS_FOR_FULL_SCORE = 2;
		const qualityScore = Math.min(
			(supplier.qualifications.length / QUALIFICATIONS_FOR_FULL_SCORE) * 100,
			100
		);

		const deliveryScore =
			supplier.leadTimeDays != null && minLeadTime < Number.POSITIVE_INFINITY
				? (minLeadTime / supplier.leadTimeDays) * 100
				: 50;

		const quotedLines = lineItems.filter((line) => {
			const si = line.supplierItems.find(
				(i) => i.rfqSupplierId === supplier.id
			);
			return si?.unitPrice != null && si.unitPrice > 0;
		}).length;
		const responsivenessScore =
			totalLines > 0 ? (quotedLines / totalLines) * 100 : 0;

		const firstPaymentTerms = lineItems
			.flatMap((l) => l.supplierItems)
			.find((si) => si.rfqSupplierId === supplier.id)?.paymentTerms;
		const paymentTermsScore =
			firstPaymentTerms != null
				? (PAYMENT_TERMS_SCORE[firstPaymentTerms] ?? 50)
				: 50;

		// Availability: whether supplier can fulfill all lines (same signal as responsiveness).
		// TODO: replace with a dedicated stock/availability field when supplier onboarding adds it.
		const availabilityScore = responsivenessScore;

		const totalWeight =
			weights.price +
			weights.quality +
			weights.delivery +
			weights.responsiveness +
			weights.paymentTerms +
			weights.availability;

		const fitScore =
			totalWeight > 0
				? (priceScore * weights.price +
						qualityScore * weights.quality +
						deliveryScore * weights.delivery +
						responsivenessScore * weights.responsiveness +
						paymentTermsScore * weights.paymentTerms +
						availabilityScore * weights.availability) /
					totalWeight
				: 0;

		scores.set(supplier.id, Math.min(Math.max(fitScore, 0), 100));
	}

	return scores;
}

export function useFitScores(
	suppliers: QuoteComparisonType['suppliers'] | undefined,
	lineItems: QuoteComparisonType['lineItems']
) {
	const [weights, setWeights] = useState<IsoWeights>(DEFAULT_WEIGHTS);

	const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

	const fitScores = useMemo(() => {
		if (!suppliers?.length || !lineItems.length)
			return new Map<string, number>();
		return computeFitScores(suppliers, lineItems, weights);
	}, [suppliers, lineItems, weights]);

	return { weights, setWeights, totalWeight, fitScores };
}

import { PAYMENT_TERMS_SCORE } from '@repo/constants';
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

// Fit score is computed per (line item, supplier) pair, not once per supplier
// for the whole RFQ - every other number on a supplier's card (price, lead
// time, payment terms) is specific to that one item, so the fit badge has to
// be too, or it silently shows a different item's numbers baked into the
// score. Returns Map<lineItemId, Map<supplierId, score>>.
function computeFitScores(
	suppliers: QuoteComparisonType['suppliers'],
	lineItems: QuoteComparisonType['lineItems'],
	weights: IsoWeights
): Map<string, Map<string, number>> {
	const totalWeight =
		weights.price +
		weights.quality +
		weights.delivery +
		weights.responsiveness +
		weights.paymentTerms +
		weights.availability;

	// Responsiveness/availability reflect how reliably a supplier quotes
	// across the whole RFQ, not a single line - that's an RFQ-wide trait
	// computed once per supplier and reused on every item's card.
	const totalLines = lineItems.length;
	const responsivenessBySupplier = new Map<string, number>();
	for (const supplier of suppliers) {
		const quotedLines = lineItems.filter((line) =>
			line.supplierItems.some(
				(si) =>
					si.rfqSupplierId === supplier.id &&
					si.unitPrice != null &&
					si.unitPrice > 0
			)
		).length;
		responsivenessBySupplier.set(
			supplier.id,
			totalLines > 0 ? (quotedLines / totalLines) * 100 : 0
		);
	}

	const result = new Map<string, Map<string, number>>();

	for (const line of lineItems) {
		// Per-line minimums, scoped by currency since prices/lead times in
		// different currencies (or just different units) aren't comparable.
		const minPriceByCurrency = new Map<string, number>();
		const minLeadTime = Math.min(
			...line.supplierItems
				.map((si) => si.leadTimeDays)
				.filter((d): d is number => d != null && d > 0)
		);
		for (const si of line.supplierItems) {
			if (si.unitPrice == null || si.unitPrice <= 0) continue;
			const currency =
				suppliers.find((s) => s.id === si.rfqSupplierId)?.currency ?? 'UNKNOWN';
			const existing = minPriceByCurrency.get(currency);
			if (existing == null || si.unitPrice < existing) {
				minPriceByCurrency.set(currency, si.unitPrice);
			}
		}

		const supplierScores = new Map<string, number>();

		for (const supplier of suppliers) {
			const si = line.supplierItems.find(
				(i) => i.rfqSupplierId === supplier.id
			);

			// No basis for a real number = 0, not a neutral default - otherwise
			// an unquoted card inflates its score from fallback values alone.
			let priceScore = 0;
			if (si?.unitPrice != null && si.unitPrice > 0) {
				const minPrice = minPriceByCurrency.get(supplier.currency ?? 'UNKNOWN');
				if (minPrice != null) priceScore = (minPrice / si.unitPrice) * 100;
			}

			const QUALIFICATIONS_FOR_FULL_SCORE = 2;
			const qualityScore = Math.min(
				(supplier.qualifications.length / QUALIFICATIONS_FOR_FULL_SCORE) * 100,
				100
			);

			let deliveryScore = 0;
			if (
				si?.leadTimeDays != null &&
				si.leadTimeDays > 0 &&
				minLeadTime < Number.POSITIVE_INFINITY
			) {
				deliveryScore = (minLeadTime / si.leadTimeDays) * 100;
			}

			const paymentTermsScore =
				si?.paymentTerms != null
					? (PAYMENT_TERMS_SCORE[si.paymentTerms] ?? 50)
					: 0;

			const responsivenessScore =
				responsivenessBySupplier.get(supplier.id) ?? 0;
			// Availability: whether the supplier can fulfill all lines (same
			// signal as responsiveness).
			// TODO: replace with a dedicated stock/availability field when
			// supplier onboarding adds one.
			const availabilityScore = responsivenessScore;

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

			supplierScores.set(supplier.id, Math.min(Math.max(fitScore, 0), 100));
		}

		result.set(line.id, supplierScores);
	}

	return result;
}

export function useFitScores(
	suppliers: QuoteComparisonType['suppliers'] | undefined,
	lineItems: QuoteComparisonType['lineItems']
) {
	const [weights, setWeights] = useState<IsoWeights>(DEFAULT_WEIGHTS);

	const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

	const fitScoresByLineItem = useMemo(() => {
		if (!suppliers?.length || !lineItems.length)
			return new Map<string, Map<string, number>>();
		return computeFitScores(suppliers, lineItems, weights);
	}, [suppliers, lineItems, weights]);

	return { weights, setWeights, totalWeight, fitScoresByLineItem };
}

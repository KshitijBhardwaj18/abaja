import type { FreightQuoteComparisonSupplier } from '@repo/types';
import { useMemo, useState } from 'react';

export interface FreightIsoWeights {
	price: number;
	transit: number;
	compliance: number;
	paymentTerms: number;
	responsiveness: number;
	availability: number;
}

export const FREIGHT_WEIGHT_FIELDS = [
	{ key: 'price', label: 'Price / total' },
	{ key: 'transit', label: 'Transit time' },
	{ key: 'compliance', label: 'Compliance / certs' },
	{ key: 'paymentTerms', label: 'Payment terms' },
	{ key: 'responsiveness', label: 'Responsiveness' },
	{ key: 'availability', label: 'Availability' },
] as const;

const DEFAULT_WEIGHTS: FreightIsoWeights = {
	price: 30,
	transit: 25,
	compliance: 15,
	paymentTerms: 15,
	responsiveness: 10,
	availability: 5,
};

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

function computeFreightFitScores(
	suppliers: FreightQuoteComparisonSupplier[],
	weights: FreightIsoWeights
): Map<string, number> {
	const scores = new Map<string, number>();
	const respondedSuppliers = suppliers.filter(
		(s) => s.quotedTotal != null && s.quotedTotal > 0
	);

	if (respondedSuppliers.length === 0) return scores;

	const minTotal = Math.min(
		...respondedSuppliers.map((s) => s.quotedTotal ?? Number.POSITIVE_INFINITY)
	);

	const minTransit = Math.min(
		...respondedSuppliers.map((s) => s.transitDays ?? Number.POSITIVE_INFINITY)
	);

	for (const supplier of suppliers) {
		const hasQuote = supplier.quotedTotal != null && supplier.quotedTotal > 0;

		const total = supplier.quotedTotal ?? 0;
		const priceScore = hasQuote && minTotal > 0 ? (minTotal / total) * 100 : 50;

		const transitScore =
			supplier.transitDays != null && minTransit < Number.POSITIVE_INFINITY
				? (minTransit / supplier.transitDays) * 100
				: 50;

		const certCount = supplier.certifications
			? supplier.certifications.length
			: 0;
		const complianceScore = Math.min((certCount / 2) * 100, 100);

		const paymentTermsScore =
			supplier.paymentTerms != null
				? (PAYMENT_TERMS_SCORE[supplier.paymentTerms] ?? 50)
				: 50;

		const responsivenessScore = hasQuote ? 100 : 0;

		const availabilityScore = responsivenessScore;

		const totalWeight =
			weights.price +
			weights.transit +
			weights.compliance +
			weights.paymentTerms +
			weights.responsiveness +
			weights.availability;

		const fitScore =
			totalWeight > 0
				? (priceScore * weights.price +
						transitScore * weights.transit +
						complianceScore * weights.compliance +
						paymentTermsScore * weights.paymentTerms +
						responsivenessScore * weights.responsiveness +
						availabilityScore * weights.availability) /
					totalWeight
				: 0;

		scores.set(supplier.id, Math.min(Math.max(fitScore, 0), 100));
	}

	return scores;
}

export function useFreightFitScores(
	suppliers: FreightQuoteComparisonSupplier[] | undefined
) {
	const [weights, setWeights] = useState<FreightIsoWeights>(DEFAULT_WEIGHTS);

	const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

	const fitScores = useMemo(() => {
		if (!suppliers?.length) return new Map<string, number>();
		return computeFreightFitScores(suppliers, weights);
	}, [suppliers, weights]);

	return { weights, setWeights, totalWeight, fitScores };
}

'use client';

import {
	COMPARISON_CONFIRM_HEIGHT,
	COMPARISON_HEADER_HEIGHT,
	COMPARISON_ROW_HEIGHT,
} from '@repo/constants';
import { ShipmentSummary } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import {
	useAwardForwarderMutation,
	useFreightQuoteComparisonQuery,
	useUnawardForwarderMutation,
} from '@/queries';
import { ForwarderComparisonCard } from './ForwarderComparisonCard';
import { useFreightFitScores } from './use-freight-fit-scores';

const LABEL_ROWS = [
	{ key: 'transitDays', label: 'Transit days' },
	{ key: 'rateValidity', label: 'Rate validity' },
	{ key: 'paymentTerms', label: 'Payment terms' },
	{ key: 'certifications', label: 'Certifications' },
	{ key: 'originSubtotal', label: 'Origin subtotal' },
	{ key: 'freightSubtotal', label: 'Freight subtotal' },
	{ key: 'destinationSubtotal', label: 'Destination subtotal' },
	{ key: 'total', label: 'Landed cost' },
	{ key: 'estDuty', label: 'Est. duty (excl.)' },
	{ key: 'fitScore', label: 'Fit score' },
] as const;

interface ShipmentQuotesTabProps {
	shipmentId: string;
	summary: ShipmentSummary;
}

export function ShipmentQuotesTab({
	shipmentId,
	summary,
}: ShipmentQuotesTabProps) {
	const {
		data: comparison,
		isLoading,
		isError,
	} = useFreightQuoteComparisonQuery(shipmentId);

	const awardMutation = useAwardForwarderMutation(shipmentId);
	const unawardMutation = useUnawardForwarderMutation(shipmentId);

	const isPending = awardMutation.isPending || unawardMutation.isPending;
	const isLocked = !!summary?.hasFreightPo;

	const { fitScores } = useFreightFitScores(comparison?.suppliers);

	const [showUnawardDialog, setShowUnawardDialog] = useState(false);

	const lowestSupplierId = useMemo(() => {
		if (!comparison?.suppliers.length) return null;
		const quoted = comparison.suppliers.filter((s) => s.quotedTotal != null);
		if (quoted.length === 0) return null;
		const byCurrency = new Map<string, { id: string; total: number }>();
		for (const s of quoted) {
			const currency = s.currency ?? 'UNKNOWN';
			const total = Number(s.quotedTotal) ?? 0;
			const existing = byCurrency.get(currency);
			if (!existing || total < existing.total) {
				byCurrency.set(currency, { id: s.id, total });
			}
		}
		if (byCurrency.size === 1) return [...byCurrency.values()][0]?.id ?? null;
		return null;
	}, [comparison?.suppliers]);

	const bestFitSupplierId = useMemo(() => {
		let best: { id: string; score: number } | null = null;
		for (const [id, score] of fitScores) {
			if (!best || score > best.score) best = { id, score };
		}
		return best?.id ?? null;
	}, [fitScores]);

	const awardedSupplier = comparison?.awardedSupplierId
		? (comparison.suppliers.find(
				(s) => s.id === comparison.awardedSupplierId
			) ?? null)
		: null;

	if (isLoading) {
		return (
			<div className='flex items-center justify-center py-20'>
				<GlobalLoading />
			</div>
		);
	}

	if (isError) {
		return (
			<LockedPlaceholder
				title='Failed to load comparison'
				description='There was an error loading the quote data. Please refresh the page.'
			/>
		);
	}

	if (!comparison || comparison.suppliers.length === 0) {
		return (
			<div className='pt-4'>
				<LockedPlaceholder
					title='No quotes to compare'
					description='Once forwarders submit quotes they will appear here for comparison.'
				/>
			</div>
		);
	}

	function handleCardClick(supplierId: string) {
		if (!comparison) return;
		if (comparison.awardedSupplierId === supplierId) {
			setShowUnawardDialog(true);
			return;
		}
		awardMutation.mutate(supplierId);
	}

	function handleUnaward() {
		unawardMutation.mutate(undefined, {
			onSuccess: () => setShowUnawardDialog(false),
		});
	}

	return (
		<div className='space-y-4 mt-3'>
			<div className='space-y-3'>
				<div>
					<h2 className='text-sm font-semibold'>Forwarder comparison</h2>
					<p className='text-xs text-muted-foreground mt-0.5'>
						Charge build-up, transit and fit score per forwarder.
					</p>
				</div>

				<Card className='rounded-2xl shadow-none gap-0 py-0 overflow-hidden'>
					<div className='overflow-x-auto'>
						<div
							className='flex gap-3 p-4'
							style={{
								minWidth: 160 + comparison.suppliers.length * 220,
							}}
						>
							<div className='w-40 shrink-0 sticky left-0 z-10 bg-card'>
								<div
									style={{
										height: COMPARISON_HEADER_HEIGHT,
									}}
								/>
								{LABEL_ROWS.map((row) => (
									<div
										key={row.key}
										className='flex items-center'
										style={{
											height: COMPARISON_ROW_HEIGHT,
										}}
									>
										{row.key === 'total' || row.key === 'fitScore' ? (
											<span className='text-xs font-semibold'>
												{row.key === 'total'
													? `Landed cost (${comparison.suppliers[0]?.currency ?? '—'})`
													: row.label}
											</span>
										) : (
											<span className='text-xs text-muted-foreground'>
												{row.label}
											</span>
										)}
									</div>
								))}
								<div
									style={{
										height: COMPARISON_CONFIRM_HEIGHT,
									}}
								/>
							</div>

							{comparison.suppliers.map((supplier) => (
								<ForwarderComparisonCard
									key={supplier.id}
									supplier={supplier}
									isConfirmed={comparison.awardedSupplierId === supplier.id}
									isLowest={lowestSupplierId === supplier.id}
									isBestFit={bestFitSupplierId === supplier.id}
									fitScore={fitScores.get(supplier.id) ?? 0}
									onConfirm={() => handleCardClick(supplier.id)}
									isPending={isPending}
									isReadOnly={isLocked}
								/>
							))}
						</div>
					</div>
				</Card>
			</div>

			<ConfirmDialog
				open={showUnawardDialog}
				onOpenChange={setShowUnawardDialog}
				title='Unconfirm this award?'
				description={`${awardedSupplier?.supplier.name ?? 'This forwarder'} is currently awarded. Unconfirming reopens the item — you'll need to award a supplier again before a PO can be raised.`}
				confirmLabel='Unconfirm'
				confirmVariant='destructive'
				isPending={unawardMutation.isPending}
				onConfirm={handleUnaward}
			/>
		</div>
	);
}

'use client';

import type { ShipmentSummary } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { useMemo } from 'react';
import GlobalLoading from '@/app/loading';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { useFreightQuoteComparisonQuery } from '@/queries';
import { ComparisonDialogs } from './ComparisonDialogs';
import { ComparisonLabelColumn } from './ComparisonLabelColumn';
import { ForwarderComparisonCard } from './ForwarderComparisonCard';
import { useFreightFitScores } from './use-freight-fit-scores';
import { useComparisonActions } from './useComparisonActions';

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

	const actions = useComparisonActions(shipmentId, comparison);
	const { fitScores } = useFreightFitScores(comparison?.suppliers);
	const isLocked = !!summary?.hasFreightPo;

	const lowestSupplierId = useMemo(() => {
		if (!comparison?.suppliers.length) return null;
		const quoted = comparison.suppliers.filter((s) => s.landedCost != null);
		if (quoted.length === 0) return null;
		const byCurrency = new Map<string, { id: string; total: number }>();
		for (const s of quoted) {
			const currency = s.currency ?? 'UNKNOWN';
			const total = Number(s.landedCost) ?? 0;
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

	const quoteFields = comparison.quoteFields ?? [];

	return (
		<div className='space-y-4 mt-3'>
			<div className='space-y-3'>
				<div>
					<h2 className='text-sm font-semibold'>Forwarder comparison</h2>
					<p className='text-xs text-muted-foreground mt-0.5'>
						Charge build-up, transit and fit score per forwarder.
					</p>
				</div>

				<Card className='rounded-2xl shadow-none p-4 gap-0'>
					<div className='flex gap-4'>
						<ComparisonLabelColumn
							quoteFields={quoteFields}
							onAddCost={actions.handleAddCost}
							isAddingCost={actions.isAddingCost}
							onRenameField={actions.handleRenameField}
							onDeleteField={actions.setDeleteFieldId}
							renamingFieldId={actions.renamingFieldId}
							isReadOnly={isLocked}
						/>

						<div className='flex-1 min-w-0 overflow-x-auto no-scrollbar'>
							<div className='flex gap-3'>
								{comparison.suppliers.map((supplier) => (
									<ForwarderComparisonCard
										key={supplier.id}
										supplier={supplier}
										quoteFields={quoteFields}
										isConfirmed={comparison.awardedSupplierId === supplier.id}
										isLowest={lowestSupplierId === supplier.id}
										isBestFit={bestFitSupplierId === supplier.id}
										fitScore={fitScores.get(supplier.id) ?? 0}
										onConfirm={() => actions.handleConfirmClick(supplier.id)}
										onSave={(data, onDone) =>
											actions.handleSaveSupplier(supplier.id, data, onDone)
										}
										isPending={actions.isPending}
										isReadOnly={isLocked}
									/>
								))}
							</div>
						</div>
					</div>
				</Card>
			</div>

			<ComparisonDialogs
				deleteFieldId={actions.deleteFieldId}
				deleteFieldName={actions.deleteFieldName}
				supplierCount={comparison.suppliers.length}
				isDeleting={actions.isDeleting}
				onDeleteConfirm={actions.handleDeleteField}
				onDeleteCancel={() => actions.setDeleteFieldId(null)}
				showUnaward={actions.showUnawardDialog}
				awardedSupplierName={actions.awardedSupplierName}
				isUnawarding={actions.isUnawarding}
				onUnawardConfirm={actions.handleUnaward}
				onUnawardCancel={actions.setShowUnawardDialog}
				reassignSupplierId={actions.reassignSupplierId}
				reassignSupplierName={actions.reassignSupplierName}
				isAwarding={actions.isAwarding}
				onReassignConfirm={actions.handleReassign}
				onReassignCancel={() => actions.setReassignSupplierId(null)}
			/>
		</div>
	);
}

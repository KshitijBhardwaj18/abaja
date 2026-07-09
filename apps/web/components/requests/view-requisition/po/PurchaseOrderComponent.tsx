'use client';

import type { RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { FileText } from 'lucide-react';
import { useState } from 'react';
import GlobalLoading from '@/app/loading';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { usePOPermissions } from '@/hooks/usePOPermissions';
import { usePosByRequisitionQuery } from '@/queries';
import { CreatePoModal } from './CreatePoModal';
import { FinalVendorCard } from './final-vendor-card';
import { PoDetailsComponent } from './PoDetailsComponent';

interface PurchaseOrderComponentProps {
	requisition: RequisitionType;
}

// PO creation only makes sense once Purchase Head has approved and sourcing
// has started — same gate as Quote Comparison. CLOSED stays included since a
// closed requisition can still have leftover line items with no PO raised
// against them yet.
const UNLOCKED_STATUSES = new Set([
	'SOURCING',
	'COMPARISON',
	'ORDERED',
	'CLOSED',
]);

export function PurchaseOrderComponent({
	requisition,
}: PurchaseOrderComponentProps) {
	const [selectedPoId, setSelectedPoId] = useState<string | null>(null);
	const [createPoOpen, setCreatePoOpen] = useState(false);
	const { canManagePO } = usePOPermissions(requisition);
	const isUnlocked = UNLOCKED_STATUSES.has(requisition.status);

	const { data: allPurchaseOrders = [], isPending: isPosPending } =
		usePosByRequisitionQuery(requisition.id);

	const purchaseOrders = allPurchaseOrders.filter(
		(po) => po.status !== 'CANCELLED'
	);

	const effectiveSelectedPoId = selectedPoId ?? purchaseOrders[0]?.id ?? null;
	const hasPos = purchaseOrders.length > 0;

	if (isPosPending) return <GlobalLoading />;

	if (!isUnlocked) {
		return (
			<LockedPlaceholder
				title='Purchase Order is locked'
				description='Waiting for Purchase Head approval before a PO can be created.'
			/>
		);
	}

	return (
		<div className='space-y-4 mt-2'>
			{/* Header with top-right Create PO — only when POs already exist */}
			{hasPos && (
				<div className='flex items-center justify-between'>
					<div>
						<h2 className='text-sm font-semibold'>Purchase orders</h2>
						<p className='text-muted-foreground text-xs mt-0.5'>
							Select a PO to view or manage it.
						</p>
					</div>
					{canManagePO && isUnlocked && (
						<Button
							size='sm'
							className='text-white'
							onClick={() => setCreatePoOpen(true)}
						>
							<FileText className='size-4 mr-1' />
							Create PO
						</Button>
					)}
				</div>
			)}

			{/* PO Cards */}
			{hasPos && (
				<div className='flex items-stretch gap-3 flex-wrap'>
					{purchaseOrders.map((po) => (
						<FinalVendorCard
							key={po.id}
							po={po}
							isSelected={effectiveSelectedPoId === po.id}
							onViewManage={() =>
								setSelectedPoId((prev) => (prev === po.id ? null : po.id))
							}
						/>
					))}
				</div>
			)}

			{/* Empty state */}
			{!hasPos && (
				<div className='flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-12 gap-3'>
					<div className='size-10 rounded-full bg-muted flex items-center justify-center'>
						<FileText className='size-5 text-muted-foreground' />
					</div>
					<div className='text-center'>
						<p className='text-sm font-semibold'>No purchase orders yet</p>
						<p className='text-xs text-muted-foreground mt-1'>
							Create a PO for local items or for an awarded supplier.
						</p>
					</div>
					{canManagePO && (
						<Button
							className='text-white'
							onClick={() => setCreatePoOpen(true)}
						>
							<FileText className='size-4 mr-1' />
							Create PO
						</Button>
					)}
				</div>
			)}

			{/* PO Details */}
			{effectiveSelectedPoId && (
				<PoDetailsComponent
					poId={effectiveSelectedPoId}
					requisition={requisition}
					onDeleted={() => setSelectedPoId(null)}
				/>
			)}

			{/* Create PO Modal — remounted fresh each time it opens so internal
				selection state (e.g. the local items multi-select) never carries
				over from a previous open */}
			{createPoOpen && (
				<CreatePoModal
					open={createPoOpen}
					onClose={() => setCreatePoOpen(false)}
					requestId={requisition.id}
					existingSupplierIds={
						new Set(
							purchaseOrders
								.map((po) => po.supplierId)
								.filter((id): id is string => id !== null)
						)
					}
					localLines={requisition.lines}
					onSuccess={(poId) => setSelectedPoId(poId)}
				/>
			)}
		</div>
	);
}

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
	selectedPoId: string | null;
	onSelectedPoIdChange: (poId: string | null) => void;
}

// PO creation only makes sense once Purchase Head has approved and sourcing
// has started - same gate as Quote Comparison. CLOSED stays included since a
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
	selectedPoId,
	onSelectedPoIdChange: setSelectedPoId,
}: PurchaseOrderComponentProps) {
	const [createPoOpen, setCreatePoOpen] = useState(false);
	const { canManagePO: canManagePORaw } = usePOPermissions(requisition);
	const isCancelled = requisition.status === 'CANCELLED';
	const isUnlocked = UNLOCKED_STATUSES.has(requisition.status);
	// Cancellation freezes this tab into read-only history - existing POs
	// stay visible and reviewable, but nothing can be created or edited.
	const canManagePO = canManagePORaw && !isCancelled;

	const { data: purchaseOrders = [], isPending: isPosPending } =
		usePosByRequisitionQuery(requisition.id);

	// A cancelled PO (e.g. its line got cancelled) stays visible as read-only
	// history, same principle as Sourcing/Quote Comparison - only actually
	// active POs count for "existing supplier" dedup on Create PO, though,
	// since a new PO for that supplier is legitimate once the old one is dead.
	const activePurchaseOrders = purchaseOrders.filter(
		(po) => po.status !== 'CANCELLED'
	);

	const effectiveSelectedPoId = selectedPoId;
	const selectedPo = purchaseOrders.find(
		(po) => po.id === effectiveSelectedPoId
	);
	const hasPos = purchaseOrders.length > 0;

	if (isPosPending) return <GlobalLoading />;

	if (!isUnlocked && !(isCancelled && hasPos)) {
		return isCancelled ? (
			<LockedPlaceholder
				title='This request has been cancelled'
				description='No purchase orders had been raised before this request was cancelled.'
			/>
		) : (
			<LockedPlaceholder
				title='Purchase Order is locked'
				description='Waiting for Purchase Head approval before a PO can be created.'
			/>
		);
	}

	return (
		<div className='space-y-4 mt-2'>
			{isCancelled && (
				<div className='rounded-2xl border border-dashed border-border bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground'>
					This request was cancelled — showing purchase order history as of
					cancellation. Nothing here can be edited.
				</div>
			)}
			{/* Header with top-right Create PO - only when POs already exist */}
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
								setSelectedPoId(effectiveSelectedPoId === po.id ? null : po.id)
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
					isReadOnly={isCancelled || selectedPo?.status === 'CANCELLED'}
				/>
			)}

			{/* Create PO Modal - remounted fresh each time it opens so internal
				selection state (e.g. the local items multi-select) never carries
				over from a previous open */}
			{createPoOpen && (
				<CreatePoModal
					open={createPoOpen}
					onClose={() => setCreatePoOpen(false)}
					requestId={requisition.id}
					existingSupplierIds={
						new Set(
							activePurchaseOrders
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

'use client';

import type { FreightPoType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { FileText } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import GlobalLoading from '@/app/loading';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import {
	useDeleteFreightPoMutation,
	useFreightPosQuery,
	useShipmentSummaryQuery,
} from '@/queries';
import { CreateFreightPoModal } from './CreateFreightPoModal';
import { FreightPoCard } from './FreightPoCard';
import { FreightPoDetails } from './FreightPoDetails';

interface ShipmentFreightPoTabProps {
	shipmentId: string;
}

export function ShipmentFreightPoTab({
	shipmentId,
}: ShipmentFreightPoTabProps) {
	// Kept in the URL (not local state) because the parent Tabs component
	// unmounts this whole tab's content when the user switches tabs - a
	// plain useState here would silently reset to null on every remount.
	const router = useRouter();
	const searchParams = useSearchParams();
	const selectedPoId = searchParams.get('poId');
	const setSelectedPoId = (poId: string | null) => {
		const params = new URLSearchParams(searchParams.toString());
		if (poId) {
			params.set('poId', poId);
		} else {
			params.delete('poId');
		}
		router.replace(`?${params.toString()}`, { scroll: false });
	};
	const [createOpen, setCreateOpen] = useState(false);
	const [poPendingRemoval, setPoPendingRemoval] =
		useState<FreightPoType | null>(null);

	const { data: summary } = useShipmentSummaryQuery(shipmentId);
	const { data, isLoading } = useFreightPosQuery(shipmentId);
	const deletePoMutation = useDeleteFreightPoMutation(shipmentId);

	const confirmRemovePo = () => {
		if (!poPendingRemoval) return;
		deletePoMutation.mutate(poPendingRemoval.id, {
			onSuccess: () => {
				if (selectedPoId === poPendingRemoval.id) setSelectedPoId(null);
				setPoPendingRemoval(null);
			},
		});
	};

	const hasAwardedSupplier = !!summary?.awardedSupplierId;

	if (!hasAwardedSupplier) {
		return (
			<div className='pt-4'>
				<LockedPlaceholder
					title='Freight PO is locked'
					description='Award a forwarder in Quote Comparison before creating a PO.'
				/>
			</div>
		);
	}

	if (isLoading) return <GlobalLoading />;

	// Cancelled POs stay visible as read-only history, same as the goods PO
	// list - only their cargo items become eligible for a fresh PO.
	const purchaseOrders = data?.pos ?? [];
	const cargoItems = data?.cargoItems ?? [];
	const effectiveSelectedPoId = selectedPoId;
	const hasPos = purchaseOrders.length > 0;
	const supplierName =
		summary?.awardedSupplier?.supplier?.name ?? 'Awarded forwarder';

	return (
		<div className='space-y-4 mt-2'>
			{hasPos && (
				<div className='flex items-center justify-between'>
					<div>
						<h2 className='text-sm font-semibold'>Freight purchase orders</h2>
						<p className='text-muted-foreground text-xs mt-0.5'>
							Select a PO to view or manage it.
						</p>
					</div>
					<Button
						size='sm'
						className='text-white'
						onClick={() => setCreateOpen(true)}
					>
						<FileText className='size-4 mr-1' />
						Create PO
					</Button>
				</div>
			)}

			{hasPos && (
				<div className='flex items-stretch gap-3 flex-wrap'>
					{purchaseOrders.map((po) => (
						<FreightPoCard
							key={po.id}
							po={po}
							isSelected={effectiveSelectedPoId === po.id}
							onSelect={() =>
								setSelectedPoId(effectiveSelectedPoId === po.id ? null : po.id)
							}
							onRemove={() => setPoPendingRemoval(po)}
						/>
					))}
				</div>
			)}

			{!hasPos && (
				<div className='flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-12 gap-3'>
					<div className='size-10 rounded-full bg-muted flex items-center justify-center'>
						<FileText className='size-5 text-muted-foreground' />
					</div>
					<div className='text-center'>
						<p className='text-sm font-semibold'>
							No freight purchase orders yet
						</p>
						<p className='text-xs text-muted-foreground mt-1'>
							Create a PO for the awarded forwarder.
						</p>
					</div>
					<Button className='text-white' onClick={() => setCreateOpen(true)}>
						<FileText className='size-4 mr-1' />
						Create PO
					</Button>
				</div>
			)}

			{effectiveSelectedPoId && (
				<FreightPoDetails
					poId={effectiveSelectedPoId}
					freightRequestId={shipmentId}
					onCancelled={() => setSelectedPoId(null)}
				/>
			)}

			{createOpen && (
				<CreateFreightPoModal
					open={createOpen}
					onClose={() => setCreateOpen(false)}
					freightRequestId={shipmentId}
					supplierName={supplierName}
					cargoItems={cargoItems}
					onSuccess={() => setSelectedPoId(null)}
				/>
			)}

			<ConfirmDialog
				open={!!poPendingRemoval}
				onOpenChange={(open) => !open && setPoPendingRemoval(null)}
				title='Remove purchase order?'
				description={`${poPendingRemoval?.poNumber ?? 'This PO'} will be permanently removed. This cannot be undone.`}
				confirmLabel='Remove'
				confirmVariant='destructive'
				isPending={deletePoMutation.isPending}
				onConfirm={confirmRemovePo}
			/>
		</div>
	);
}

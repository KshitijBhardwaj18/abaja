'use client';

import { Button } from '@repo/ui/components/button';
import { FileText } from 'lucide-react';
import { useState } from 'react';
import GlobalLoading from '@/app/loading';
import { LockedPlaceholder } from '@/components/shared/locked-placeholder';
import { useFreightPosQuery, useShipmentSummaryQuery } from '@/queries';
import { CreateFreightPoModal } from './CreateFreightPoModal';
import { FreightPoCard } from './FreightPoCard';
import { FreightPoDetails } from './FreightPoDetails';

interface ShipmentFreightPoTabProps {
	shipmentId: string;
}

export function ShipmentFreightPoTab({
	shipmentId,
}: ShipmentFreightPoTabProps) {
	const [selectedPoId, setSelectedPoId] = useState<string | null>(null);
	const [createOpen, setCreateOpen] = useState(false);

	const { data: summary } = useShipmentSummaryQuery(shipmentId);
	const { data, isLoading } = useFreightPosQuery(shipmentId);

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

	const purchaseOrders = (data?.pos ?? []).filter(
		(po) => po.status !== 'CANCELLED'
	);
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
								setSelectedPoId((prev) => (prev === po.id ? null : po.id))
							}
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
				<FreightPoDetails poId={effectiveSelectedPoId} />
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
		</div>
	);
}

'use client';

import type { ShipmentWithRelations } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { ClipboardList, Pencil } from 'lucide-react';
import { DetailField } from '@/components/shared/detail-field';
import { ShipmentStatusChip } from '../../ShipmentStatusChip';

interface ShipmentRequestViewToolbarProps {
	shipment: ShipmentWithRelations;
	cargoCount: number;
	onEdit: () => void;
}

export function ShipmentRequestViewToolbar({
	shipment,
	cargoCount,
	onEdit,
}: ShipmentRequestViewToolbarProps) {
	return (
		<div>
			<div className='flex items-center justify-between p-4'>
				<div className='flex items-center gap-3'>
					<ClipboardList className='size-5 text-muted-foreground' />
					<span className='text-sm font-semibold'>Cargo & requirements</span>
					<span className='text-sm text-muted-foreground font-mono'>
						{shipment.requestNumber}
					</span>
				</div>
				<div className='flex items-center gap-2'>
					<ShipmentStatusChip status={shipment.status} />
					<Button variant='outline' size='sm' onClick={onEdit}>
						<Pencil className='size-4 mr-1.5' />
						Edit
					</Button>
				</div>
			</div>

			<div className='border-t px-4 py-4'>
				<div className='grid grid-cols-2 gap-x-6 gap-y-4'>
					<DetailField
						uppercase
						label='Pickup address'
						value={shipment.pickupAddress}
					/>
					<DetailField
						uppercase
						label='Delivery address'
						value={
							shipment.deliveryOrganisation?.address ?? shipment.deliveryAddress
						}
					/>
				</div>
			</div>

			<div className='border-t px-4 py-3'>
				<span className='text-sm font-semibold'>Line items ({cargoCount})</span>
			</div>
		</div>
	);
}

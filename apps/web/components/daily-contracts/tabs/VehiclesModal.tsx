'use client';

import type { DailyContractItemType } from '@repo/types';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@repo/ui/components/table';
import { formatCurrency } from '@repo/utils';
import { Truck } from 'lucide-react';

interface VehiclesModalProps {
	item: DailyContractItemType | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function VehiclesModal({
	item,
	open,
	onOpenChange,
}: VehiclesModalProps) {
	if (!item) return null;

	const vehicles = item.vehicles ?? [];

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className='max-w-2xl'>
				<DialogHeader>
					<DialogTitle className='flex items-center gap-2'>
						<Truck className='size-5 text-muted-foreground' />
						Vehicles — {item.item?.name ?? '—'}
					</DialogTitle>
					<p className='text-sm text-muted-foreground'>
						{vehicles.length} vehicle(s) assigned to this item.
					</p>
				</DialogHeader>
				<div className='overflow-x-auto rounded-md border'>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Vehicle</TableHead>
								<TableHead>Number</TableHead>
								<TableHead>Trip</TableHead>
								<TableHead className='text-right'>Qty</TableHead>
								<TableHead>UOM</TableHead>
								<TableHead className='text-right'>Rate</TableHead>
								<TableHead className='text-right'>Amount</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{vehicles.map((v) => (
								<TableRow key={v.id}>
									<TableCell>{v.vehicleType}</TableCell>
									<TableCell>{v.vehicleNumber}</TableCell>
									<TableCell className='text-muted-foreground'>
										{v.tripNumber || '—'}
									</TableCell>
									<TableCell className='text-right tabular-nums'>
										{Number(v.quantity).toLocaleString()}
									</TableCell>
									<TableCell>{v.uom}</TableCell>
									<TableCell className='text-right tabular-nums'>
										{formatCurrency(Number(v.rate))}
									</TableCell>
									<TableCell className='text-right tabular-nums font-medium'>
										{formatCurrency(Number(v.amount))}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</DialogContent>
		</Dialog>
	);
}

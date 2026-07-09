'use client';

import { Badge } from '@repo/ui/components/badge';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { FileText } from 'lucide-react';
import { useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { useCreateFreightPoMutation } from '@/queries';
import type { FreightPoCargoItem } from '@/services/freight-po.service';

interface CreateFreightPoModalProps {
	open: boolean;
	onClose: () => void;
	freightRequestId: string;
	supplierName: string;
	cargoItems: FreightPoCargoItem[];
	onSuccess: () => void;
}

export function CreateFreightPoModal({
	open,
	onClose,
	freightRequestId,
	supplierName,
	cargoItems,
	onSuccess,
}: CreateFreightPoModalProps) {
	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const createPo = useCreateFreightPoMutation(freightRequestId);

	const availableItems = cargoItems.filter((item) => !item.assignedPoId);

	const toggleItem = (itemId: string, checked: boolean) => {
		setSelectedIds((prev) =>
			checked ? [...prev, itemId] : prev.filter((id) => id !== itemId)
		);
	};

	function handleClose() {
		setSelectedIds([]);
		onClose();
	}

	function handleCreate() {
		if (selectedIds.length === 0) return;
		createPo.mutate(selectedIds, {
			onSuccess: () => {
				onSuccess();
				handleClose();
			},
		});
	}

	return (
		<Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
			<DialogContent className='max-w-lg'>
				<DialogHeader>
					<DialogTitle>Create freight purchase order</DialogTitle>
					<DialogDescription>
						Select cargo items to include in the PO for the awarded forwarder.
					</DialogDescription>
				</DialogHeader>

				<div className='space-y-4'>
					<div className='space-y-1.5'>
						<Label>Awarded forwarder</Label>
						<Input value={supplierName} disabled />
					</div>

					<div className='space-y-1.5'>
						<Label>
							Cargo items ({selectedIds.length}/{availableItems.length}{' '}
							available)
						</Label>
						<div className='rounded-lg border divide-y max-h-64 overflow-y-auto'>
							{cargoItems.map((item) => {
								const isAssigned = !!item.assignedPoId;
								const checked = selectedIds.includes(item.id);

								return (
									<div
										key={item.id}
										onClick={() => {
											if (!isAssigned) toggleItem(item.id, !checked);
										}}
										className={`flex w-full items-center gap-3 px-3 py-2.5 text-left ${
											isAssigned
												? 'opacity-50 cursor-not-allowed'
												: 'cursor-pointer hover:bg-muted/50'
										}`}
									>
										<Checkbox
											checked={isAssigned || checked}
											disabled={isAssigned}
											onCheckedChange={(v) => toggleItem(item.id, v === true)}
											onClick={(e) => e.stopPropagation()}
											className='shrink-0'
										/>
										<div className='flex-1 min-w-0'>
											<p className='text-sm'>{item.description}</p>
											<span className='text-xs text-muted-foreground'>
												{String(item.quantity)} {item.uom ?? ''}
											</span>
										</div>
										{isAssigned && (
											<Badge variant='outline' className='shrink-0 text-xs'>
												In PO
											</Badge>
										)}
									</div>
								);
							})}
							{cargoItems.length === 0 && (
								<p className='text-sm text-muted-foreground px-3 py-4'>
									No cargo items found.
								</p>
							)}
						</div>
					</div>
				</div>

				<DialogFooter>
					<LoadingButton
						onClick={handleCreate}
						isLoading={createPo.isPending}
						disabled={selectedIds.length === 0}
						className='text-white'
					>
						{!createPo.isPending && <FileText className='size-4 mr-1' />}
						Create PO
					</LoadingButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

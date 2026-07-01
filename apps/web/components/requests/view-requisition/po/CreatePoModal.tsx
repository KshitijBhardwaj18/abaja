'use client';

import { Button } from '@repo/ui/components/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { FileText, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useCreatePoMutation, usePoSuppliersQuery } from '@/queries';

interface CreatePoModalProps {
	open: boolean;
	onClose: () => void;
	requestId: string;
	existingSupplierIds: Set<string>;
	onSuccess: (poId: string) => void;
}

export function CreatePoModal({
	open,
	onClose,
	requestId,
	existingSupplierIds,
	onSuccess,
}: CreatePoModalProps) {
	const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
	const createPo = useCreatePoMutation();

	const { data: allSuppliers = [] } = usePoSuppliersQuery(requestId, open);
	const suppliers = allSuppliers.filter(
		(s) => !existingSupplierIds.has(s.rfqSupplierId)
	);

	function handleClose() {
		setSelectedSupplierId('');
		onClose();
	}

	function handleCreate() {
		if (!selectedSupplierId) return;
		createPo.mutate(
			{ requestId, supplierId: selectedSupplierId },
			{
				onSuccess: (po) => {
					onSuccess(po.id);
					handleClose();
				},
			}
		);
	}

	return (
		<Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
			<DialogContent className='max-w-lg'>
				<DialogHeader>
					<DialogTitle>Create purchase order</DialogTitle>
					<DialogDescription>
						Select the supplier to create a PO for.
					</DialogDescription>
				</DialogHeader>

				<div className='space-y-4 py-2'>
					<div className='space-y-1.5'>
						<p className='text-sm font-medium'>Supplier</p>
						<Select
							value={selectedSupplierId}
							onValueChange={setSelectedSupplierId}
						>
							<SelectTrigger>
								<SelectValue placeholder='Select supplier' />
							</SelectTrigger>
							<SelectContent>
								{suppliers.map((s) => (
									<SelectItem key={s.rfqSupplierId} value={s.rfqSupplierId}>
										{s.supplier.name}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
				</div>

				<DialogFooter>
					<Button
						variant='outline'
						onClick={handleClose}
						disabled={createPo.isPending}
					>
						Cancel
					</Button>
					<Button
						onClick={handleCreate}
						disabled={!selectedSupplierId || createPo.isPending}
						className='text-white'
					>
						{createPo.isPending ? (
							<Loader2 className='size-4 animate-spin mr-1' />
						) : (
							<FileText className='size-4 mr-1' />
						)}
						Create PO
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

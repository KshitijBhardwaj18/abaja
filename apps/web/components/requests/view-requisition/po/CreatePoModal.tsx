'use client';

import type { RequisitionLineType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import { Label } from '@repo/ui/components/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { FileText, Loader2 } from 'lucide-react';
import { useState } from 'react';
import {
	useCreateLocalPoMutation,
	useCreatePoMutation,
	usePoSuppliersQuery,
} from '@/queries';

interface CreatePoModalProps {
	open: boolean;
	onClose: () => void;
	requestId: string;
	existingSupplierIds: Set<string>;
	localLines: RequisitionLineType[];
	onSuccess: (poId: string) => void;
}

const PURCHASE_TYPE_OPTIONS = [
	{
		value: 'LOCAL',
		label: 'Local - supplier chosen on the PO form',
		description:
			'Local - pick the items this PO covers. The supplier is chosen on the PO form.',
	},
	{
		value: 'IMPORT',
		label: 'Import - pick an awarded supplier',
		description: 'Import - pick the awarded supplier this PO is for.',
	},
];

export function CreatePoModal({
	open,
	onClose,
	requestId,
	existingSupplierIds,
	localLines,
	onSuccess,
}: CreatePoModalProps) {
	const eligibleLocalLines = localLines.filter(
		(l) => l.purchaseType === 'LOCAL' && !l.poline && l.status !== 'CANCELLED'
	);
	const eligibleImportLines = localLines.filter(
		(l) => l.purchaseType === 'IMPORT' && !l.poline && l.status !== 'CANCELLED'
	);

	const [purchaseType, setPurchaseType] = useState<'LOCAL' | 'IMPORT'>('LOCAL');
	// Import only: pick from suppliers already awarded via Sourcing/RFQ/Quote
	// Comparison (unchanged flow), or skip that and create the PO directly off
	// the items themselves - same item-picker pattern LOCAL already uses, just
	// scoped to IMPORT items instead.
	const [importMode, setImportMode] = useState<'AWARDED' | 'DIRECT'>('AWARDED');
	const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
	const [selectedLineIds, setSelectedLineIds] = useState<string[]>([]);

	const createPo = useCreatePoMutation();
	const createLocalPo = useCreateLocalPoMutation();
	const isPending = createPo.isPending || createLocalPo.isPending;

	const { data: allSuppliers = [] } = usePoSuppliersQuery(
		requestId,
		open && purchaseType === 'IMPORT' && importMode === 'AWARDED'
	);
	const suppliers = allSuppliers.filter(
		(s) => !existingSupplierIds.has(s.rfqSupplierId)
	);

	const toggleLine = (lineId: string, checked: boolean) => {
		setSelectedLineIds((prev) =>
			checked ? [...prev, lineId] : prev.filter((id) => id !== lineId)
		);
	};

	const isImportDirect = purchaseType === 'IMPORT' && importMode === 'DIRECT';
	const canCreate =
		purchaseType === 'LOCAL' || isImportDirect
			? selectedLineIds.length > 0
			: !!selectedSupplierId;

	function handleClose() {
		setPurchaseType('LOCAL');
		setImportMode('AWARDED');
		setSelectedSupplierId('');
		setSelectedLineIds([]);
		onClose();
	}

	function handleCreate() {
		if (!canCreate) return;

		if (purchaseType === 'LOCAL') {
			createLocalPo.mutate(
				{ requestId, lineIds: selectedLineIds },
				{
					onSuccess: (po) => {
						onSuccess(po.id);
						handleClose();
					},
				}
			);
		} else if (isImportDirect) {
			createLocalPo.mutate(
				{ requestId, lineIds: selectedLineIds, purchaseType: 'IMPORT' },
				{
					onSuccess: (po) => {
						onSuccess(po.id);
						handleClose();
					},
				}
			);
		} else {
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
	}

	const activeOption = PURCHASE_TYPE_OPTIONS.find(
		(o) => o.value === purchaseType
	);

	return (
		<Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
			<DialogContent className='max-w-lg'>
				<DialogHeader>
					<DialogTitle>Create purchase order</DialogTitle>
					<DialogDescription>{activeOption?.description}</DialogDescription>
				</DialogHeader>

				<div className='space-y-4'>
					<div className='space-y-1.5'>
						<Label>Purchase type</Label>
						<Select
							value={purchaseType}
							onValueChange={(v) => {
								setPurchaseType(v as 'LOCAL' | 'IMPORT');
								setImportMode('AWARDED');
								setSelectedSupplierId('');
								setSelectedLineIds([]);
							}}
						>
							<SelectTrigger className='w-full'>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								{PURCHASE_TYPE_OPTIONS.map((o) => (
									<SelectItem key={o.value} value={o.value}>
										{o.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>

					{purchaseType === 'LOCAL' ? (
						<div className='space-y-1.5'>
							<Label>
								Items ({selectedLineIds.length}/{eligibleLocalLines.length})
							</Label>
							<div className='rounded-lg border divide-y max-h-64 overflow-y-auto'>
								{eligibleLocalLines.map((line) => {
									const checked = selectedLineIds.includes(line.id);
									return (
										<div
											key={line.id}
											onClick={() => toggleLine(line.id, !checked)}
											className='flex w-full items-start gap-3 px-3 py-2.5 text-left cursor-pointer'
										>
											<Checkbox
												checked={checked}
												onCheckedChange={(v) => toggleLine(line.id, v === true)}
												onClick={(e) => e.stopPropagation()}
												className='mt-0.5'
											/>
											<div>
												<p className='text-sm'>{line.itemName}</p>
												<span className='text-xs text-muted-foreground'>
													{String(line.quantity)} {line.uom}
												</span>
											</div>
										</div>
									);
								})}
								{eligibleLocalLines.length === 0 && (
									<p className='text-sm text-muted-foreground px-3 py-4'>
										No local items are pending a purchase order.
									</p>
								)}
							</div>
						</div>
					) : (
						<div className='space-y-3'>
							<div className='inline-flex rounded-lg border p-0.5 gap-0.5'>
								<button
									type='button'
									onClick={() => {
										setImportMode('AWARDED');
										setSelectedLineIds([]);
									}}
									className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
										importMode === 'AWARDED'
											? 'bg-primary text-primary-foreground'
											: 'text-muted-foreground hover:bg-muted'
									}`}
								>
									Pick awarded supplier
								</button>
								<button
									type='button'
									onClick={() => {
										setImportMode('DIRECT');
										setSelectedSupplierId('');
									}}
									className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
										importMode === 'DIRECT'
											? 'bg-primary text-primary-foreground'
											: 'text-muted-foreground hover:bg-muted'
									}`}
								>
									Create directly
								</button>
							</div>

							{importMode === 'AWARDED' ? (
								<div className='space-y-1.5'>
									<Label>Supplier</Label>
									<Select
										value={selectedSupplierId}
										onValueChange={setSelectedSupplierId}
									>
										<SelectTrigger className='w-full'>
											<SelectValue placeholder='Select supplier' />
										</SelectTrigger>
										<SelectContent>
											{suppliers.map((s) => (
												<SelectItem
													key={s.rfqSupplierId}
													value={s.rfqSupplierId}
												>
													{s.supplier.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							) : (
								<div className='space-y-1.5'>
									<Label>
										Items ({selectedLineIds.length}/{eligibleImportLines.length}
										)
									</Label>
									<p className='text-xs text-muted-foreground'>
										No award needed - the supplier is chosen on the PO form.
									</p>
									<div className='rounded-lg border divide-y max-h-64 overflow-y-auto'>
										{eligibleImportLines.map((line) => {
											const checked = selectedLineIds.includes(line.id);
											return (
												<div
													key={line.id}
													onClick={() => toggleLine(line.id, !checked)}
													className='flex w-full items-start gap-3 px-3 py-2.5 text-left cursor-pointer'
												>
													<Checkbox
														checked={checked}
														onCheckedChange={(v) =>
															toggleLine(line.id, v === true)
														}
														onClick={(e) => e.stopPropagation()}
														className='mt-0.5'
													/>
													<div>
														<p className='text-sm'>{line.itemName}</p>
														<span className='text-xs text-muted-foreground'>
															{String(line.quantity)} {line.uom}
														</span>
													</div>
												</div>
											);
										})}
										{eligibleImportLines.length === 0 && (
											<p className='text-sm text-muted-foreground px-3 py-4'>
												No import items are pending a purchase order.
											</p>
										)}
									</div>
								</div>
							)}
						</div>
					)}
				</div>

				<DialogFooter>
					<Button variant='outline' onClick={handleClose} disabled={isPending}>
						Cancel
					</Button>
					<Button
						onClick={handleCreate}
						disabled={!canCreate || isPending}
						className='text-white'
					>
						{isPending ? (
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

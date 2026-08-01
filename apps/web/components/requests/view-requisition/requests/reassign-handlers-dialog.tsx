'use client';

import { DesignationNameEnum, PurchaseTypeEnum } from '@repo/enums';
import type { ReassignLineInput, RequisitionLineType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import { Label } from '@repo/ui/components/label';
import { Separator } from '@repo/ui/components/separator';
import { Lock, Route } from 'lucide-react';
import { useMemo, useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllUsersQuery } from '@/queries';

interface ReassignHandlersDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	requisitionNumber: string;
	defaultHandlerName?: string;
	lines: RequisitionLineType[];
	onConfirm: (data: { lineAssignments: ReassignLineInput[] }) => void;
}

const PURCHASE_TYPE_OPTIONS = [
	{ value: PurchaseTypeEnum.LOCAL, label: 'Local purchase' },
	{ value: PurchaseTypeEnum.IMPORT, label: 'Import' },
];

interface LineRowState {
	handlerId: string;
	purchaseType: string;
}

function isLineLocked(line: RequisitionLineType): boolean {
	if (line.purchaseType === PurchaseTypeEnum.IMPORT) {
		return (line.rfqLineItem?._count.rfqSupplierItems ?? 0) > 0;
	}
	if (line.purchaseType === PurchaseTypeEnum.LOCAL) {
		return !!line.poline;
	}
	return false;
}

export function ReassignHandlersDialog({
	open,
	onOpenChange,
	isPending,
	requisitionNumber,
	defaultHandlerName,
	lines,
	onConfirm,
}: ReassignHandlersDialogProps) {
	const activeLines = useMemo(
		() => lines.filter((l) => l.status !== 'CANCELLED'),
		[lines]
	);

	const [lineRows, setLineRows] = useState<Record<string, LineRowState>>(() =>
		Object.fromEntries(
			activeLines.map((line) => [
				line.id,
				{
					handlerId: line.handler?.id ?? '',
					purchaseType: line.purchaseType ?? '',
				},
			])
		)
	);

	const { data: users = [], isLoading: isUsersLoading } = useAllUsersQuery({
		designation: DesignationNameEnum.PROCUREMENT_HANDLER,
	});

	const handlerOptions = useMemo(
		() => users.map((u) => ({ label: u.name, value: u.id })),
		[users]
	);

	const lineHandlerOptions = useMemo(
		() => [{ value: '', label: 'Default handler' }, ...handlerOptions],
		[handlerOptions]
	);

	const getLineRow = (lineId: string): LineRowState =>
		lineRows[lineId] ?? { handlerId: '', purchaseType: '' };

	const setLineHandler = (lineId: string, hId: string) => {
		setLineRows((prev) => ({
			...prev,
			[lineId]: { ...getLineRow(lineId), handlerId: hId },
		}));
	};

	const setLinePurchaseType = (lineId: string, type: string) => {
		setLineRows((prev) => ({
			...prev,
			[lineId]: { ...getLineRow(lineId), purchaseType: type },
		}));
	};

	const canConfirm = activeLines.length > 0 && !isPending;

	const handleConfirm = () => {
		if (!canConfirm) return;

		const lineAssignments: ReassignLineInput[] = activeLines.map((line) => {
			const row = getLineRow(line.id);
			const locked = isLineLocked(line);
			return {
				lineId: line.id,
				// Always send an explicit value (never `undefined`) so a row's
				// handler state on save exactly matches what's shown in the
				// dialog - `null` means "clear back to default", not "untouched".
				handlerId: row.handlerId || null,
				purchaseType: locked ? undefined : row.purchaseType || undefined,
			};
		});

		onConfirm({ lineAssignments });
	};

	const handleOpenChange = (val: boolean) => {
		if (!val && !isPending) {
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className='max-w-lg max-h-[85vh] flex flex-col'>
				<DialogHeader>
					<DialogTitle>Reassign handlers</DialogTitle>
				</DialogHeader>

				<Separator />

				<div className='flex-1 overflow-y-auto space-y-5 pr-1'>
					<div>
						<p className='text-sm font-semibold'>{requisitionNumber}</p>
						<p className='text-sm text-muted-foreground mt-0.5'>
							Change the handler or purchase type per item. Items where sourcing
							has started (Import) or a PO already exists (Local) are locked and
							can only have their handler changed.
						</p>
					</div>

					<div>
						<Label>Default handler</Label>
						<div className='mt-1.5 flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm'>
							<Lock className='size-3.5 text-muted-foreground shrink-0' />
							<span>{defaultHandlerName ?? 'Not set'}</span>
							<span className='text-xs text-muted-foreground ml-auto'>
								Fixed at approval - cannot be changed
							</span>
						</div>
					</div>

					{activeLines.length > 0 && (
						<div>
							<Label className='font-semibold'>Item assignments</Label>
							<div className='mt-2 space-y-2'>
								{activeLines.map((line) => {
									const row = getLineRow(line.id);
									const locked = isLineLocked(line);
									return (
										<div
											key={line.id}
											className='rounded-lg border bg-muted/50 px-3 py-2 space-y-2'
										>
											<div className='flex items-center justify-between gap-2'>
												<div className='min-w-0'>
													<p className='text-sm truncate'>{line.itemName}</p>
													{line.quantity && (
														<span className='text-xs text-muted-foreground'>
															{String(line.quantity)} {line.uom}
														</span>
													)}
												</div>
											</div>
											<div className='flex items-center gap-2'>
												<SearchableSelect
													options={lineHandlerOptions}
													value={row.handlerId}
													onChange={(val) => setLineHandler(line.id, val)}
													placeholder='Default handler'
													searchPlaceholder='Search...'
													isLoading={isUsersLoading}
													className='flex-1'
												/>
												<SearchableSelect
													options={PURCHASE_TYPE_OPTIONS}
													value={row.purchaseType}
													onChange={(val) => setLinePurchaseType(line.id, val)}
													placeholder='Purchase type'
													searchPlaceholder='Search...'
													className='flex-1'
													disabled={locked}
												/>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					)}
				</div>

				<Separator />

				<DialogFooter>
					<Button
						variant='outline'
						onClick={() => handleOpenChange(false)}
						disabled={isPending}
					>
						Cancel
					</Button>
					<LoadingButton
						className='text-white'
						isLoading={isPending}
						disabled={!canConfirm}
						onClick={handleConfirm}
					>
						{!isPending && <Route className='size-4 mr-1.5' />}
						Save reassignment
					</LoadingButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

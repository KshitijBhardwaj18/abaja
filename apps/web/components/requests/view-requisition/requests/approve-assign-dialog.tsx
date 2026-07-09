'use client';

import { DesignationNameEnum, PurchaseTypeEnum } from '@repo/enums';
import type { LineAssignmentInput, RequisitionLineType } from '@repo/types';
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
import { Textarea } from '@repo/ui/components/textarea';
import { Route } from 'lucide-react';
import { useMemo, useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllUsersQuery } from '@/queries';

interface ApproveAssignDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	isPending: boolean;
	requisitionNumber: string;
	lines: RequisitionLineType[];
	onConfirm: (data: {
		handlerId: string;
		notes: string;
		lineAssignments: LineAssignmentInput[];
	}) => void;
}

const PURCHASE_TYPE_OPTIONS = [
	{ value: PurchaseTypeEnum.LOCAL, label: 'Local purchase' },
	{ value: PurchaseTypeEnum.IMPORT, label: 'Import' },
];

interface LineRowState {
	handlerId: string;
	purchaseType: string;
}

export function ApproveAssignDialog({
	open,
	onOpenChange,
	isPending,
	requisitionNumber,
	lines,
	onConfirm,
}: ApproveAssignDialogProps) {
	const [handlerId, setHandlerId] = useState('');
	const [notes, setNotes] = useState('');
	const [lineRows, setLineRows] = useState<Record<string, LineRowState>>({});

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

	const activeLines = lines.filter((l) => l.status !== 'CANCELLED');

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

	const allTypesSelected =
		activeLines.length > 0 &&
		activeLines.every((line) => getLineRow(line.id).purchaseType);

	const canConfirm = !!handlerId && allTypesSelected && !isPending;

	const handleConfirm = () => {
		if (!canConfirm) return;

		const lineAssignments: LineAssignmentInput[] = activeLines.map((line) => {
			const row = getLineRow(line.id);
			return {
				lineId: line.id,
				handlerId: row.handlerId || undefined,
				purchaseType: row.purchaseType,
			};
		});

		onConfirm({ handlerId, notes, lineAssignments });
	};

	const handleOpenChange = (val: boolean) => {
		if (!val && !isPending) {
			setHandlerId('');
			setNotes('');
			setLineRows({});
			onOpenChange(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className='max-w-lg max-h-[85vh] flex flex-col'>
				<DialogHeader>
					<DialogTitle>Assign & route to procurement</DialogTitle>
				</DialogHeader>

				<Separator />

				<div className='flex-1 overflow-y-auto space-y-5 pr-1'>
					<div>
						<p className='text-sm font-semibold'>{requisitionNumber}</p>
						<p className='text-sm text-muted-foreground mt-0.5'>
							Set a default handler and purchase type for the whole requisition,
							then override per item — items can go to different handlers and be
							tagged Local or Import individually.
						</p>
					</div>

					<div>
						<Label>
							Default handler <span className='text-destructive'>*</span>
						</Label>
						<div className='mt-1.5'>
							<SearchableSelect
								options={handlerOptions}
								value={handlerId}
								onChange={setHandlerId}
								placeholder='Select handler'
								searchPlaceholder='Search handlers...'
								isLoading={isUsersLoading}
							/>
						</div>
					</div>

					{activeLines.length > 0 && (
						<div>
							<Label className='font-semibold'>Item assignments</Label>
							<p className='text-sm text-muted-foreground mt-0.5'>
								Every item needs a purchase type. Handler falls back to the
								default above unless overridden.
							</p>
							<div className='mt-2 space-y-2'>
								{activeLines.map((line) => {
									const row = getLineRow(line.id);
									return (
										<div
											key={line.id}
											className='rounded-lg border bg-muted/50 px-3 py-2 space-y-2'
										>
											<div>
												<p className='text-sm truncate'>{line.itemName}</p>
												{line.quantity && (
													<span className='text-xs text-muted-foreground'>
														{String(line.quantity)} {line.uom}
													</span>
												)}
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
													placeholder='Purchase type *'
													searchPlaceholder='Search...'
													className='flex-1'
												/>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					)}

					<div>
						<Label>Notes (optional)</Label>
						<Textarea
							value={notes}
							onChange={(e) => setNotes(e.target.value)}
							placeholder='Add a note for the handler...'
							className='mt-1.5 min-h-[70px]'
						/>
					</div>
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
						Assign & route
					</LoadingButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

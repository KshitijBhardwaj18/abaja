'use client';

import { DesignationNameEnum, PurchaseTypeEnum } from '@repo/enums';
import type { RequisitionLineType } from '@repo/types';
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
		purchaseType: string;
		notes: string;
		lineHandlers: { lineId: string; handlerId: string }[];
	}) => void;
}

const PURCHASE_TYPE_OPTIONS = [
	{ value: PurchaseTypeEnum.LOCAL, label: 'Local purchase' },
	{ value: PurchaseTypeEnum.IMPORT, label: 'Import' },
];

export function ApproveAssignDialog({
	open,
	onOpenChange,
	isPending,
	requisitionNumber,
	lines,
	onConfirm,
}: ApproveAssignDialogProps) {
	const [handlerId, setHandlerId] = useState('');
	const [purchaseType, setPurchaseType] = useState('');
	const [notes, setNotes] = useState('');
	const [lineHandlerOverrides, setLineHandlerOverrides] = useState<
		Record<string, string>
	>({});

	const { data: users = [], isLoading: isUsersLoading } = useAllUsersQuery({
		designation: DesignationNameEnum.PROCUREMENT_HANDLER,
	});

	const handlerOptions = useMemo(
		() => users.map((u) => ({ label: u.name, value: u.id })),
		[users]
	);

	const leadHandlerOption = useMemo(() => {
		if (!handlerId) return [];
		return [
			{ value: '', label: 'Lead handler' },
			...handlerOptions.filter((o) => o.value !== handlerId),
		];
	}, [handlerId, handlerOptions]);

	const activeLines = lines.filter((l) => l.status !== 'CANCELLED');

	const handleConfirm = () => {
		if (!handlerId || !purchaseType) return;

		const lineHandlers =
			purchaseType === PurchaseTypeEnum.LOCAL
				? Object.entries(lineHandlerOverrides)
						.filter(([, hId]) => hId !== '')
						.map(([lineId, hId]) => ({ lineId, handlerId: hId }))
				: [];

		onConfirm({ handlerId, purchaseType, notes, lineHandlers });
	};

	const handleOpenChange = (val: boolean) => {
		if (!val && !isPending) {
			setHandlerId('');
			setPurchaseType('');
			setNotes('');
			setLineHandlerOverrides({});
			onOpenChange(false);
		}
	};

	const setLineHandler = (lineId: string, hId: string) => {
		setLineHandlerOverrides((prev) => ({ ...prev, [lineId]: hId }));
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
							Name the procurement handler who will source this requisition and
							set whether it&apos;s a local or import purchase. They start
							sourcing as soon as it&apos;s routed.
						</p>
					</div>

					<div>
						<Label>
							Procurement handler <span className='text-destructive'>*</span>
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

					{activeLines.length > 0 &&
						handlerId &&
						purchaseType === PurchaseTypeEnum.LOCAL && (
							<div>
								<Label className='font-semibold'>Handler per item</Label>
								<p className='text-sm text-muted-foreground mt-0.5'>
									Each item follows the lead unless routed to someone else.
								</p>
								<div className='mt-2 space-y-2'>
									{activeLines.map((line) => (
										<div
											key={line.id}
											className='flex items-center gap-2 rounded-lg border bg-muted/50 px-3 py-2'
										>
											<div className='flex-1 min-w-0'>
												<p className='text-sm truncate'>{line.itemName}</p>
												{line.quantity && (
													<span className='text-xs text-muted-foreground'>
														{String(line.quantity)} {line.uom}
													</span>
												)}
											</div>
											<div className='w-40 shrink-0'>
												<SearchableSelect
													options={leadHandlerOption}
													value={lineHandlerOverrides[line.id] ?? ''}
													onChange={(val) => setLineHandler(line.id, val)}
													placeholder='Lead handler'
													searchPlaceholder='Search...'
													isLoading={isUsersLoading}
													className='w-full'
												/>
											</div>
										</div>
									))}
								</div>
							</div>
						)}

					<div>
						<Label>
							Purchase type <span className='text-destructive'>*</span>
						</Label>
						<div className='mt-1.5'>
							<SearchableSelect
								options={PURCHASE_TYPE_OPTIONS}
								value={purchaseType}
								onChange={setPurchaseType}
								placeholder='Select purchase type'
								searchPlaceholder='Search...'
							/>
						</div>
						<p className='text-xs text-muted-foreground mt-1'>
							You decide local vs import — it&apos;s fixed here and shapes how
							the handler sources.
						</p>
					</div>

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
						disabled={!handlerId || !purchaseType || isPending}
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

'use client';

import { POStatusEnum } from '@repo/enums';
import type { PurchaseOrderType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { Save, SendHorizonal } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import { PoActionButtons } from './po-action-buttons';

interface PoFlowTrackerProps {
	poId: string;
	po?: PurchaseOrderType;
	vendorName: string;
	status: POStatusEnum;
	returnReason?: string;
	isHandler: boolean;
	isPurchaseHead: boolean;
	onDeleted?: () => void;
	showSave?: boolean;
	isSaving?: boolean;
	isDirty?: boolean;
}

export function PoFlowTracker({
	poId,
	po,
	vendorName,
	status,
	returnReason,
	isHandler,
	isPurchaseHead,
	onDeleted,
	showSave,
	isSaving,
	isDirty,
}: PoFlowTrackerProps) {
	const isReturned = status === POStatusEnum.RETURNED_BY_PH;
	const isCancelled = status === POStatusEnum.CANCELLED;
	const showBanner = (isReturned || isCancelled) && returnReason;

	return (
		<Card className='rounded-2xl p-0 mb-2 gap-0 shadow-none sticky top-[48px] z-40'>
			<div className='flex items-center justify-between px-4 py-3'>
				<div className='flex items-center gap-2'>
					<SendHorizonal className='size-4 text-muted-foreground' />
					<div>
						<p className='text-sm font-semibold'>
							Purchase order · {vendorName}
						</p>
						{po?.poNumber && (
							<p className='text-xs text-muted-foreground'>{po.poNumber}</p>
						)}
					</div>
				</div>

				<div className='flex items-center gap-2 shrink-0'>
					{showSave && (
						<LoadingButton
							type='submit'
							form='po-form'
							variant='outline'
							isLoading={isSaving}
							disabled={!isDirty || isSaving}
						>
							{!isSaving && <Save className='size-3.5' />}
							Save changes
						</LoadingButton>
					)}
					{po && (
						<PoActionButtons
							poId={poId}
							po={po}
							status={status}
							isHandler={isHandler}
							isPurchaseHead={isPurchaseHead}
							onDeleted={onDeleted}
						/>
					)}
				</div>
			</div>

			{showBanner && (
				<div className='mx-4 mb-3 rounded-md bg-red-50 px-3 py-2 dark:bg-red-950/30'>
					<p className='text-xs text-red-600 dark:text-red-400'>
						{isCancelled ? 'Cancelled' : 'Sent back by Purchase Head'}:{' '}
						{returnReason}
					</p>
				</div>
			)}
		</Card>
	);
}

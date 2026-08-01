'use client';

import { FREIGHT_PO_STATUS_CONFIG } from '@repo/constants';
import { FreightPurchaseOrderStatusEnum } from '@repo/enums';
import type { FreightPoDetailType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { FileText, Save } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import { FreightPoActionButtons } from './FreightPoActionButtons';

interface FreightPoFlowTrackerProps {
	po: FreightPoDetailType;
	freightRequestId: string;
	isHandler: boolean;
	isPurchaseHead: boolean;
	onCancelled?: () => void;
	showSave: boolean;
	isSaving: boolean;
	isDirty: boolean;
}

export function FreightPoFlowTracker({
	po,
	freightRequestId,
	isHandler,
	isPurchaseHead,
	onCancelled,
	showSave,
	isSaving,
	isDirty,
}: FreightPoFlowTrackerProps) {
	const status = po.status as FreightPurchaseOrderStatusEnum;
	const isReturned = status === FreightPurchaseOrderStatusEnum.RETURNED_BY_PH;
	const isCancelled = status === FreightPurchaseOrderStatusEnum.CANCELLED;
	const showBanner = (isReturned || isCancelled) && po.returnReason;

	const statusConfig = FREIGHT_PO_STATUS_CONFIG[status] ?? {
		label: status,
		color: 'bg-gray-400',
	};

	return (
		<Card className='rounded-2xl p-0 gap-0 shadow-none sticky top-[48px] z-40'>
			<div className='flex items-center justify-between px-4 py-3'>
				<div className='flex items-center gap-2'>
					<FileText className='size-4 text-muted-foreground' />
					<div className='flex items-center gap-2'>
						<p className='text-sm font-semibold'>Purchase order</p>
						<span className='text-sm text-muted-foreground font-mono'>
							{po.poNumber}
						</span>
						<div className='flex items-center gap-1.5'>
							<span
								className={`inline-block size-2 rounded-full ${statusConfig.color}`}
							/>
							<span className='text-xs text-muted-foreground'>
								{statusConfig.label}
							</span>
						</div>
					</div>
				</div>

				<div className='flex items-center gap-2 shrink-0'>
					{showSave && (
						<LoadingButton
							type='submit'
							form='freight-po-form'
							variant='outline'
							isLoading={isSaving}
							disabled={!isDirty || isSaving}
						>
							{!isSaving && <Save className='size-3.5' />}
							Save changes
						</LoadingButton>
					)}
					<FreightPoActionButtons
						poId={po.id}
						status={status}
						freightRequestId={freightRequestId}
						isHandler={isHandler}
						isPurchaseHead={isPurchaseHead}
						onCancelled={onCancelled}
					/>
				</div>
			</div>

			{showBanner && (
				<div className='mx-4 mb-3 rounded-md bg-red-50 px-3 py-2 dark:bg-red-950/30'>
					<p className='text-xs text-red-600 dark:text-red-400'>
						{isCancelled ? 'Cancelled' : 'Sent back by Purchase Head'}:{' '}
						{po.returnReason}
					</p>
				</div>
			)}
		</Card>
	);
}

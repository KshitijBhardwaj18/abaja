'use client';

import {
	FreightPoActionEnum,
	FreightPurchaseOrderStatusEnum,
} from '@repo/enums';
import { Button } from '@repo/ui/components/button';
import { Ban, Check, Send, Undo2 } from 'lucide-react';
import { useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useCancelFreightPoMutation,
	useFreightPoTransitionMutation,
} from '@/queries';

interface FreightPoActionButtonsProps {
	poId: string;
	status: FreightPurchaseOrderStatusEnum;
	freightRequestId: string;
	isHandler: boolean;
	isPurchaseHead: boolean;
	onCancelled?: () => void;
}

export function FreightPoActionButtons({
	poId,
	status,
	freightRequestId,
	isHandler,
	isPurchaseHead,
	onCancelled,
}: FreightPoActionButtonsProps) {
	const transition = useFreightPoTransitionMutation(freightRequestId);
	const cancelMutation = useCancelFreightPoMutation(freightRequestId);

	const [cancelOpen, setCancelOpen] = useState(false);
	const [returnOpen, setReturnOpen] = useState(false);

	const isReturned = status === FreightPurchaseOrderStatusEnum.RETURNED_BY_PH;
	const isTransitioning = transition.isPending;
	const isCancelling = cancelMutation.isPending;
	const isPending = isTransitioning || isCancelling;
	const activeAction = transition.variables?.action;

	const canCancel =
		(isHandler || isPurchaseHead) &&
		status !== FreightPurchaseOrderStatusEnum.CANCELLED &&
		status !== FreightPurchaseOrderStatusEnum.ACKNOWLEDGED;

	const handleTransition = (action: FreightPoActionEnum) => {
		transition.mutate({ poId, action });
	};

	const handleReturn = (reason?: string) => {
		if (!reason?.trim()) return;
		transition.mutate(
			{ poId, action: FreightPoActionEnum.RETURN, reason },
			{ onSuccess: () => setReturnOpen(false) }
		);
	};

	const handleCancel = () => {
		cancelMutation.mutate(poId, {
			onSuccess: () => {
				setCancelOpen(false);
				onCancelled?.();
			},
		});
	};

	const hasActions =
		(status === FreightPurchaseOrderStatusEnum.DRAFT && isHandler) ||
		(isReturned && isHandler) ||
		(status === FreightPurchaseOrderStatusEnum.PENDING_PH && isPurchaseHead) ||
		(status === FreightPurchaseOrderStatusEnum.APPROVED && isHandler) ||
		(status === FreightPurchaseOrderStatusEnum.SENT && isHandler) ||
		canCancel;

	if (!hasActions) return null;

	return (
		<>
			<div className='flex items-center gap-2'>
				{/* DRAFT → Submit for approval */}
				{status === FreightPurchaseOrderStatusEnum.DRAFT && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={
							isTransitioning && activeAction === FreightPoActionEnum.SUBMIT
						}
						disabled={isPending}
						onClick={() => handleTransition(FreightPoActionEnum.SUBMIT)}
					>
						{!(
							isTransitioning && activeAction === FreightPoActionEnum.SUBMIT
						) && <Send className='size-4' />}
						Submit for approval
					</LoadingButton>
				)}

				{/* RETURNED → Resubmit */}
				{isReturned && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={
							isTransitioning && activeAction === FreightPoActionEnum.RESUBMIT
						}
						disabled={isPending}
						onClick={() => handleTransition(FreightPoActionEnum.RESUBMIT)}
					>
						{!(
							isTransitioning && activeAction === FreightPoActionEnum.RESUBMIT
						) && <Send className='size-4' />}
						Resubmit
					</LoadingButton>
				)}

				{/* PENDING_PH → Approve or Return */}
				{status === FreightPurchaseOrderStatusEnum.PENDING_PH &&
					isPurchaseHead && (
						<>
							<LoadingButton
								size='sm'
								className='text-white'
								isLoading={
									isTransitioning &&
									activeAction === FreightPoActionEnum.APPROVE
								}
								disabled={isPending}
								onClick={() => handleTransition(FreightPoActionEnum.APPROVE)}
							>
								{!(
									isTransitioning &&
									activeAction === FreightPoActionEnum.APPROVE
								) && <Check className='size-4' />}
								Issue & sign
							</LoadingButton>
							<Button
								variant='outline'
								size='sm'
								disabled={isPending}
								onClick={() => setReturnOpen(true)}
							>
								<Undo2 className='size-4' />
								Send back
							</Button>
						</>
					)}

				{/* APPROVED → Send to supplier */}
				{status === FreightPurchaseOrderStatusEnum.APPROVED && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={
							isTransitioning && activeAction === FreightPoActionEnum.SEND
						}
						disabled={isPending}
						onClick={() => handleTransition(FreightPoActionEnum.SEND)}
					>
						{!(
							isTransitioning && activeAction === FreightPoActionEnum.SEND
						) && <Send className='size-4' />}
						Send to supplier
					</LoadingButton>
				)}

				{/* SENT → Acknowledge */}
				{status === FreightPurchaseOrderStatusEnum.SENT && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={
							isTransitioning &&
							activeAction === FreightPoActionEnum.ACKNOWLEDGE
						}
						disabled={isPending}
						onClick={() => handleTransition(FreightPoActionEnum.ACKNOWLEDGE)}
					>
						{!(
							isTransitioning &&
							activeAction === FreightPoActionEnum.ACKNOWLEDGE
						) && <Check className='size-4' />}
						Mark acknowledged
					</LoadingButton>
				)}

				{/* Cancel PO */}
				{canCancel && (
					<Button
						variant='ghost'
						size='sm'
						className='text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30'
						disabled={isPending}
						onClick={() => setCancelOpen(true)}
					>
						<Ban className='size-4' />
						Cancel PO
					</Button>
				)}
			</div>

			<ConfirmDialog
				open={returnOpen}
				onOpenChange={setReturnOpen}
				title='Send back to handler'
				description='Please provide a reason for returning this purchase order.'
				confirmLabel='Send back'
				isPending={
					isTransitioning && activeAction === FreightPoActionEnum.RETURN
				}
				onConfirm={handleReturn}
				showReasonInput
				reasonPlaceholder='Enter reason for returning...'
			/>

			<ConfirmDialog
				open={cancelOpen}
				onOpenChange={setCancelOpen}
				title='Cancel purchase order'
				description='Are you sure you want to cancel this purchase order? This action cannot be undone.'
				confirmLabel='Cancel PO'
				confirmVariant='destructive'
				isPending={isCancelling}
				onConfirm={handleCancel}
			/>
		</>
	);
}

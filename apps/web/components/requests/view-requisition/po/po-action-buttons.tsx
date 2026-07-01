'use client';

import { POStatusEnum } from '@repo/enums';
import type { PurchaseOrderType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Ban, Check, Send, Timer, Undo2 } from 'lucide-react';
import { useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useDeletePoMutation, usePoTransitionMutation } from '@/queries';
import { AmendGrnModal } from './AmendGrnModal';

interface PoActionButtonsProps {
	poId: string;
	po: PurchaseOrderType;
	status: POStatusEnum;
	isHandler: boolean;
	isPurchaseHead: boolean;
	onDeleted?: () => void;
}

export function PoActionButtons({
	poId,
	po,
	status,
	isHandler,
	isPurchaseHead,
	onDeleted,
}: PoActionButtonsProps) {
	const transition = usePoTransitionMutation();
	const deletePo = useDeletePoMutation();
	const [cancelOpen, setCancelOpen] = useState(false);
	const [returnOpen, setReturnOpen] = useState(false);
	const [grnOpen, setGrnOpen] = useState(false);

	const isReturned = status === POStatusEnum.RETURNED_BY_PH;
	const isTransitioning = transition.isPending;
	const isDeleting = deletePo.isPending;
	const isPending = isTransitioning || isDeleting;
	const activeAction = transition.variables?.action;
	const canCancel =
		(isHandler || isPurchaseHead) &&
		status !== POStatusEnum.CANCELLED &&
		status !== POStatusEnum.ACKNOWLEDGED;

	const handleTransition = (
		action: 'submit' | 'resubmit' | 'approve' | 'send'
	) => {
		transition.mutate({ poId, action });
	};

	const handleDelete = () => {
		deletePo.mutate(poId, {
			onSuccess: () => {
				setCancelOpen(false);
				onDeleted?.();
			},
		});
	};

	const handleReturn = (reason?: string) => {
		if (!reason?.trim()) return;
		transition.mutate(
			{ poId, action: 'return', reason },
			{ onSuccess: () => setReturnOpen(false) }
		);
	};

	const hasActions =
		(status === POStatusEnum.DRAFT && isHandler) ||
		(isReturned && isHandler) ||
		(status === POStatusEnum.PENDING_PH && isPurchaseHead) ||
		(status === POStatusEnum.APPROVED && isHandler) ||
		canCancel;

	if (!hasActions) return null;

	return (
		<>
			<div className='flex items-center gap-2'>
				{status === POStatusEnum.DRAFT && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={isTransitioning && activeAction === 'submit'}
						disabled={isPending}
						onClick={() => handleTransition('submit')}
					>
						{!(isTransitioning && activeAction === 'submit') && (
							<Send className='size-4' />
						)}
						Submit for sign-off
					</LoadingButton>
				)}

				{isReturned && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={isTransitioning && activeAction === 'resubmit'}
						disabled={isPending}
						onClick={() => handleTransition('resubmit')}
					>
						{!(isTransitioning && activeAction === 'resubmit') && (
							<Send className='size-4' />
						)}
						Resubmit to PH
					</LoadingButton>
				)}

				{status === POStatusEnum.PENDING_PH && isPurchaseHead && (
					<>
						<LoadingButton
							size='sm'
							className='text-white'
							isLoading={isTransitioning && activeAction === 'approve'}
							disabled={isPending}
							onClick={() => handleTransition('approve')}
						>
							{!(isTransitioning && activeAction === 'approve') && (
								<Check className='size-4' />
							)}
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

				{status === POStatusEnum.APPROVED && isHandler && (
					<LoadingButton
						size='sm'
						className='text-white'
						isLoading={isTransitioning && activeAction === 'send'}
						disabled={isPending}
						onClick={() => handleTransition('send')}
					>
						{!(isTransitioning && activeAction === 'send') && (
							<Send className='size-4' />
						)}
						Send to supplier
					</LoadingButton>
				)}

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

				{(status === POStatusEnum.APPROVED || status === POStatusEnum.SENT) &&
					isHandler && (
						<Button
							variant='outline'
							size='sm'
							disabled={isPending}
							onClick={() => setGrnOpen(true)}
						>
							<Timer className='size-4' />
							Amend (GRN)
						</Button>
					)}
			</div>

			<ConfirmDialog
				open={returnOpen}
				onOpenChange={setReturnOpen}
				title='Send back to handler'
				description='Please provide a reason for returning this purchase order.'
				confirmLabel='Send back'
				isPending={isTransitioning && activeAction === 'return'}
				onConfirm={handleReturn}
				showReasonInput
				reasonPlaceholder='Enter reason for returning...'
			/>

			<AmendGrnModal open={grnOpen} onClose={() => setGrnOpen(false)} po={po} />

			<ConfirmDialog
				open={cancelOpen}
				onOpenChange={setCancelOpen}
				title='Cancel purchase order'
				description='Are you sure you want to cancel this purchase order? This will permanently delete it.'
				confirmLabel='Cancel PO'
				isPending={isDeleting}
				onConfirm={handleDelete}
			/>
		</>
	);
}

'use client';

import type { LineAssignmentInput, RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Check, Loader2, Undo2, X } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
	useApproveRequisitionMutation,
	useRejectRequisitionMutation,
	useRequestRevisionMutation,
} from '@/queries';
import { ApproveAssignDialog } from './approve-assign-dialog';

interface ApprovalActionBarProps {
	requisition: RequisitionType;
}

export function ApprovalActionBar({ requisition }: ApprovalActionBarProps) {
	const user = useAuth();

	const approveMutation = useApproveRequisitionMutation();
	const rejectMutation = useRejectRequisitionMutation();
	const revisionMutation = useRequestRevisionMutation();

	const [showApproveDialog, setShowApproveDialog] = useState(false);
	const [showRejectDialog, setShowRejectDialog] = useState(false);
	const [showReturnDialog, setShowReturnDialog] = useState(false);

	const isFM = requisition.status === 'PENDING_FM';
	const isPH = requisition.status === 'PENDING_PH';

	const isFMAssigned = isFM && requisition.factoryManagerId === user.id;
	const isPHAssigned = isPH && requisition.purchaseHeadId === user.id;

	if (!isFMAssigned && !isPHAssigned) return null;

	const allLinesApproved =
		requisition.lines.length > 0 &&
		requisition.lines.every((l) =>
			isFM ? !!l.fmApprovedAt : !!l.phApprovedAt
		);

	const isBusy =
		approveMutation.isPending ||
		rejectMutation.isPending ||
		revisionMutation.isPending;

	const handleFMApprove = () => {
		approveMutation.mutate({ id: requisition.id });
	};

	const handlePHApprove = (data: {
		handlerId: string;
		notes: string;
		lineAssignments: LineAssignmentInput[];
	}) => {
		approveMutation.mutate(
			{ id: requisition.id, ...data },
			{ onSuccess: () => setShowApproveDialog(false) }
		);
	};

	const handleReject = (reason?: string) => {
		if (!reason) return;
		rejectMutation.mutate(
			{ id: requisition.id, reason },
			{ onSuccess: () => setShowRejectDialog(false) }
		);
	};

	const handleReturn = (reason?: string) => {
		if (!reason) return;
		revisionMutation.mutate(
			{ id: requisition.id, reason },
			{ onSuccess: () => setShowReturnDialog(false) }
		);
	};

	const title = isFM
		? 'Factory Manager review'
		: 'Purchase Head - final approval';

	const subtitle = isFM
		? 'Approve to route to the Purchase Head, or return for revision.'
		: 'Approve & assign a handler to unlock sourcing, return for revision, or reject.';

	return (
		<>
			<div className='flex items-start justify-between rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5'>
				<div>
					<h3 className='text-sm font-semibold'>{title}</h3>
					<p className='text-sm text-muted-foreground mt-0.5'>{subtitle}</p>
				</div>
				<div className='flex items-center gap-2 shrink-0 ml-4'>
					{isFM && (
						<Button
							size='sm'
							className='text-white'
							disabled={isBusy}
							onClick={handleFMApprove}
						>
							{approveMutation.isPending ? (
								<Loader2 className='size-4 mr-1.5 animate-spin' />
							) : (
								<Check className='size-4 mr-1.5' />
							)}
							Approve
						</Button>
					)}
					{isPH && (
						<Button
							size='sm'
							className='text-white'
							disabled={isBusy}
							onClick={() => setShowApproveDialog(true)}
						>
							<Check className='size-4 mr-1.5' />
							Approve & assign
						</Button>
					)}
					{!allLinesApproved && (
						<Button
							variant='outline'
							size='sm'
							disabled={isBusy}
							onClick={() => setShowReturnDialog(true)}
						>
							<Undo2 className='size-4 mr-1.5' />
							Return
						</Button>
					)}
					{isPH && !allLinesApproved && (
						<Button
							variant='destructive'
							size='sm'
							className='text-white'
							disabled={isBusy}
							onClick={() => setShowRejectDialog(true)}
						>
							<X className='size-4 mr-1.5' />
							Reject
						</Button>
					)}
				</div>
			</div>

			{isPH && (
				<ApproveAssignDialog
					open={showApproveDialog}
					onOpenChange={setShowApproveDialog}
					isPending={approveMutation.isPending}
					requisitionNumber={requisition.requisitionNumber}
					lines={requisition.lines}
					onConfirm={handlePHApprove}
				/>
			)}

			<ConfirmDialog
				open={showReturnDialog}
				onOpenChange={setShowReturnDialog}
				title='Return for revision'
				description='Please provide a reason for returning this requisition.'
				confirmLabel='Return'
				isPending={revisionMutation.isPending}
				onConfirm={handleReturn}
				showReasonInput
				reasonPlaceholder='Enter reason for revision...'
			/>

			{isPH && (
				<ConfirmDialog
					open={showRejectDialog}
					onOpenChange={setShowRejectDialog}
					title='Reject requisition'
					description='Please provide a reason for rejecting this requisition. This action cannot be undone.'
					confirmLabel='Reject'
					confirmVariant='destructive'
					isPending={rejectMutation.isPending}
					onConfirm={handleReject}
					showReasonInput
					reasonPlaceholder='Enter rejection reason...'
				/>
			)}
		</>
	);
}

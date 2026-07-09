'use client';

import { PERMISSIONS } from '@repo/constants/dist';
import type { RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { hasAnyPermission } from '@repo/utils';
import { Download, Loader2, Pencil, Send, Undo2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
	useCancelRequisitionMutation,
	useReSubmitRequisitionMutation,
} from '@/queries';
import { downloadCsvFromRows } from '@/utils/csv-template';
import RequestAuditTrail from '../audit-trail/RequestAuditTrail';

interface HeaderActionsProps {
	requisition: RequisitionType;
}

export function HeaderActions({ requisition }: HeaderActionsProps) {
	const user = useAuth();
	const router = useRouter();
	const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);

	const reSubmitMutation = useReSubmitRequisitionMutation();
	const withdrawMutation = useCancelRequisitionMutation();

	const canCreate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.REQUESTS_CREATE.value
	);

	const canEdit = hasAnyPermission(
		user.permissions,
		PERMISSIONS.REQUESTS_EDIT.value
	);

	const canWithdraw = hasAnyPermission(
		user.permissions,
		PERMISSIONS.REQUESTS_WITHDRAW.value
	);

	const showReSubmit = requisition.status === 'NEEDS_REVISION' && canCreate;
	const showWithdraw = requisition.status === 'PENDING_FM' && canWithdraw;
	const showEdit =
		(requisition.status === 'PENDING_FM' ||
			requisition.status === 'PENDING_PH' ||
			requisition.status === 'NEEDS_REVISION') &&
		canEdit;

	const handleReSubmit = () => {
		reSubmitMutation.mutate(requisition.id);
	};

	const handleWithdraw = () => {
		withdrawMutation.mutate(requisition.id, {
			onSuccess: () => setShowWithdrawDialog(false),
		});
	};

	const isBusy = reSubmitMutation.isPending || withdrawMutation.isPending;

	const handleEdit = () => {
		router.push(`/requests/edit/${requisition.id}`);
	};

	const handleExportCsv = () => {
		const headers = ['Description', 'Type', 'Qty', 'UOM', 'Need by', 'Status'];
		const rows = requisition.lines.map((line) => [
			line.itemName,
			line.purchaseType ?? '',
			String(line.quantity),
			line.uom,
			new Date(line.needByDate).toLocaleDateString('en-GB', {
				day: '2-digit',
				month: 'short',
				year: 'numeric',
			}),
			line.status,
		]);
		downloadCsvFromRows(headers, rows, `${requisition.requisitionNumber}.csv`);
	};

	return (
		<>
			<div className='flex items-center gap-2'>
				<Button variant='outline' size='sm' onClick={handleExportCsv}>
					<Download className='size-4 mr-1.5' />
					Export CSV
				</Button>
				<RequestAuditTrail
					id={requisition.id}
					code={requisition.requisitionNumber}
				/>

				{showEdit && (
					<Button variant='outline' size='sm' onClick={handleEdit}>
						<Pencil className='size-4 mr-1.5' />
						Edit
					</Button>
				)}

				{showReSubmit && (
					<Button
						size='sm'
						className='text-white'
						disabled={isBusy}
						onClick={handleReSubmit}
					>
						{reSubmitMutation.isPending && (
							<Loader2 className='size-4 mr-1.5 animate-spin' />
						)}
						{!reSubmitMutation.isPending && <Send className='size-4 mr-1.5' />}
						Re-submit
					</Button>
				)}
				{showWithdraw && (
					<Button
						variant='outline'
						size='sm'
						disabled={isBusy}
						onClick={() => setShowWithdrawDialog(true)}
					>
						<Undo2 className='size-4 mr-1.5' />
						Withdraw
					</Button>
				)}
			</div>

			<ConfirmDialog
				open={showWithdrawDialog}
				onOpenChange={setShowWithdrawDialog}
				title='Withdraw requisition'
				description='Are you sure you want to withdraw this requisition? This action cannot be undone.'
				confirmLabel='Withdraw'
				confirmVariant='destructive'
				isPending={withdrawMutation.isPending}
				onConfirm={handleWithdraw}
			/>
		</>
	);
}

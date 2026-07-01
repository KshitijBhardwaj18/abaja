'use client';

import type { RequisitionType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { useCallback, useMemo, useState } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
	useApproveLineItemMutation,
	useCancelLineItemMutation,
	useReturnLineItemMutation,
} from '@/queries';
import { ApprovalActionBar } from './approval-action-bar';
import { ApprovalRow } from './approval-row';
import { getLineItemsColumns } from './line-items-columns';
import { getRequisitionPermissions } from './requisition-permissions';
import { RevisionThreadCard } from './revision-thread-card';

interface RequestComponentProps {
	requisition: RequisitionType;
}

export function RequestComponent({ requisition }: RequestComponentProps) {
	const user = useAuth();
	const lines = requisition.lines ?? [];
	const { hasActions } = getRequisitionPermissions(requisition, user.id);

	const approveLine = useApproveLineItemMutation();
	const returnLine = useReturnLineItemMutation();
	const cancelLine = useCancelLineItemMutation();

	const [returnLineId, setReturnLineId] = useState<string | null>(null);

	const handleApproveLine = useCallback(
		(lineId: string) => {
			approveLine.mutate({ requisitionId: requisition.id, lineId });
		},
		[approveLine, requisition.id]
	);

	const handleReturnLine = useCallback(
		(reason?: string) => {
			if (!returnLineId || !reason) return;
			returnLine.mutate(
				{ requisitionId: requisition.id, lineId: returnLineId, reason },
				{ onSuccess: () => setReturnLineId(null) }
			);
		},
		[returnLine, requisition.id, returnLineId]
	);

	const handleCancelLine = useCallback(
		(lineId: string) => {
			cancelLine.mutate({ requisitionId: requisition.id, lineId });
		},
		[cancelLine, requisition.id]
	);

	const columns = useMemo(
		() =>
			getLineItemsColumns({
				requisition,
				user: user,
				onApproveLine: handleApproveLine,
				onReturnLine: setReturnLineId,
				onCancelLine: handleCancelLine,
			}),
		[requisition, user, handleApproveLine, handleCancelLine]
	);

	return (
		<div className='space-y-4 mt-3'>
			<ApprovalActionBar requisition={requisition} />

			<PaginatedTable
				data={lines}
				columns={columns}
				isLoading={false}
				page={1}
				totalCount={lines.length}
				pageSize={lines.length || 10}
				onPageChange={() => {}}
				emptyMessage='No line items.'
				stickyLastColumn={hasActions}
				toolbar={
					<div className='px-4 py-3 border-b border-border/60'>
						<h2 className='text-sm font-semibold'>
							Line items ({lines.length})
						</h2>
					</div>
				}
			/>

			<Card className='rounded-2xl p-4 gap-0 shadow-none'>
				<h2 className='text-sm font-semibold mb-1'>Approval ladder</h2>
				<div className='divide-y divide-border/60'>
					<ApprovalRow
						stepLabel='Factory Manager'
						name={requisition.factoryManager?.name}
						organisation={requisition.organisation?.name}
						decision={requisition.factoryManagerDecision}
						comments={requisition.factoryManagerComments}
						actionAt={requisition.factoryManagerActionAt}
						skipped={!requisition.factoryManager}
					/>
					<ApprovalRow
						stepLabel='Purchase Head'
						name={requisition.purchaseHead?.name}
						organisation={requisition.organisation?.name}
						decision={requisition.purchaseHeadDecision}
						comments={requisition.purchaseHeadComments}
						actionAt={requisition.purchaseHeadActionAt}
					/>
				</div>
			</Card>

			<RevisionThreadCard requisition={requisition} />

			<ConfirmDialog
				open={!!returnLineId}
				onOpenChange={(open) => {
					if (!open) setReturnLineId(null);
				}}
				title='Return line item'
				description='Please provide a reason for returning this line item.'
				confirmLabel='Return'
				isPending={returnLine.isPending}
				onConfirm={handleReturnLine}
				showReasonInput
				reasonPlaceholder='Enter reason...'
			/>
		</div>
	);
}

'use client';

import type { ReassignLineInput, RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { formatDate } from '@repo/utils';
import { Download, Route } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
	useApproveLineItemMutation,
	useCancelLineItemMutation,
	useReassignHandlersMutation,
	useReturnLineItemMutation,
} from '@/queries';
import { downloadCsvFromRows } from '@/utils/csv-template';
import { ApprovalActionBar } from './approval-action-bar';
import { ApprovalRow } from './approval-row';
import { getLineItemsColumns } from './line-items-columns';
import { ReassignHandlersDialog } from './reassign-handlers-dialog';
import { getRequisitionPermissions } from './requisition-permissions';
import { RevisionThreadCard } from './revision-thread-card';

interface RequestComponentProps {
	requisition: RequisitionType;
}

export function RequestComponent({ requisition }: RequestComponentProps) {
	const user = useAuth();
	const lines = requisition.lines ?? [];
	const { canReassignHandlers, canViewApprovalNotes } =
		getRequisitionPermissions(requisition, user.id);

	const approveLine = useApproveLineItemMutation();
	const returnLine = useReturnLineItemMutation();
	const cancelLine = useCancelLineItemMutation();
	const reassignHandlers = useReassignHandlersMutation();

	const [returnLineId, setReturnLineId] = useState<string | null>(null);
	const [cancelLineId, setCancelLineId] = useState<string | null>(null);
	const [reassignOpen, setReassignOpen] = useState(false);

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

	const handleCancelLine = useCallback(() => {
		if (!cancelLineId) return;
		cancelLine.mutate(
			{ requisitionId: requisition.id, lineId: cancelLineId },
			{ onSettled: () => setCancelLineId(null) }
		);
	}, [cancelLine, requisition.id, cancelLineId]);

	const handleReassignHandlers = useCallback(
		(data: { lineAssignments: ReassignLineInput[] }) => {
			reassignHandlers.mutate(
				{ id: requisition.id, ...data },
				{ onSuccess: () => setReassignOpen(false) }
			);
		},
		[reassignHandlers, requisition.id]
	);

	const handleExportCsv = () => {
		const headers = ['Description', 'Type', 'Qty', 'UOM', 'Need by', 'Status'];
		const rows = requisition.lines.map((line) => [
			line.itemName,
			line.purchaseType ?? '',
			String(line.quantity),
			line.uom,
			formatDate(line.needByDate) ?? '',
			line.status,
		]);
		downloadCsvFromRows(headers, rows, `${requisition.requisitionNumber}.csv`);
	};

	const columns = useMemo(
		() =>
			getLineItemsColumns({
				requisition,
				user: user,
				onApproveLine: handleApproveLine,
				onReturnLine: setReturnLineId,
				onCancelLine: setCancelLineId,
			}),
		[requisition, user, handleApproveLine]
	);

	return (
		<div className='space-y-4 mt-3'>
			<ApprovalActionBar requisition={requisition} />

			<div className='flex items-center justify-end gap-2'>
				<Button variant='outline' size='sm' onClick={handleExportCsv}>
					<Download className='size-4 mr-1.5' />
					Export
				</Button>
				{canReassignHandlers && (
					<Button
						variant='outline'
						size='sm'
						onClick={() => setReassignOpen(true)}
					>
						<Route className='size-4 mr-1.5' />
						Reassign handlers
					</Button>
				)}
			</div>

			<PaginatedTable
				data={lines}
				columns={columns}
				isLoading={false}
				page={1}
				totalCount={lines.length}
				pageSize={lines.length || 10}
				onPageChange={() => {}}
				emptyMessage='No line items.'
				stickyLastColumn
				hidePagination
			/>

			<Card className='rounded-2xl p-4 gap-0 shadow-none'>
				<h2 className='text-sm font-semibold mb-1'>Approval ladder</h2>
				<div className='divide-y divide-border/60'>
					{/* FM step relevance is based on this requisition's own history
						(a decision was recorded, or it's currently awaiting FM) - not
						the organisation's current toggle, since that can change after
						the requisition was raised and shouldn't rewrite its past. */}
					{(!!requisition.factoryManagerDecision ||
						requisition.status === 'PENDING_FM') && (
						<ApprovalRow
							stepLabel='Factory Manager'
							name={requisition.factoryManager?.name}
							organisation={requisition.organisation?.name}
							decision={requisition.factoryManagerDecision}
							comments={
								canViewApprovalNotes
									? requisition.factoryManagerComments
									: undefined
							}
							actionAt={requisition.factoryManagerActionAt}
							skipped={!requisition.factoryManager}
						/>
					)}
					<ApprovalRow
						stepLabel='Purchase Head'
						name={requisition.purchaseHead?.name}
						organisation={requisition.organisation?.name}
						decision={requisition.purchaseHeadDecision}
						comments={
							canViewApprovalNotes
								? requisition.purchaseHeadComments
								: undefined
						}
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

			<ConfirmDialog
				open={!!cancelLineId}
				onOpenChange={(open) => {
					if (!open) setCancelLineId(null);
				}}
				title='Cancel line item'
				description='Are you sure you want to cancel this line item? This action cannot be undone.'
				confirmLabel='Cancel item'
				confirmVariant='destructive'
				isPending={cancelLine.isPending}
				onConfirm={handleCancelLine}
			/>

			{reassignOpen && (
				<ReassignHandlersDialog
					open={reassignOpen}
					onOpenChange={setReassignOpen}
					isPending={reassignHandlers.isPending}
					requisitionNumber={requisition.requisitionNumber}
					defaultHandlerName={requisition.procurementHandler?.name}
					lines={lines}
					onConfirm={handleReassignHandlers}
				/>
			)}
		</div>
	);
}

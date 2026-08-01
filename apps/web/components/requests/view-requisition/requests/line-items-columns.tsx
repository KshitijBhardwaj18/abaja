'use client';

import type {
	AuthContextType,
	RequisitionLineType,
	RequisitionType,
} from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { formatDateForDisplay } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Box, Check, LayoutTemplate, Trash2, X } from 'lucide-react';
import { StatusPill } from '@/components/shared/status-pill';
import { LINE_ITEM_STATUS_CONFIG } from '../../requisition-status-config';
import {
	formatBoxSpecSummary,
	formatCartonSpecSummary,
} from './packaging-spec-utils';
import {
	canCancelLine,
	getRequisitionPermissions,
} from './requisition-permissions';

interface LineItemsColumnsOptions {
	requisition: RequisitionType;
	user: AuthContextType;
	onApproveLine?: (lineId: string) => void;
	onReturnLine?: (lineId: string) => void;
	onCancelLine?: (lineId: string) => void;
}

export function getLineItemsColumns({
	requisition,
	user,
	onApproveLine,
	onReturnLine,
	onCancelLine,
}: LineItemsColumnsOptions): ColumnDef<RequisitionLineType>[] {
	const { isApprover } = getRequisitionPermissions(requisition, user.id);

	const canDeleteAnyLine = requisition.lines.some((line) =>
		canCancelLine(requisition, line, user.id)
	);
	const showActions = isApprover || canDeleteAnyLine;

	const columns: ColumnDef<RequisitionLineType>[] = [
		{
			id: 'srNo',
			header: 'SR No',
			size: 60,
			cell: ({ row }) => (
				<span className='text-muted-foreground'>{row.index + 1}</span>
			),
		},
		{
			accessorKey: 'itemName',
			header: 'Description',
			size: 260,
			cell: ({ row }) => {
				const cartonSummary = formatCartonSpecSummary(row.original.cartonSpec);
				const boxSummary = formatBoxSpecSummary(row.original.boxSpec);
				return (
					<div className='w-[260px]'>
						<span
							className='font-medium truncate block'
							title={row.original.itemName ?? undefined}
						>
							{row.original.itemName ?? '\u2013'}
						</span>
						{boxSummary && (
							<p className='flex items-center gap-1 text-xs text-muted-foreground mt-0.5 min-w-0'>
								<LayoutTemplate className='size-3 shrink-0' />
								<span className='truncate' title={boxSummary}>
									{boxSummary}
								</span>
							</p>
						)}
						{cartonSummary && (
							<p className='flex items-center gap-1 text-xs text-muted-foreground mt-0.5 min-w-0'>
								<Box className='size-3 shrink-0' />
								<span className='truncate' title={cartonSummary}>
									{cartonSummary}
								</span>
							</p>
						)}
						{row.original.status !== 'APPROVED' &&
							row.original.rejectionReason && (
								<p
									className='text-xs text-destructive mt-0.5 truncate'
									title={`Returned: ${row.original.rejectionReason}`}
								>
									Returned: {row.original.rejectionReason}
								</p>
							)}
						{row.original.remarks && (
							<p
								className='text-xs text-muted-foreground mt-0.5 truncate'
								title={row.original.remarks}
							>
								Remarks: {row.original.remarks}
							</p>
						)}
					</div>
				);
			},
		},
		{
			id: 'purchaseType',
			header: 'Type',
			size: 90,
			cell: ({ row }) =>
				row.original.purchaseType ? (
					<Badge
						variant='outline'
						className='font-normal text-muted-foreground'
					>
						{row.original.purchaseType}
					</Badge>
				) : (
					'–'
				),
		},
		{
			accessorKey: 'quantity',
			header: 'Qty',
			size: 110,
			cell: ({ row }) => (
				<span className='tabular-nums font-medium'>
					{String(row.original.quantity ?? 0)} {row.original.uom ?? ''}
				</span>
			),
		},
		{
			id: 'availableStock',
			header: 'In stock',
			size: 100,
			cell: ({ row }) =>
				row.original.availableStock != null ? (
					<span className='tabular-nums'>
						{String(row.original.availableStock)}{' '}
						<span className='text-muted-foreground'>{row.original.uom}</span>
					</span>
				) : (
					'\u2013'
				),
		},
		{
			id: 'needByDate',
			header: 'Need by date',
			size: 130,
			cell: ({ row }) =>
				row.original.needByDate
					? formatDateForDisplay(row.original.needByDate)
					: '-',
		},
		{
			id: 'lineStatus',
			header: 'Line status',
			size: 170,
			cell: ({ row }) => {
				const displayStatus =
					row.original.status === 'APPROVED' &&
					requisition.status === 'PENDING_PH' &&
					!row.original.phApprovedAt
						? 'AWAITING_PH'
						: row.original.status;
				const status = LINE_ITEM_STATUS_CONFIG[displayStatus] ?? {
					label: row.original.status ?? '-',
					color: 'bg-muted-foreground/40',
					bg: 'bg-muted',
					text: 'text-muted-foreground',
					border: 'border-border',
				};
				return (
					<StatusPill
						label={status.label}
						dot={status.color ?? 'bg-muted-foreground/40'}
						bg={status.bg}
						border={status.border}
					/>
				);
			},
		},
		{
			id: 'poStatus',
			header: 'PO',
			size: 110,
			cell: ({ row }) => {
				const poStatus = row.original.poline?.purchaseOrder?.status;
				const isSent = poStatus === 'SENT' || poStatus === 'ACKNOWLEDGED';
				return (
					<StatusPill
						label={isSent ? 'Sent' : 'Not sent'}
						dot={isSent ? 'bg-green-600 dark:bg-green-400' : 'bg-gray-400'}
						bg={
							isSent
								? 'bg-green-100 dark:bg-green-900/40'
								: 'bg-gray-100 dark:bg-gray-800'
						}
						border={
							isSent
								? 'border-green-300 dark:border-green-700'
								: 'border-gray-300 dark:border-gray-600'
						}
					/>
				);
			},
		},
	];

	if (showActions) {
		columns.push({
			id: 'actions',
			header: () => <span className='block text-right'>Actions</span>,
			size: isApprover ? 130 : 90,
			cell: ({ row }) => (
				<div className='flex items-center justify-end gap-0.5'>
					{isApprover &&
						row.original.status !== 'CANCELLED' &&
						!(requisition.status === 'PENDING_FM'
							? row.original.fmApprovedAt
							: row.original.phApprovedAt) && (
							<>
								<Button
									variant='ghost'
									size='icon'
									className='size-7 text-green-600 hover:text-green-700'
									onClick={() => onApproveLine?.(row.original.id)}
								>
									<Check className='size-4' />
								</Button>
								<Button
									variant='ghost'
									size='icon'
									className='size-7 text-red-500 hover:text-red-600'
									onClick={() => onReturnLine?.(row.original.id)}
								>
									<X className='size-4' />
								</Button>
							</>
						)}
					{canCancelLine(requisition, row.original, user.id) && (
						<Button
							variant='ghost'
							size='icon'
							className='size-7 text-muted-foreground hover:text-destructive'
							onClick={() => onCancelLine?.(row.original.id)}
						>
							<Trash2 className='size-3.5' />
						</Button>
					)}
				</div>
			),
		});
	}

	return columns;
}

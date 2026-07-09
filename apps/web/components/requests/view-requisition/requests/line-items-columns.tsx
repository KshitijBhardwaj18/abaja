'use client';

import { PERMISSIONS } from '@repo/constants';
import type {
	AuthContextType,
	RequisitionLineType,
	RequisitionType,
} from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { formatDateForDisplay, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Check, PackageSearch, Trash2, X } from 'lucide-react';
import { LINE_ITEM_STATUS_CONFIG } from '../../requisition-status-config';
import { EtaDateCell } from './EtaDateCell';
import { formatPackagingSpecSummary } from './packaging-spec-utils';
import { getRequisitionPermissions } from './requisition-permissions';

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
	const {
		isApprover,
		isRequester,
		hasActions: showActions,
	} = getRequisitionPermissions(requisition, user.id);

	const canHasUpdateAccess = hasAnyPermission(
		user.permissions,
		PERMISSIONS.REQUESTS_EDIT.value
	);

	const isPHOrHandler =
		user.id === requisition.purchaseHeadId ||
		user.id === requisition.procurementHandlerId;

	const canUpdateEtaDate = (handlerId: string) => {
		return canHasUpdateAccess && (isPHOrHandler || handlerId === user.id);
	};

	const columns: ColumnDef<RequisitionLineType>[] = [
		{
			accessorKey: 'itemName',
			header: 'Description',
			cell: ({ row }) => {
				const specSummary = formatPackagingSpecSummary(
					row.original.cartonSpec,
					row.original.boxSpec
				);
				return (
					<div>
						<span className='font-medium'>
							{row.original.itemName ?? '\u2013'}
						</span>
						{specSummary && (
							<p className='flex items-center gap-1 text-xs text-muted-foreground mt-0.5'>
								<PackageSearch className='size-3 shrink-0' />
								{specSummary}
							</p>
						)}
						{row.original.status !== 'APPROVED' &&
							row.original.rejectionReason && (
								<p className='text-xs text-destructive mt-0.5'>
									Returned: {row.original.rejectionReason}
								</p>
							)}
					</div>
				);
			},
		},
		{
			id: 'purchaseType',
			header: 'Type',
			size: 80,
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
			size: 70,
			cell: ({ row }) => (
				<span className='tabular-nums font-medium'>
					{row.original.quantity ?? 0}
				</span>
			),
		},
		{
			accessorKey: 'uom',
			header: 'UOM',
			size: 70,
			cell: ({ row }) => row.original.uom ?? '-',
		},
		{
			id: 'availableStock',
			header: 'In stock',
			size: 90,
			cell: ({ row }) =>
				row.original.availableStock != null ? (
					<span className='tabular-nums'>
						{String(row.original.availableStock)} {row.original.uom}
					</span>
				) : (
					'\u2013'
				),
		},
		{
			id: 'usedFor',
			header: 'Used for',
			size: 120,
			cell: ({ row }) => row.original.site?.name ?? '-',
		},
		{
			id: 'needByDate',
			header: 'Need by date',
			size: 120,
			cell: ({ row }) =>
				row.original.needByDate
					? formatDateForDisplay(row.original.needByDate)
					: '-',
		},
		{
			id: 'etaDate',
			header: 'ETA',
			size: 40,
			cell: ({ row }) => (
				<EtaDateCell
					canUpdateEtaDate={canUpdateEtaDate(row.original.handlerId ?? '')}
					requisitionId={requisition.id}
					lineId={row.original.id}
					value={row.original.etaDate}
				/>
			),
		},
		{
			id: 'poStatus',
			header: 'PO',
			size: 100,
			cell: ({ row }) => {
				const poStatus = row.original.poline?.purchaseOrder?.status;
				const isSent = poStatus === 'SENT' || poStatus === 'ACKNOWLEDGED';
				return (
					<div className='flex items-center gap-1.5'>
						<span
							className={`inline-block size-2 rounded-full ${
								isSent ? 'bg-green-500' : 'bg-muted-foreground/40'
							}`}
						/>
						<span>{isSent ? 'Sent' : 'Not sent'}</span>
					</div>
				);
			},
		},
		{
			id: 'lineStatus',
			header: 'Line status',
			size: 130,
			cell: ({ row }) => {
				const status = LINE_ITEM_STATUS_CONFIG[row.original.status] ?? {
					label: row.original.status ?? '-',
					color: 'bg-muted-foreground/40',
				};
				return (
					<div className='flex items-center gap-1.5'>
						<span
							className={`inline-block size-2 rounded-full ${status.color}`}
						/>
						<span>{status.label}</span>
					</div>
				);
			},
		},
	];

	if (showActions) {
		columns.push({
			id: 'actions',
			header: () => <span className='block text-right'>Actions</span>,
			size: isApprover ? 110 : 50,
			cell: ({ row }) => (
				<div className='flex items-center justify-end gap-0.5'>
					{isApprover && (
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
					{isRequester && (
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

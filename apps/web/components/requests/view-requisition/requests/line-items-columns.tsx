'use client';

import { PERMISSIONS } from '@repo/constants';
import type {
	AuthContextType,
	RequisitionLineType,
	RequisitionType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { formatDateForDisplay, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { Check, Trash2, X } from 'lucide-react';
import { LINE_ITEM_STATUS_CONFIG } from '../../requisition-status-config';
import { EtaDateCell } from './EtaDateCell';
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
		user.id === requisition.procurementHandler1Id ||
		user.id === requisition.procurementHandler2Id;

	const canUpdateEtaDate = (handlerId: string) => {
		return canHasUpdateAccess && (isPHOrHandler || handlerId === user.id);
	};

	const columns: ColumnDef<RequisitionLineType>[] = [
		{
			accessorKey: 'itemName',
			header: 'Description',
			cell: ({ row }) => (
				<div>
					<span className='font-medium'>
						{row.original.itemName ?? '\u2013'}
					</span>
					{row.original.status !== 'APPROVED' &&
						row.original.rejectionReason && (
							<p className='text-xs text-destructive mt-0.5'>
								Returned: {row.original.rejectionReason}
							</p>
						)}
				</div>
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
			cell: ({ row }) => row.original.uom ?? '\u2013',
		},
		{
			id: 'usedFor',
			header: 'Used for',
			size: 120,
			cell: ({ row }) => row.original.site?.name ?? '\u2013',
		},
		{
			id: 'needByDate',
			header: 'Need by date',
			size: 120,
			cell: ({ row }) =>
				row.original.needByDate
					? formatDateForDisplay(row.original.needByDate)
					: '\u2013',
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
			id: 'lineStatus',
			header: 'Line status',
			size: 130,
			cell: ({ row }) => {
				const status = LINE_ITEM_STATUS_CONFIG[row.original.status] ?? {
					label: row.original.status ?? '\u2013',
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

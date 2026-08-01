'use client';

import { InvoicePaymentStatusEnum } from '@repo/enums';
import type { SupplierInvoiceType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { formatDate, formatMoney } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { formatDistanceToNowStrict } from 'date-fns';
import { FileText, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { StatusPill } from '@/components/shared/status-pill';
import { getInvoiceCloseState } from './billing-close-state';
import { BILLING_STATUS_CONFIG } from './billing-status-config';

function CloseStatusBadge({ isClosed }: { isClosed: boolean }) {
	return (
		<Badge
			variant='outline'
			className={`gap-1.5 rounded-full px-3 text-[13px] font-medium ${isClosed ? 'bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700' : 'bg-muted border-border'}`}
		>
			<span
				className={`inline-block size-2 rounded-full ${isClosed ? 'bg-green-500' : 'bg-gray-400'}`}
			/>
			{isClosed ? 'Closed' : 'Open'}
		</Badge>
	);
}

interface BillingColumnsOptions {
	onEdit: (id: string) => void;
	onDelete: (id: string) => void;
	onViewPo: (poId: string) => void;
	userPermissions: string[];
}

export function getBillingColumns({
	onEdit,
	onDelete,
	onViewPo,
	userPermissions,
}: BillingColumnsOptions): ColumnDef<SupplierInvoiceType>[] {
	return [
		{
			id: 'select',
			size: 48,
			header: ({ table }) => (
				<Checkbox
					checked={table.getIsAllPageRowsSelected()}
					onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
					aria-label='Select all'
				/>
			),
			cell: ({ row }) => (
				<Checkbox
					checked={row.getIsSelected()}
					onCheckedChange={(value) => row.toggleSelected(!!value)}
					aria-label='Select row'
				/>
			),
			enableSorting: false,
			enableHiding: false,
		},
		{
			id: 'poNumber',
			header: 'Purchase order',
			size: 160,
			cell: ({ row }) => (
				<span className='font-mono text-[13px] font-medium'>
					{row.original.purchaseOrder.poNumber}
				</span>
			),
		},
		{
			id: 'supplierName',
			header: 'Supplier',
			size: 200,
			cell: ({ row }) => (
				<span className='text-[13px]'>
					{row.original.purchaseOrder.toSupplier ?? '-'}
				</span>
			),
		},
		{
			id: 'invoiceValue',
			header: 'Invoice value',
			size: 140,
			cell: ({ row }) => (
				<span className='text-[13px] font-medium'>
					{formatMoney(Number(row.original.totalWithVatRo), 'RO')}
				</span>
			),
		},
		{
			id: 'paid',
			header: 'Paid',
			size: 130,
			cell: ({ row }) => {
				const paid = row.original.payments.reduce(
					(sum, p) => sum + Number(p.amount),
					0
				);
				return (
					<span
						className={`text-[13px] ${paid > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}`}
					>
						{formatMoney(paid, 'RO')}
					</span>
				);
			},
		},
		{
			id: 'pending',
			header: 'Pending',
			size: 130,
			cell: ({ row }) => {
				const paid = row.original.payments.reduce(
					(sum, p) => sum + Number(p.amount),
					0
				);
				const pending = Math.max(Number(row.original.finalPayableRo) - paid, 0);
				return (
					<span
						className={`text-[13px] ${pending > 0 ? 'text-red-600 dark:text-red-400' : 'text-muted-foreground'}`}
					>
						{formatMoney(pending, 'RO')}
					</span>
				);
			},
		},
		{
			id: 'paymentStatus',
			header: 'Payment status',
			size: 160,
			cell: ({ row }) => {
				const cfg = BILLING_STATUS_CONFIG[row.original.status];
				return (
					<StatusPill
						label={cfg.label}
						dot={cfg.color}
						bg={cfg.bg}
						border={cfg.border}
					/>
				);
			},
		},
		{
			id: 'accounts',
			header: 'Accounts',
			size: 100,
			cell: ({ row }) => (
				<CloseStatusBadge isClosed={!!row.original.accountsClosedAt} />
			),
		},
		{
			id: 'handler',
			header: 'Handler',
			size: 100,
			cell: ({ row }) => (
				<CloseStatusBadge isClosed={!!row.original.handlerClosedAt} />
			),
		},
		{
			id: 'dueDate',
			header: 'Due date',
			size: 120,
			cell: ({ row }) => {
				const isOverdue =
					row.original.status === InvoicePaymentStatusEnum.OVERDUE;
				return (
					<span
						className={`text-[13px] ${isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-muted-foreground'}`}
					>
						{formatDate(row.original.dueDate) ?? '-'}
					</span>
				);
			},
		},
		{
			id: 'lastUpdated',
			header: 'Last updated',
			size: 120,
			cell: ({ row }) => (
				<Tooltip>
					<TooltipTrigger asChild>
						<span className='text-[13px] text-muted-foreground cursor-default border-b border-dashed border-muted-foreground/40'>
							{formatDistanceToNowStrict(new Date(row.original.updatedAt), {
								addSuffix: true,
							})}
						</span>
					</TooltipTrigger>
					<TooltipContent side='top'>
						Last updated on {formatDate(row.original.updatedAt)}
					</TooltipContent>
				</Tooltip>
			),
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => {
				const { closedForViewer } = getInvoiceCloseState(
					row.original,
					userPermissions
				);
				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant='ghost' size='icon' className='size-8'>
								<MoreVertical className='size-4' />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align='end'>
							<DropdownMenuItem
								onClick={() => onViewPo(row.original.purchaseOrder.id)}
							>
								<FileText className='mr-2 size-4' />
								View PO
							</DropdownMenuItem>
							{!closedForViewer && (
								<DropdownMenuItem onClick={() => onEdit(row.original.id)}>
									<Pencil className='mr-2 size-4' />
									Edit
								</DropdownMenuItem>
							)}
							<DropdownMenuItem
								onClick={() => onDelete(row.original.id)}
								className='text-destructive focus:text-destructive'
							>
								<Trash2 className='mr-2 size-4 text-destructive' />
								Delete
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];
}

'use client';

import { PERMISSIONS } from '@repo/constants';
import type { SupplierInvoiceType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { formatDate, formatMoney, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import {
	CircleCheck,
	FileText,
	MoreVertical,
	Pencil,
	RotateCcw,
	Trash2,
} from 'lucide-react';
import { StatusPill } from '@/components/shared/status-pill';
import {
	getInvoiceCloseState,
	getInvoicePersona,
} from '../billing-close-state';
import { BILLING_STATUS_CONFIG } from '../billing-status-config';

interface PoInvoicesColumnsOptions {
	onViewPo: () => void;
	onEdit: (id: string) => void;
	onDelete: (id: string) => void;
	onCloseHandler: (id: string) => void;
	onCloseAccounts: (id: string) => void;
	onReopen: (id: string) => void;
	userPermissions: string[];
}

export function getPoInvoicesColumns({
	onViewPo,
	onEdit,
	onDelete,
	onCloseHandler,
	onCloseAccounts,
	onReopen,
	userPermissions,
}: PoInvoicesColumnsOptions): ColumnDef<SupplierInvoiceType>[] {
	const persona = getInvoicePersona(userPermissions);
	const canReopen = hasAnyPermission(
		userPermissions,
		PERMISSIONS.BILLING_UPDATE.value
	);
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
			id: 'invoiceNumber',
			header: 'Invoice number',
			size: 150,
			cell: ({ row }) => (
				<span className='font-mono text-[13px] font-medium'>
					{row.original.invoiceNumber}
				</span>
			),
		},
		{
			id: 'invoiceDate',
			header: 'Invoice date',
			size: 130,
			cell: ({ row }) => (
				<span className='text-[13px] text-muted-foreground'>
					{formatDate(row.original.invoiceDate) ?? '-'}
				</span>
			),
		},
		{
			id: 'dueDate',
			header: 'Due date',
			size: 130,
			cell: ({ row }) => (
				<span className='text-[13px] text-muted-foreground'>
					{formatDate(row.original.dueDate) ?? '-'}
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
			id: 'status',
			header: 'Status',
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
			id: 'actions',
			header: 'Actions',
			size: 110,
			cell: ({ row }) => {
				const invoice = row.original;
				const { closedForViewer } = getInvoiceCloseState(
					invoice,
					userPermissions
				);
				const canCloseHandler =
					persona.isHandlerPersona && !invoice.handlerClosedAt;
				const canCloseAccounts =
					persona.isAccountsPersona && !invoice.accountsClosedAt;
				const showReopen = closedForViewer && canReopen;

				return (
					<div className='flex items-center justify-end gap-1'>
						<Button
							variant='ghost'
							size='sm'
							className='h-8 text-muted-foreground'
							onClick={onViewPo}
						>
							<FileText className='size-3.5 mr-1' />
							PO
						</Button>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant='ghost' size='icon' className='size-8'>
									<MoreVertical className='size-4' />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align='end'>
								{!closedForViewer && (
									<DropdownMenuItem onClick={() => onEdit(invoice.id)}>
										<Pencil className='mr-2 size-4' />
										Edit
									</DropdownMenuItem>
								)}
								<DropdownMenuItem
									onClick={() => onDelete(invoice.id)}
									className='text-destructive focus:text-destructive'
								>
									<Trash2 className='mr-2 size-4 text-destructive' />
									Delete
								</DropdownMenuItem>
								{canCloseHandler && (
									<DropdownMenuItem onClick={() => onCloseHandler(invoice.id)}>
										<CircleCheck className='mr-2 size-4' />
										Mark as closed (Handler)
									</DropdownMenuItem>
								)}
								{canCloseAccounts && (
									<DropdownMenuItem onClick={() => onCloseAccounts(invoice.id)}>
										<CircleCheck className='mr-2 size-4' />
										Mark as closed (Accounts)
									</DropdownMenuItem>
								)}
								{showReopen && (
									<DropdownMenuItem onClick={() => onReopen(invoice.id)}>
										<RotateCcw className='mr-2 size-4' />
										Reopen
									</DropdownMenuItem>
								)}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		},
	];
}

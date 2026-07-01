'use client';

import type { RequisitionType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import type { ColumnDef } from '@tanstack/react-table';
import { Copy, XCircle } from 'lucide-react';
import { REQUISITION_STATUS_CONFIG } from './requisition-status-config';

export function getRequestsColumns(
	onWithdraw: (id: string) => void,
	onDuplicate: (id: string) => void
): ColumnDef<RequisitionType>[] {
	return [
		{
			accessorKey: 'requisitionNumber',
			header: 'Number',
			size: 160,
			cell: ({ row }) => (
				<span className='font-mono text-[13px] font-medium'>
					{row.original.requisitionNumber}
				</span>
			),
		},
		{
			id: 'org',
			header: 'Org',
			size: 70,
			cell: ({ row }) => (
				<span className='text-[13px] text-muted-foreground uppercase'>
					{row.original.organisation?.code ?? '—'}
				</span>
			),
		},
		{
			id: 'category',
			header: 'Category',
			size: 160,
			cell: ({ row }) => {
				const categories = Array.from(
					new Set(
						row.original.lines
							.map((line) => line.category?.name)
							.filter((name): name is string => Boolean(name))
					)
				);
				const text = categories.length > 0 ? categories.join(', ') : '—';
				return (
					<span
						className='text-[13px] truncate block max-w-[160px]'
						title={text}
					>
						{text}
					</span>
				);
			},
		},
		{
			id: 'requester',
			header: 'Requester',
			size: 120,
			cell: ({ row }) => (
				<span className='text-[13px]'>{row.original.requestedBy?.name}</span>
			),
		},
		{
			id: 'handler',
			header: 'Handler',
			size: 120,
			cell: () => <span className='text-[13px] text-muted-foreground'>—</span>,
		},
		{
			id: 'requested',
			header: 'Requested',
			size: 120,
			cell: ({ row }) => {
				const d = new Date(row.original.createdAt);
				return (
					<span className='text-[13px] text-muted-foreground'>
						{d.toLocaleDateString('en-GB', {
							day: '2-digit',
							month: 'short',
							year: 'numeric',
						})}
					</span>
				);
			},
		},
		{
			accessorKey: 'status',
			header: 'Status',
			size: 160,
			cell: ({ row }) => {
				const cfg = REQUISITION_STATUS_CONFIG[row.original.status];
				return (
					<span className='flex items-center gap-1.5 text-[13px]'>
						<span className={`inline-block size-2 rounded-full ${cfg.color}`} />
						{cfg.label}
					</span>
				);
			},
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 100,
			cell: ({ row }) => (
				<div className='flex items-center justify-end gap-1'>
					{row.original.status === 'DRAFT' && (
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									variant='outline'
									size='icon'
									className='shadow-none'
									onClick={() => onWithdraw(row.original.id)}
								>
									<XCircle className='h-4 w-4 text-destructive' />
								</Button>
							</TooltipTrigger>
							<TooltipContent>Withdraw</TooltipContent>
						</Tooltip>
					)}
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant='outline'
								size='icon'
								className='shadow-none'
								onClick={() => onDuplicate(row.original.id)}
							>
								<Copy className='h-4 w-4 text-primary' />
							</Button>
						</TooltipTrigger>
						<TooltipContent>Duplicate</TooltipContent>
					</Tooltip>
				</div>
			),
		},
	];
}

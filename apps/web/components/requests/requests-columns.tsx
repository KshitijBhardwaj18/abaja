'use client';

import { PERMISSIONS } from '@repo/constants';
import { RequisitionStatusEnum } from '@repo/enums';
import type { AuthContextType, RequisitionType } from '@repo/types';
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
import { formatDate, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { formatDistanceToNowStrict } from 'date-fns';
import { Copy, MoreVertical, Pin, PinOff, XCircle } from 'lucide-react';
import { StatusPill } from '@/components/shared/status-pill';
import {
	REQUISITION_BADGE_CONFIG,
	REQUISITION_STATUS_CONFIG,
} from './requisition-status-config';

interface RequestsColumnsOptions {
	onWithdraw: (id: string) => void;
	onDuplicate: (id: string) => void;
	isPinned: (id: string) => boolean;
	onTogglePin: (id: string) => void;
}

export function getRequestsColumns(
	user: AuthContextType,
	options: RequestsColumnsOptions
): ColumnDef<RequisitionType>[] {
	const canWithdraw = hasAnyPermission(
		user.permissions,
		PERMISSIONS.REQUESTS_WITHDRAW.value
	);
	const canCreate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.REQUESTS_CREATE.value
	);

	const columns: ColumnDef<RequisitionType>[] = [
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
				<span className='flex items-center gap-1.5'>
					{options.isPinned(row.original.id) && (
						<Pin className='size-3.5 shrink-0 fill-primary text-primary' />
					)}
					<Checkbox
						checked={row.getIsSelected()}
						onCheckedChange={(value) => row.toggleSelected(!!value)}
						aria-label='Select row'
					/>
				</span>
			),
			enableSorting: false,
			enableHiding: false,
		},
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
					{row.original.organisation?.code ?? '-'}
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
				const text = categories.length > 0 ? categories.join(', ') : '-';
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
			cell: ({ row }) => (
				<span className='text-[13px]'>
					{row.original.procurementHandler?.name ?? '-'}
				</span>
			),
		},
		{
			id: 'requested',
			header: 'Requested',
			size: 120,
			cell: ({ row }) => (
				<Tooltip>
					<TooltipTrigger asChild>
						<span className='text-[13px] text-muted-foreground cursor-default border-b border-dashed border-muted-foreground/40'>
							{formatDistanceToNowStrict(new Date(row.original.createdAt), {
								addSuffix: true,
							})}
						</span>
					</TooltipTrigger>
					<TooltipContent side='top'>
						Requested on {formatDate(row.original.createdAt)}
					</TooltipContent>
				</Tooltip>
			),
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
			accessorKey: 'status',
			header: 'Status',
			size: 160,
			cell: ({ row }) => {
				const status = row.original.status as RequisitionStatusEnum;
				const cfg = REQUISITION_STATUS_CONFIG[status];
				const badge = REQUISITION_BADGE_CONFIG[status];
				return (
					<StatusPill
						label={cfg.label}
						dot={cfg.color}
						bg={badge?.bg ?? 'bg-muted'}
						border={badge?.border ?? 'border-border'}
					/>
				);
			},
		},
	];

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => {
			const pinned = options.isPinned(row.original.id);
			return (
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant='ghost' size='icon' className='size-8'>
							<MoreVertical className='size-4' />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align='end'>
						<DropdownMenuItem
							onClick={() => options.onTogglePin(row.original.id)}
						>
							{pinned ? (
								<>
									<PinOff className='mr-2 size-4' />
									Unpin
								</>
							) : (
								<>
									<Pin className='mr-2 size-4' />
									Pin
								</>
							)}
						</DropdownMenuItem>
						{canWithdraw && row.original.status === 'PENDING_FM' && (
							<DropdownMenuItem
								onClick={() => options.onWithdraw(row.original.id)}
								className='text-destructive focus:text-destructive'
							>
								<XCircle className='mr-2 size-4 text-destructive' />
								Withdraw
							</DropdownMenuItem>
						)}
						{canCreate && (
							<DropdownMenuItem
								onClick={() => options.onDuplicate(row.original.id)}
							>
								<Copy className='mr-2 size-4' />
								Duplicate
							</DropdownMenuItem>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			);
		},
	});

	return columns;
}

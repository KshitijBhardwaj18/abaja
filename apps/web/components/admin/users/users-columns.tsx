'use client';

import { ROLES } from '@repo/constants';
import type { UserType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Switch } from '@repo/ui/components/switch';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import type { ColumnDef } from '@tanstack/react-table';
import { Loader, ShieldCheck, SquarePen } from 'lucide-react';

interface UsersColumnsOptions {
	onToggleStatus?: (userId: string, currentStatus: string) => void;
	onEdit?: (userId: string) => void;
	togglingUserId?: string | null;
}

export function getUsersColumns(
	options?: UsersColumnsOptions
): ColumnDef<UserType>[] {
	return [
		{
			accessorKey: 'name',
			header: 'Name',
			cell: ({ row }) => {
				const isAdmin =
					row.original.userRole?.role?.name === ROLES.SYSTEM_ADMIN;
				return (
					<div className='flex items-center gap-2'>
						{isAdmin && (
							<Tooltip>
								<TooltipTrigger asChild>
									<ShieldCheck className='size-5 text-green-600 shrink-0' />
								</TooltipTrigger>
								<TooltipContent>System Admin</TooltipContent>
							</Tooltip>
						)}
						<span className='font-medium'>{row.original.name}</span>
					</div>
				);
			},
		},
		{
			accessorKey: 'email',
			header: 'Email',
		},
		{
			accessorFn: (row) => row.designation?.label ?? '-',
			id: 'designation',
			header: 'Designation',
		},
		{
			accessorKey: 'status',
			header: 'Status',
			cell: ({ row }) => {
				const status = row.original.status;
				const isActive = status === 'ACTIVE';
				const isToggling = options?.togglingUserId === row.original.id;
				return (
					<div className='flex items-center gap-2'>
						<div className='relative inline-flex items-center justify-center'>
							<Switch
								checked={isActive}
								disabled={isToggling}
								className={isToggling ? 'opacity-60' : undefined}
								onCheckedChange={() =>
									options?.onToggleStatus?.(row.original.id, status)
								}
							/>
							{isToggling && (
								<Loader className='pointer-events-none absolute h-4 w-4 animate-spin text-muted-foreground' />
							)}
						</div>
						<Badge
							variant={isActive ? 'default' : 'destructive'}
							className='text-[11px] text-white'
						>
							{status}
						</Badge>
					</div>
				);
			},
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 56,
			cell: ({ row }) => (
				<Button
					variant='outline'
					size='icon'
					className='shadow-none'
					onClick={() => options?.onEdit?.(row.original.id)}
				>
					<SquarePen className='h-4 w-4 text-primary' />
				</Button>
			),
		},
	];
}

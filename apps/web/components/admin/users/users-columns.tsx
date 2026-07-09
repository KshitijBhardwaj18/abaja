'use client';

import { ROLES } from '@repo/constants';
import type { UserType } from '@repo/types';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import type { ColumnDef } from '@tanstack/react-table';
import { ShieldCheck } from 'lucide-react';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { UserStatusCell } from './UserStatusCell';

interface UsersColumnsOptions {
	onEdit?: (userId: string) => void;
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
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => <UserStatusCell user={row.original} />,
		},
		{
			id: 'actions',
			header: 'Actions',
			size: 75,
			cell: ({ row }) => (
				<TableActionsMenu
					onEdit={() => options?.onEdit?.(row.original.id)}
					canEdit
					canDelete={false}
				/>
			),
		},
	];
}

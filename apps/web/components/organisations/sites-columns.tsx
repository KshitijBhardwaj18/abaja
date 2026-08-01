'use client';

import { PERMISSIONS } from '@repo/constants';
import type { AuthContextType, SiteType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { SiteStatusCell } from './SiteStatusCell';

const MAX_INLINE_ORGS = 2;

function SiteOrgCell({ site }: { site: SiteType }) {
	const orgs = site.organisations ?? [];
	if (orgs.length === 0) return <span>-</span>;

	const names = orgs.map((o) => o.organisation.name);
	if (names.length <= MAX_INLINE_ORGS) {
		return <span>{names.join(', ')}</span>;
	}

	const visible = names.slice(0, MAX_INLINE_ORGS).join(', ');
	const remaining = names.length - MAX_INLINE_ORGS;

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<span className='cursor-default'>
					{visible}{' '}
					<span className='text-muted-foreground'>+{remaining} more</span>
				</span>
			</TooltipTrigger>
			<TooltipContent className='max-w-xs'>{names.join(', ')}</TooltipContent>
		</Tooltip>
	);
}

interface SitesColumnsOptions {
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getSitesColumns(
	user: AuthContextType,
	options?: SitesColumnsOptions
): ColumnDef<SiteType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ORGANISATIONS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.ORGANISATIONS_DELETE.value
	);

	const columns: ColumnDef<SiteType>[] = [
		{
			id: 'select',
			size: 30,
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
			accessorKey: 'code',
			header: 'Code',
			size: 120,
			cell: ({ row }) => <span className='text-sm'>{row.original.code}</span>,
		},
		{
			accessorKey: 'name',
			header: 'Name',
			size: 280,
			cell: ({ row }) => (
				<span className='font-medium'>{row.original.name}</span>
			),
		},
		{
			id: 'org',
			header: 'Org',
			size: 240,
			cell: ({ row }) => <SiteOrgCell site={row.original} />,
		},
	];

	if (canUpdate) {
		columns.push({
			id: 'status',
			header: 'Status',
			size: 100,
			cell: ({ row }) => (
				<SiteStatusCell id={row.original.id} isActive={row.original.isActive} />
			),
		});
	}

	columns.push({
		id: 'actions',
		header: 'Actions',
		size: 75,
		cell: ({ row }) => (
			<TableActionsMenu
				onView={() => options?.onView?.(row.original.id)}
				onEdit={() => options?.onEdit?.(row.original.id)}
				canEdit={canUpdate}
				onDelete={() => options?.onDelete?.(row.original.id)}
				canDelete={canDelete}
			/>
		),
	});

	return columns;
}

'use client';

import { PERMISSIONS } from '@repo/constants';
import type { ModeOfTransportEnum } from '@repo/enums';
import type { AuthContextType, FreightRequestType } from '@repo/types';
import { Checkbox } from '@repo/ui/components/checkbox';
import { formatDate, hasAnyPermission } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { TableActionsMenu } from '@/components/shared/TableActionsMenu';
import { ShipmentStatusChip } from '../ShipmentStatusChip';
import { MODE_SHORT_LABELS } from './shipment-status-config';

interface ShipmentsColumnsOptions {
	onView?: (id: string) => void;
	onEdit?: (id: string) => void;
	onDelete?: (id: string) => void;
}

export function getShipmentsColumns(
	user: AuthContextType,
	options?: ShipmentsColumnsOptions
): ColumnDef<FreightRequestType>[] {
	const canUpdate = hasAnyPermission(
		user.permissions,
		PERMISSIONS.SHIPMENTS_UPDATE.value
	);
	const canDelete = hasAnyPermission(
		user.permissions,
		PERMISSIONS.SHIPMENTS_DELETE.value
	);

	const columns: ColumnDef<FreightRequestType>[] = [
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
			accessorKey: 'requestNumber',
			header: 'RFQ No',
			size: 160,
			cell: ({ row }) => (
				<span className='font-mono text-[13px]'>
					{row.original.requestNumber}
				</span>
			),
		},
		{
			id: 'poNumber',
			header: 'Source PO',
			size: 180,
			cell: ({ row }) => {
				const po = (
					row.original as FreightRequestType & {
						purchaseOrder?: { poNumber?: string };
					}
				).purchaseOrder;
				return (
					<span className='text-[13px] text-muted-foreground'>
						{po?.poNumber ?? '-'}
					</span>
				);
			},
		},
		{
			accessorKey: 'modeOfTransport',
			header: 'Mode',
			size: 100,
			cell: ({ row }) => {
				const mode = row.original.modeOfTransport as ModeOfTransportEnum;
				return (
					<span className='text-[13px]'>{MODE_SHORT_LABELS[mode] ?? mode}</span>
				);
			},
		},
		{
			id: 'route',
			header: 'Route',
			size: 200,
			cell: ({ row }) => {
				const origin = row.original.pol || row.original.originCity || '-';
				const destination =
					row.original.pod || row.original.destinationCity || '-';
				return (
					<span className='text-[13px] text-muted-foreground'>
						{origin} → {destination}
					</span>
				);
			},
		},
		{
			id: 'needBy',
			header: 'Need-by',
			size: 120,
			cell: ({ row }) => {
				const d = row.original.needByDate;
				if (!d) {
					return <span className='text-[13px] text-muted-foreground'>-</span>;
				}
				return (
					<span className='text-[13px] text-muted-foreground'>
						{formatDate(d) ?? '—'}
					</span>
				);
			},
		},
		{
			accessorKey: 'status',
			header: 'Status',
			size: 180,
			cell: ({ row }) => <ShipmentStatusChip status={row.original.status} />,
		},
	];

	if (canUpdate || canDelete) {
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
	}

	return columns;
}

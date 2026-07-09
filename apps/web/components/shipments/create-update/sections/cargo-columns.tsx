'use client';

import { PACKAGE_TYPE_OPTIONS } from '@repo/constants';
import type { CargoRow } from '@repo/types';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { computeVolumeCbm, computeVolumeWeight } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface CargoColumnOptions {
	onUpdate: (
		index: number,
		field: string,
		value: string | number | null
	) => void;
	uomOptions: SearchableSelectOption[];
}

export function getCargoColumns({
	onUpdate,
	uomOptions,
}: CargoColumnOptions): ColumnDef<CargoRow>[] {
	return [
		{
			id: 'description',
			header: 'Description',
			size: 200,
			cell: ({ row }) => (
				<div className='space-y-1'>
					<Input
						value={row.original.description}
						onChange={(e) => onUpdate(row.index, 'description', e.target.value)}
					/>
					<div className='flex items-center gap-1'>
						<Input
							type='number'
							placeholder='L'
							value={row.original.lengthCm ?? ''}
							onChange={(e) =>
								onUpdate(
									row.index,
									'lengthCm',
									e.target.value ? Number.parseFloat(e.target.value) : null
								)
							}
							className='w-16 text-xs'
						/>
						<span className='text-muted-foreground text-xs'>×</span>
						<Input
							type='number'
							placeholder='B'
							value={row.original.breadthCm ?? ''}
							onChange={(e) =>
								onUpdate(
									row.index,
									'breadthCm',
									e.target.value ? Number.parseFloat(e.target.value) : null
								)
							}
							className='w-16 text-xs'
						/>
						<span className='text-muted-foreground text-xs'>×</span>
						<Input
							type='number'
							placeholder='H'
							value={row.original.heightCm ?? ''}
							onChange={(e) =>
								onUpdate(
									row.index,
									'heightCm',
									e.target.value ? Number.parseFloat(e.target.value) : null
								)
							}
							className='w-16 text-xs'
						/>
						<span className='text-muted-foreground text-xs'>cm</span>
					</div>
				</div>
			),
		},
		{
			id: 'hsCode',
			header: 'HS code',
			size: 100,
			cell: ({ row }) => (
				<Input
					value={row.original.hsCode || ''}
					disabled
					className='bg-muted/50'
				/>
			),
		},
		{
			id: 'quantity',
			header: () => <span className='text-right block'>Qty</span>,
			size: 80,
			cell: ({ row }) => (
				<Input
					type='number'
					value={row.original.quantity}
					onChange={(e) =>
						onUpdate(
							row.index,
							'quantity',
							Number.parseFloat(e.target.value) || 0
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'uom',
			header: 'UoM',
			size: 100,
			cell: ({ row }) => (
				<SearchableSelect
					options={uomOptions}
					value={row.original.uom || ''}
					onChange={(v) => onUpdate(row.index, 'uom', v)}
					placeholder='UoM'
					searchPlaceholder='Search...'
				/>
			),
		},
		{
			id: 'packages',
			header: () => <span className='text-right block'>Packages</span>,
			size: 90,
			cell: ({ row }) => (
				<Input
					type='number'
					value={row.original.packages ?? ''}
					onChange={(e) =>
						onUpdate(
							row.index,
							'packages',
							e.target.value ? Number.parseInt(e.target.value, 10) : null
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'packageType',
			header: 'Package type',
			size: 130,
			cell: ({ row }) => (
				<Select
					value={row.original.packageType ?? ''}
					onValueChange={(v) => onUpdate(row.index, 'packageType', v)}
				>
					<SelectTrigger className='w-full'>
						<SelectValue placeholder='Select...' />
					</SelectTrigger>
					<SelectContent>
						{PACKAGE_TYPE_OPTIONS.map((opt) => (
							<SelectItem key={opt.value} value={opt.value}>
								{opt.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			),
		},
		{
			id: 'grossWeightKg',
			header: () => <span className='text-right block'>Gross wt (kg)</span>,
			size: 110,
			cell: ({ row }) => (
				<Input
					type='number'
					step='0.01'
					value={row.original.grossWeightKg ?? ''}
					onChange={(e) =>
						onUpdate(
							row.index,
							'grossWeightKg',
							e.target.value ? Number.parseFloat(e.target.value) : null
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'netWeightKg',
			header: () => <span className='text-right block'>Net wt (kg)</span>,
			size: 110,
			cell: ({ row }) => (
				<Input
					type='number'
					step='0.01'
					value={row.original.netWeightKg ?? ''}
					onChange={(e) =>
						onUpdate(
							row.index,
							'netWeightKg',
							e.target.value ? Number.parseFloat(e.target.value) : null
						)
					}
					className='text-right'
				/>
			),
		},
		{
			id: 'volumeCbm',
			header: () => <span className='text-right block'>Volume (CBM)</span>,
			size: 120,
			cell: ({ row }) => {
				const vol = computeVolumeCbm(row.original);
				return (
					<span className='text-right block text-sm tabular-nums'>
						{vol !== null ? vol.toFixed(3) : '—'}
					</span>
				);
			},
		},
		{
			id: 'volumeWeightKg',
			header: () => <span className='text-right block'>Vol. wt (kg)</span>,
			size: 100,
			cell: ({ row }) => {
				const vw = computeVolumeWeight(row.original);
				return (
					<span className='text-right block text-sm tabular-nums'>
						{vw !== null ? vw.toFixed(1) : '—'}
					</span>
				);
			},
		},
	];
}

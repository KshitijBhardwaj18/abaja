'use client';

import type { CargoRow, CreateFreightRequestInput } from '@repo/types';
import { Card, CardHeader, CardTitle } from '@repo/ui/components/card';
import { computeVolumeCbm, computeVolumeWeight } from '@repo/utils';
import { Package } from 'lucide-react';
import { useCallback, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { PaginatedTable } from '@/components/paginated-table';
import { useAllUomsQuery } from '@/queries';
import { getCargoColumns } from './cargo-columns';
import { fromCargoRows, toCargoRows } from './cargo-helpers';

interface CargoSectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
}

export function CargoSection({ form }: CargoSectionProps) {
	const { data: uoms = [] } = useAllUomsQuery();
	const uomOptions = useMemo(
		() =>
			uoms.map((u) => ({
				value: u.uom,
				label: `${u.uom} · ${u.uomDesc}`,
			})),
		[uoms]
	);

	const watchedItems = form.watch('cargoItems');
	const rows = useMemo(() => toCargoRows(watchedItems), [watchedItems]);

	const updateRow = useCallback(
		(index: number, field: string, value: string | number | null) => {
			const current = toCargoRows(form.getValues('cargoItems'));
			const existing = current[index];
			if (!existing) return;
			current[index] = { ...existing, [field]: value } as CargoRow;
			form.setValue('cargoItems', fromCargoRows(current), {
				shouldDirty: true,
			});
		},
		[form]
	);

	const columns = useMemo(
		() => getCargoColumns({ onUpdate: updateRow, uomOptions }),
		[updateRow, uomOptions]
	);

	const totals = useMemo(() => {
		let packages = 0;
		let gross = 0;
		let net = 0;
		let volume = 0;
		let volWeight = 0;

		for (const r of rows) {
			packages += r.packages ?? 0;
			gross += r.grossWeightKg ?? 0;
			net += r.netWeightKg ?? 0;
			const v = computeVolumeCbm(r);
			if (v !== null) volume += v;
			const vw = computeVolumeWeight(r);
			if (vw !== null) volWeight += vw;
		}

		const chargeable = Math.max(gross, volWeight);

		return { packages, gross, net, volume, chargeable };
	}, [rows]);

	return (
		<Card className='overflow-hidden shadow-none p-0 gap-0'>
			<div className='space-y-2'>
				<PaginatedTable
					data={rows}
					columns={columns}
					isLoading={false}
					page={1}
					totalCount={rows.length}
					pageSize={rows.length || 10}
					onPageChange={() => {}}
					emptyMessage='No cargo items.'
					stickyLastColumn={false}
					hidePagination
					cellClassName='align-top'
					toolbar={
						<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
							<CardTitle className='flex items-center gap-2 text-base'>
								<Package className='size-5 text-primary' />
								Cargo details
							</CardTitle>
						</CardHeader>
					}
				/>

				{rows.length > 0 && (
					<div className='flex items-center gap-6 px-4 py-2 text-sm text-muted-foreground'>
						<span>
							Packages{' '}
							<span className='font-medium text-foreground'>
								{totals.packages}
							</span>
						</span>
						<span>
							Gross{' '}
							<span className='font-medium text-foreground'>
								{totals.gross.toFixed(2)} kg
							</span>
						</span>
						<span>
							Net{' '}
							<span className='font-medium text-foreground'>
								{totals.net.toFixed(2)} kg
							</span>
						</span>
						<span>
							Volume{' '}
							<span className='font-medium text-foreground'>
								{totals.volume.toFixed(3)} CBM
							</span>
						</span>
						<span>
							Chargeable{' '}
							<span className='font-medium text-foreground'>
								{totals.chargeable.toFixed(2)} kg
							</span>
						</span>
					</div>
				)}

				{form.formState.errors.cargoItems && (
					<p className='text-sm text-destructive px-4'>
						{Array.isArray(form.formState.errors.cargoItems)
							? 'Please fill in all required cargo item fields (description, quantity).'
							: (form.formState.errors.cargoItems.message as string)}
					</p>
				)}
			</div>
		</Card>
	);
}

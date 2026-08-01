'use client';

import type { DailyContractItemType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { PaginatedTable } from '@/components/paginated-table';
import { useDailyContractQuery } from '@/queries';
import { getDailyContractItemColumns } from './daily-contract-item-columns';
import { VehiclesModal } from './VehiclesModal';

interface DailyContractDetailsTabProps {
	dailyContractId: string;
}

export function DailyContractDetailsTab({
	dailyContractId,
}: DailyContractDetailsTabProps) {
	const { data: dc, isLoading } = useDailyContractQuery(dailyContractId);
	const [vehicleItem, setVehicleItem] = useState<DailyContractItemType | null>(
		null
	);

	const itemColumns = useMemo(
		() => getDailyContractItemColumns(setVehicleItem),
		[]
	);

	if (isLoading || !dc) {
		return (
			<div className='flex items-center justify-center py-20'>
				<GlobalLoading />
			</div>
		);
	}

	const itemsCount = dc.items?.length ?? 0;

	return (
		<div className='space-y-4 pt-2'>
			<PaginatedTable
				data={dc.items ?? []}
				columns={itemColumns}
				isLoading={false}
				page={1}
				totalCount={itemsCount}
				pageSize={itemsCount || 1}
				onPageChange={() => {}}
				emptyMessage='No items logged yet.'
				hidePagination
				stickyLastColumn={false}
				toolbar={
					<div className='px-4 py-3'>
						<h3 className='text-sm font-semibold'>Items ({itemsCount})</h3>
					</div>
				}
			/>

			{dc.termsAndConditions && dc.termsAndConditions.length > 0 && (
				<Card className='rounded-2xl p-5 gap-0 shadow-none'>
					<h3 className='text-sm font-semibold mb-3'>Terms & Conditions</h3>
					<ol className='list-decimal list-inside space-y-1.5'>
						{dc.termsAndConditions.map((term, idx) => (
							<li key={`term-${idx}`} className='text-sm text-muted-foreground'>
								{term}
							</li>
						))}
					</ol>
				</Card>
			)}

			<VehiclesModal
				item={vehicleItem}
				open={!!vehicleItem}
				onOpenChange={(open) => {
					if (!open) setVehicleItem(null);
				}}
			/>
		</div>
	);
}

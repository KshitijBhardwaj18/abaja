'use client';

import type { ShipmentWithRelations } from '@repo/types';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getCargoViewColumns } from './cargo-view-columns';
import { ShipmentRequestViewToolbar } from './ShipmentRequestViewToolbar';

interface ShipmentRequestViewProps {
	shipment: ShipmentWithRelations;
	onEdit: () => void;
}

export function ShipmentRequestView({
	shipment,
	onEdit,
}: ShipmentRequestViewProps) {
	const cargoItems = shipment.cargoItems ?? [];
	const columns = useMemo(() => getCargoViewColumns(), []);

	return (
		<div className='space-y-4 pt-4'>
			<PaginatedTable
				data={cargoItems}
				columns={columns}
				isLoading={false}
				page={1}
				totalCount={cargoItems.length}
				pageSize={cargoItems.length || 1}
				onPageChange={() => {}}
				emptyMessage='No line items'
				hidePagination
				stickyLastColumn={false}
				toolbar={
					<ShipmentRequestViewToolbar
						shipment={shipment}
						cargoCount={cargoItems.length}
						onEdit={onEdit}
					/>
				}
			/>
		</div>
	);
}

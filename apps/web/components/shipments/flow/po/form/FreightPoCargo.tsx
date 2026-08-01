'use client';

import type { FreightPoDetailType } from '@repo/types';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getFreightPoCargoColumns } from './freight-po-cargo-columns';

interface FreightPoCargoProps {
	po: FreightPoDetailType;
}

export function FreightPoCargo({ po }: FreightPoCargoProps) {
	const items = po.items ?? [];
	const columns = useMemo(() => getFreightPoCargoColumns(), []);

	return (
		<PaginatedTable
			data={items}
			columns={columns}
			isLoading={false}
			page={1}
			totalCount={items.length}
			pageSize={items.length || 1}
			onPageChange={() => {}}
			emptyMessage='No cargo items'
			hidePagination
			stickyLastColumn={false}
			toolbar={
				<div className='px-4 py-3'>
					<h3 className='text-sm font-semibold'>
						Cargo covered ({items.length})
					</h3>
				</div>
			}
		/>
	);
}

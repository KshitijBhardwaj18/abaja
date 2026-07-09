'use client';

import type { DesignationType } from '@repo/types';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { getDesignationsColumns } from './designations-columns';

interface DesignationsTableProps {
	data: DesignationType[];
	isLoading: boolean;
	page: number;
	totalCount: number;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange?: (pageSize: number) => void;
	onEdit?: (designationId: string) => void;
}

export function DesignationsTable({
	data,
	isLoading,
	page,
	totalCount,
	pageSize,
	onPageChange,
	onPageSizeChange,
	onEdit,
}: DesignationsTableProps) {
	const columns = useMemo(() => getDesignationsColumns({ onEdit }), [onEdit]);

	return (
		<PaginatedTable
			data={data}
			columns={columns}
			isLoading={isLoading}
			page={page}
			totalCount={totalCount}
			pageSize={pageSize}
			onPageChange={onPageChange}
			onPageSizeChange={onPageSizeChange}
			emptyMessage='No designations found.'
		/>
	);
}

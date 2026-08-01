'use client';

import { Button } from '@repo/ui/components/button';
import type { RowSelectionState } from '@tanstack/react-table';
import { Download, Plus } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import LoadingButton from '@/components/general/LoadingButton';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { SelectionIndicator } from '@/components/shared/selection-indicator';
import {
	useAllSuppliersQuery,
	useDeleteInvoiceMutation,
	useInvoicesQuery,
} from '@/queries';
import type { DateRange } from '../requests/date-range-filter';
import { BillingFilters } from './billing-filters';
import { BillingTable } from './billing-table';

export function BillingComponent() {
	const router = useRouter();
	const searchParams = useSearchParams();

	const updateParams = (
		updates: Record<string, string | string[] | undefined>
	) => {
		const params = new URLSearchParams(searchParams.toString());
		for (const [key, value] of Object.entries(updates)) {
			const isEmpty =
				value === undefined ||
				value === '' ||
				(Array.isArray(value) && value.length === 0);
			if (isEmpty) {
				params.delete(key);
			} else {
				params.set(key, Array.isArray(value) ? value.join(',') : value);
			}
		}
		router.replace(`?${params.toString()}`, { scroll: false });
	};
	const getArrayParam = (key: string) => {
		const v = searchParams.get(key);
		return v ? v.split(',') : [];
	};

	const page = Number(searchParams.get('page') ?? '1') || 1;
	const setPage = (value: number) =>
		updateParams({ page: value <= 1 ? undefined : String(value) });
	const [pageSize, setPageSize] = useState(10);
	const statusFilter = getArrayParam('status');
	const supplierFilter = getArrayParam('supplier');
	const dateRange: DateRange = {
		from: searchParams.get('dateFrom') ?? '',
		to: searchParams.get('dateTo') ?? '',
	};
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
	const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);
	const [deleteId, setDeleteId] = useState<string | null>(null);

	const [search, setSearch] = useState(() => searchParams.get('search') ?? '');
	const [debouncedSearch] = useDebounce(search, 400);

	const { data: suppliers } = useAllSuppliersQuery();
	const supplierOptions = (suppliers ?? []).map((s) => ({
		value: s.id,
		label: s.name,
	}));

	const { data, isLoading } = useInvoicesQuery({
		page,
		limit: pageSize,
		status: statusFilter.length > 0 ? statusFilter : undefined,
		supplierId: supplierFilter.length > 0 ? supplierFilter : undefined,
		dateFrom: dateRange.from || undefined,
		dateTo: dateRange.to || undefined,
		search: debouncedSearch.trim() || undefined,
	});

	const deleteMutation = useDeleteInvoiceMutation();

	const invoices = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const handleConfirmDelete = () => {
		if (deleteId) {
			deleteMutation.mutate(deleteId, { onSettled: () => setDeleteId(null) });
		}
	};

	return (
		<>
			<PageHeader breadcrumbs={['Procurement', 'Billing']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Billing'
					description='Supplier invoices per purchase order - payments, due dates and status.'
					actions={
						<div className='flex items-center gap-2'>
							<LoadingButton
								variant='outline'
								isLoading={false}
								disabled={false}
								onClick={() => {}}
							>
								<Download className='size-4 mr-1.5' />
								Export CSV
							</LoadingButton>
							<Button
								className='text-white'
								onClick={() => router.push('/billing/new')}
							>
								<Plus className='size-4 mr-1.5' />
								New Invoice
							</Button>
						</div>
					}
				/>

				<div className='space-y-3'>
					<div className='flex items-center'>
						<BillingFilters
							search={search}
							onSearchChange={setSearch}
							statusFilter={statusFilter}
							onStatusFilterChange={(v) =>
								updateParams({ status: v, page: undefined })
							}
							supplierFilter={supplierFilter}
							onSupplierFilterChange={(v) =>
								updateParams({ supplier: v, page: undefined })
							}
							supplierOptions={supplierOptions}
							dateRange={dateRange}
							onDateRangeChange={(v) =>
								updateParams({
									dateFrom: v.from || undefined,
									dateTo: v.to || undefined,
									page: undefined,
								})
							}
							onClear={() => {
								setSearch('');
								updateParams({
									search: undefined,
									status: undefined,
									supplier: undefined,
									dateFrom: undefined,
									dateTo: undefined,
									page: undefined,
								});
							}}
						/>
						<SelectionIndicator
							count={selectedIds.length}
							onClear={() => setRowSelection({})}
						/>
					</div>

					<BillingTable
						data={invoices}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={pageSize}
						onPageChange={setPage}
						onPageSizeChange={setPageSize}
						onEdit={(id) => router.push(`/billing/edit/${id}`)}
						onDelete={(id) => setDeleteId(id)}
						rowSelection={rowSelection}
						onRowSelectionChange={setRowSelection}
					/>
				</div>
			</div>

			<ConfirmDialog
				open={!!deleteId}
				onOpenChange={(open) => {
					if (!open) setDeleteId(null);
				}}
				title='Delete invoice'
				description='Are you sure you want to delete this supplier invoice? This action cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={deleteMutation.isPending}
				onConfirm={handleConfirmDelete}
			/>
		</>
	);
}

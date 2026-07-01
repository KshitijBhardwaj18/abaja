'use client';

import { Button } from '@repo/ui/components/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useDebounce } from 'use-debounce';
import { PageHeader } from '@/components/page-header';
import { SectionHeader } from '@/components/section-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import {
	useCancelRequisitionMutation,
	useDuplicateRequisitionMutation,
	useRequisitionsQuery,
} from '@/queries';
import { RequestsFilters } from './requests-filters';
import { RequestsTable } from './requests-table';

const PAGE_SIZE = 10;

export function RequestsComponent() {
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState('');
	const [statusFilter, setStatusFilter] = useState('ALL');
	const [withdrawId, setWithdrawId] = useState<string | null>(null);
	const [duplicateId, setDuplicateId] = useState<string | null>(null);

	const [debouncedSearch] = useDebounce(search, 400);

	const { data, isLoading } = useRequisitionsQuery({
		page,
		limit: PAGE_SIZE,
		status: statusFilter !== 'ALL' ? statusFilter : undefined,
		search: debouncedSearch.trim() || undefined,
	});

	const cancelMutation = useCancelRequisitionMutation();
	const duplicateMutation = useDuplicateRequisitionMutation();

	const items = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const handleConfirmWithdraw = () => {
		if (withdrawId) {
			cancelMutation.mutate(withdrawId, {
				onSettled: () => setWithdrawId(null),
			});
		}
	};

	const handleConfirmDuplicate = () => {
		if (duplicateId) {
			duplicateMutation.mutate(duplicateId, {
				onSettled: () => setDuplicateId(null),
			});
		}
	};

	return (
		<>
			<PageHeader breadcrumbs={['Procurement', 'Requests']} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-4'>
				<SectionHeader
					title='Requests'
					description='Procurement requests from raise through to purchase order — one request, every stage.'
					actions={
						<Button asChild className='text-white'>
							<Link href='/requests/new'>
								<Plus className='size-4 mr-1.5' />
								New request
							</Link>
						</Button>
					}
				/>

				<div className='space-y-3'>
					<RequestsFilters
						search={search}
						onSearchChange={(v) => {
							setSearch(v);
							setPage(1);
						}}
						statusFilter={statusFilter}
						onStatusFilterChange={(v) => {
							setStatusFilter(v);
							setPage(1);
						}}
					/>

					<RequestsTable
						data={items}
						isLoading={isLoading}
						page={page}
						totalCount={totalCount}
						pageSize={PAGE_SIZE}
						onPageChange={setPage}
						onWithdraw={(id) => setWithdrawId(id)}
						onDuplicate={(id) => setDuplicateId(id)}
					/>
				</div>
			</div>

			<ConfirmDialog
				open={!!duplicateId}
				onOpenChange={(open) => {
					if (!open) setDuplicateId(null);
				}}
				title='Duplicate request'
				description='Are you sure you want to duplicate this request? A new draft will be created with the same details.'
				confirmLabel='Duplicate'
				isPending={duplicateMutation.isPending}
				onConfirm={handleConfirmDuplicate}
			/>

			<ConfirmDialog
				open={!!withdrawId}
				onOpenChange={(open) => {
					if (!open) setWithdrawId(null);
				}}
				title='Withdraw request'
				description='Are you sure you want to withdraw this request? This action cannot be undone.'
				confirmLabel='Withdraw'
				confirmVariant='destructive'
				isPending={cancelMutation.isPending}
				onConfirm={handleConfirmWithdraw}
			/>
		</>
	);
}

'use client';

import { PERMISSIONS } from '@repo/constants';
import type { CashPurchaseItemType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { formatCurrency, formatDate } from '@repo/utils';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowLeft, Inbox, Pencil } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo } from 'react';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { PaginatedTable } from '@/components/paginated-table';
import { DetailField } from '@/components/shared/detail-field';
import { useCashPurchaseQuery } from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { CashPurchaseAuditTrail } from './CashPurchaseAuditTrail';

export function ViewCashPurchaseComponent() {
	const router = useRouter();
	const { id } = useParams<{ id: string }>();
	const { data: cp, isLoading } = useCashPurchaseQuery(id);

	const itemColumns = useMemo<ColumnDef<CashPurchaseItemType>[]>(
		() => [
			{
				id: 'srNo',
				header: 'SR No',
				size: 60,
				cell: ({ row }) => (
					<span className='text-muted-foreground'>{row.index + 1}</span>
				),
			},
			{
				id: 'item',
				header: 'Item',
				cell: ({ row }) => row.original.item?.name ?? '—',
			},
			{
				id: 'quantity',
				header: 'Quantity',
				size: 140,
				cell: ({ row }) =>
					`${Number(row.original.quantity).toLocaleString()} ${row.original.uom}`,
			},
			{
				id: 'amount',
				header: 'Amount (OMR)',
				size: 160,
				cell: ({ row }) => formatCurrency(Number(row.original.amount)),
			},
		],
		[]
	);

	if (isLoading) {
		return (
			<>
				<PageHeader breadcrumbs={['Cash Purchases', 'View']} />
				<div className='flex items-center justify-center py-20'>
					<GlobalLoading />
				</div>
			</>
		);
	}

	if (!cp) {
		return (
			<>
				<PageHeader breadcrumbs={['Cash Purchases', 'View']} />
				<div className='flex items-center justify-center py-20'>
					<p className='text-muted-foreground'>Cash purchase not found.</p>
				</div>
			</>
		);
	}

	const totalAmount = Number(cp.totalAmount);
	const itemsCount = cp.items?.length ?? 0;

	return (
		<>
			<PageHeader breadcrumbs={['Cash Purchases', 'View']} />
			<div className='flex-1 min-w-0 overflow-y-auto pb-6 space-y-4'>
				<div className='px-6 pt-4'>
					<Button
						variant='ghost'
						size='sm'
						className='gap-1.5 text-muted-foreground'
						onClick={() => router.push('/cash-purchases')}
					>
						<ArrowLeft className='size-4' />
						Cash purchases
					</Button>
				</div>

				{/* Summary card */}
				<Card className='rounded-2xl mx-6 p-5 gap-0 shadow-none'>
					<div className='flex items-start justify-between mb-4'>
						<div>
							<h1 className='text-xl font-bold font-mono'>{cp.cpNumber}</h1>
							<p className='text-sm text-muted-foreground mt-0.5'>
								Logged {formatDate(cp.loggedOnDate) ?? '—'}
								{cp.handler ? ` · ${cp.handler.name}` : ''}
							</p>
						</div>
						<div className='flex items-center gap-2'>
							<CashPurchaseAuditTrail id={id} cpNumber={cp.cpNumber} />
							<Button variant='outline' size='sm' asChild>
								<Link href='/inbox'>
									<Inbox className='size-4 mr-1.5' />
									Inbox
								</Link>
							</Button>
							<RoleWrapper
								permissions={[PERMISSIONS.CASH_PURCHASES_UPDATE.value]}
							>
								<Button
									variant='outline'
									size='sm'
									onClick={() => router.push(`/cash-purchases/edit/${id}`)}
								>
									<Pencil className='size-4 mr-1.5' />
									Edit
								</Button>
							</RoleWrapper>
						</div>
					</div>

					<div className='grid grid-cols-4 gap-x-6 gap-y-4'>
						<DetailField
							uppercase
							label='Total Amount Spent'
							value={formatCurrency(totalAmount)}
						/>
						<DetailField uppercase label='Items' value={String(itemsCount)} />
						<DetailField
							uppercase
							label='Supplier / Vendor'
							value={cp.supplier?.name}
						/>
						<DetailField uppercase label='Category' value={cp.category?.name} />
						<DetailField
							uppercase
							label='Organisation'
							value={cp.organisation?.name}
						/>
						<DetailField uppercase label='Site' value={cp.site?.name} />
						<DetailField uppercase label='Handler' value={cp.handler?.name} />
						<DetailField
							uppercase
							label='Purchased On Behalf Of'
							value={cp.logOnBehalfOf?.name}
						/>
						<DetailField
							uppercase
							label='Linked Requisition'
							value={cp.requisition?.requisitionNumber}
							onClick={() => router.push(`/requests/${cp.requisitionId}`)}
						/>
						<DetailField
							uppercase
							label='Receipt / Voucher No.'
							value={cp.receiptNumber}
						/>
						<DetailField
							uppercase
							label='Purchase Date'
							value={formatDate(cp.purchaseDate)}
						/>
						<DetailField
							uppercase
							label='Logged On'
							value={formatDate(cp.loggedOnDate)}
						/>
					</div>
				</Card>

				{/* Items table */}
				<div className='px-6'>
					<PaginatedTable
						data={cp.items ?? []}
						columns={itemColumns}
						isLoading={false}
						page={1}
						totalCount={itemsCount}
						pageSize={itemsCount || 1}
						onPageChange={() => {}}
						emptyMessage='No items.'
						hidePagination
						stickyLastColumn={false}
						toolbar={
							<div className='px-4 py-3'>
								<h3 className='text-sm font-semibold'>Items ({itemsCount})</h3>
							</div>
						}
					/>
				</div>

				{/* Receipt & notes */}
				<Card className='rounded-2xl mx-6 p-5 gap-0 shadow-none'>
					<h3 className='text-sm font-semibold mb-3'>Receipt & notes</h3>
					<div className='space-y-3'>
						<div>
							<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
								Notes
							</p>
							<p className='text-sm mt-0.5'>{cp.notes || '—'}</p>
						</div>
						<div>
							<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
								Receipt
							</p>
							{cp.receiptUrl ? (
								<a
									href={cp.receiptUrl}
									target='_blank'
									rel='noopener noreferrer'
									className='text-sm text-primary hover:underline mt-0.5 inline-block'
								>
									View receipt
								</a>
							) : (
								<p className='text-sm text-muted-foreground mt-0.5'>
									Not added yet.
								</p>
							)}
						</div>
					</div>
				</Card>
			</div>
		</>
	);
}

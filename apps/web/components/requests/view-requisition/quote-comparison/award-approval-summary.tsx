'use client';

import { AwardedStatusEnum } from '@repo/enums';
import type { QuoteComparisonType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Check, X } from 'lucide-react';

interface AwardApprovalSummaryProps {
	lineItems: QuoteComparisonType['lineItems'];
	suppliers: QuoteComparisonType['suppliers'];
	onApprove: (lineItemId: string) => void;
	onReject: (lineItemId: string) => void;
	isPending: boolean;
	isReadOnly?: boolean;
}

export function AwardApprovalSummary({
	lineItems,
	suppliers,
	onApprove,
	onReject,
	isPending,
	isReadOnly = false,
}: AwardApprovalSummaryProps) {
	const awarded = lineItems.filter((l) => l.rewardedSupplierId !== null);
	if (awarded.length === 0) return null;

	const approvedCount = awarded.filter(
		(l) => l.awardedStatus === AwardedStatusEnum.APPROVED
	).length;
	const pendingCount = awarded.filter(
		(l) => l.awardedStatus === AwardedStatusEnum.PENDING
	).length;

	const subtitle =
		pendingCount > 0
			? `${approvedCount} of ${awarded.length} awarded item${awarded.length > 1 ? 's' : ''} approved. Awaiting Purchase Head approval.`
			: `${approvedCount} of ${awarded.length} awarded item${awarded.length > 1 ? 's' : ''} approved.`;

	return (
		<Card className='rounded-2xl shadow-none gap-0 py-0 overflow-hidden border-green-200 dark:border-green-800 bg-green-50/60 dark:bg-green-950/40'>
			<div className='px-4 py-3 border-b border-green-200 dark:border-green-800'>
				<h3 className='text-sm font-semibold'>Award approval — per item</h3>
				<p className='text-xs text-muted-foreground mt-0.5'>{subtitle}</p>
			</div>
			<div className='divide-y divide-green-200 dark:divide-green-800'>
				{awarded.map((item) => {
					const supplier = suppliers.find(
						(s) => s.id === item.rewardedSupplierId
					);
					const si = item.supplierItems.find(
						(i) => i.rfqSupplierId === item.rewardedSupplierId
					);
					const isPendingItem =
						item.awardedStatus === AwardedStatusEnum.PENDING;
					const isApprovedItem =
						item.awardedStatus === AwardedStatusEnum.APPROVED;

					return (
						<div
							key={item.id}
							className='flex items-center justify-between px-4 py-3 gap-4'
						>
							<div className='min-w-0'>
								<p className='text-sm font-medium truncate'>{item.itemName}</p>
								<p className='text-xs text-muted-foreground mt-0.5'>
									{supplier?.supplierName ?? '—'}
									{si?.unitPrice
										? ` · ${supplier?.currency ?? ''} ${Number(si.unitPrice).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`
										: ''}
								</p>
							</div>
							<div className='flex items-center gap-2 shrink-0'>
								{isApprovedItem && (
									<span className='inline-flex items-center gap-1 text-xs font-semibold text-green-600 dark:text-green-400'>
										<Check className='size-3.5' /> Approved
									</span>
								)}
								{isPendingItem && (
									<>
										<span className='text-xs text-muted-foreground font-medium'>
											Awaiting Purchase Head
										</span>
										{!isReadOnly && (
											<>
												<Button
													size='sm'
													variant='outline'
													className='h-7 text-xs border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950'
													disabled={isPending}
													onClick={() => onReject(item.id)}
												>
													<X className='size-3 mr-1' />
													Reject
												</Button>
												<Button
													size='sm'
													className='h-7 text-xs bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white'
													disabled={isPending}
													onClick={() => onApprove(item.id)}
												>
													<Check className='size-3 mr-1' />
													Approve
												</Button>
											</>
										)}
									</>
								)}
							</div>
						</div>
					);
				})}
			</div>
		</Card>
	);
}

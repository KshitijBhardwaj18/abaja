'use client';

import { PERMISSIONS } from '@repo/constants/dist';
import { ItemStatusEnum, ItemTypeEnum } from '@repo/enums';
import type { ItemType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useApproveItemMutation, useRejectItemMutation } from '@/queries';
import RoleWrapper from '../RoleWrapper';
import { DetailField } from './detail-field';
import { ITEM_STATUS_CONFIG } from './item-status-config';

interface ItemServiceViewPageProps {
	variant: ItemTypeEnum;
	item?: ItemType | null;
	isLoading?: boolean;
}

export function ItemServiceViewPage({
	variant,
	item,
	isLoading,
}: ItemServiceViewPageProps) {
	const isItem = variant === ItemTypeEnum.ITEM;
	const label = isItem ? 'Item' : 'Service';
	const breadcrumbLabel = isItem ? 'Item Master' : 'Service Master';

	const status = item
		? ITEM_STATUS_CONFIG[item.status as ItemStatusEnum]
		: null;
	const isPending = item?.status === ItemStatusEnum.PENDING_APPROVAL;

	const approveMutation = useApproveItemMutation();
	const rejectMutation = useRejectItemMutation();

	const [showApproveDialog, setShowApproveDialog] = useState(false);
	const [showRejectDialog, setShowRejectDialog] = useState(false);

	const handleApprove = () => {
		if (!item) return;
		approveMutation.mutate(item.id, {
			onSuccess: () => setShowApproveDialog(false),
		});
	};

	const handleReject = (reason?: string) => {
		if (!item || !reason) return;
		rejectMutation.mutate(
			{ id: item.id, reason },
			{ onSuccess: () => setShowRejectDialog(false) }
		);
	};

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', breadcrumbLabel, `View ${label}`]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title={item?.name ?? `View ${label}`}
					subtitle={item?.code ?? ''}
					actions={
						isPending ? (
							<div className='flex items-center gap-2'>
								<RoleWrapper permissions={[PERMISSIONS.ITEMS_APPROVE.value]}>
									<Button
										onClick={() => setShowApproveDialog(true)}
										className='text-white'
									>
										<CheckCircle2 className='size-4 mr-1.5' />
										Approve
									</Button>
								</RoleWrapper>
								<RoleWrapper permissions={[PERMISSIONS.ITEMS_REJECT.value]}>
									<Button
										variant='outline'
										onClick={() => setShowRejectDialog(true)}
									>
										<XCircle className='size-4 mr-1.5' />
										Reject
									</Button>
								</RoleWrapper>
							</div>
						) : undefined
					}
				/>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : item ? (
					<>
						<Card className='rounded-2xl p-4 gap-0 shadow-none'>
							<div className='flex items-start justify-between mb-4'>
								<div>
									<h2 className='text-base font-semibold'>{label} record</h2>
									<p className='text-sm text-muted-foreground'>
										Master fields carried with this {label.toLowerCase()}.
									</p>
								</div>
								{status && (
									<div className='flex items-center gap-1.5'>
										<span
											className={`inline-block size-2 rounded-full ${status.color}`}
										/>
										<span className={`text-sm font-medium ${status.textColor}`}>
											{status.label}
										</span>
									</div>
								)}
							</div>

							<div className='border-t border-border/60 pt-5 space-y-5'>
								<DetailField
									label={`${label} description`}
									value={item.description}
								/>

								<div
									className={
										isItem ? 'grid grid-cols-3 gap-6' : 'grid grid-cols-2 gap-6'
									}
								>
									<DetailField
										label={`${label} code`}
										value={<span className='font-mono'>{item.code}</span>}
									/>
									{isItem && (
										<DetailField
											label='HS code'
											value={
												item.hsCode ? (
													<span className='font-mono'>{item.hsCode}</span>
												) : null
											}
										/>
									)}
									{isItem && (
										<DetailField
											label='Site'
											value={
												item.itemSites?.length > 0
													? item.itemSites.map((s) => s.site.name).join(', ')
													: null
											}
										/>
									)}
								</div>

								<div
									className={
										isItem ? 'grid grid-cols-3 gap-6' : 'grid grid-cols-2 gap-6'
									}
								>
									<DetailField label='Category' value={item.category?.name} />
									<DetailField label='UoM' value={item.uom} />
									{isItem && (
										<DetailField
											label='Requested by'
											value={item.requestedBy?.name}
										/>
									)}
								</div>

								{!isItem && (
									<div className='grid grid-cols-2 gap-6'>
										<DetailField
											label='Requested by'
											value={item.requestedBy?.name}
										/>
									</div>
								)}

								{item.actionedBy && (
									<div
										className={
											isItem
												? 'grid grid-cols-3 gap-6'
												: 'grid grid-cols-2 gap-6'
										}
									>
										<DetailField
											label='Approved / Rejected by'
											value={item.actionedBy.name}
										/>
									</div>
								)}
							</div>
						</Card>

						{item.status === ItemStatusEnum.REJECTED &&
							item.reasonForRejection && (
								<Card className='rounded-2xl p-6 gap-0 shadow-none border-destructive/30'>
									<h2 className='text-base font-semibold text-destructive'>
										Rejection reason
									</h2>
									<p className='text-sm mt-2'>{item.reasonForRejection}</p>
								</Card>
							)}
					</>
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						{label} not found.
					</div>
				)}
			</div>

			<ConfirmDialog
				open={showApproveDialog}
				onOpenChange={setShowApproveDialog}
				title={`Approve ${label.toLowerCase()}`}
				description={`Are you sure you want to approve this ${label.toLowerCase()}?`}
				confirmLabel='Approve'
				isPending={approveMutation.isPending}
				onConfirm={handleApprove}
			/>

			<ConfirmDialog
				open={showRejectDialog}
				onOpenChange={setShowRejectDialog}
				title={`Reject ${label.toLowerCase()}`}
				description={`Please provide a reason for rejecting this ${label.toLowerCase()}.`}
				confirmLabel='Reject'
				confirmVariant='destructive'
				isPending={rejectMutation.isPending}
				onConfirm={handleReject}
				showReasonInput
				reasonPlaceholder='Enter rejection reason...'
			/>
		</>
	);
}

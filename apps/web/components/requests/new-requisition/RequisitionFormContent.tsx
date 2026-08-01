'use client';

import { DesignationNameEnum, ItemTypeEnum } from '@repo/enums';
import type { AttachmentType, CreateRequisitionInput } from '@repo/types';
import { Alert, AlertDescription } from '@repo/ui/components/alert';
import { Card, CardDescription, CardTitle } from '@repo/ui/components/card';
import { Form } from '@repo/ui/components/form';
import { Label } from '@repo/ui/components/label';
import { cn } from '@repo/ui/lib/utils';
import { hasAnyPermission } from '@repo/utils';
import { Package, TriangleAlert, Wrench } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { PageHeader } from '@/components/page-header';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useAuth } from '@/contexts/AuthContext';
import { useAllUsersQuery } from '@/queries';
import { calculateRequisitionProgress } from './requisition-progress';
import { DepartmentScopeSection } from './sections/DepartmentScopeSection';
import { ItemsServicesSection } from './sections/ItemsServicesSection';

interface RequisitionFormContentProps {
	form: UseFormReturn<CreateRequisitionInput>;
	handleSubmit: () => void;
	handleCancel: () => void;
	confirmLeave: () => void;
	showLeaveConfirm: boolean;
	setShowLeaveConfirm: (open: boolean) => void;
	addLine: () => void;
	removeLine: (index: number) => void;
	isEditMode: boolean;
	hasChanges: boolean;
	isPendingSubmit: boolean;
	isAnyPending: boolean;
	requiredPermission: string;
	lineAttachments?: Map<number, AttachmentType[]>;
	removeExistingAttachment?: (attachmentId: string) => void;
}

export function RequisitionFormContent({
	form,
	handleSubmit,
	handleCancel,
	confirmLeave,
	showLeaveConfirm,
	setShowLeaveConfirm,
	addLine,
	removeLine,
	isEditMode,
	hasChanges,
	isPendingSubmit,
	isAnyPending,
	requiredPermission,
	lineAttachments,
	removeExistingAttachment,
}: RequisitionFormContentProps) {
	const { data: usersData } = useAllUsersQuery({
		designation: DesignationNameEnum.REQUESTER,
	});
	const users = usersData ?? [];

	const currentUser = useAuth();

	const hasPermission = hasAnyPermission(
		currentUser?.permissions ?? [],
		requiredPermission
	);

	// Watching the whole form (not just `lines`/`requesterId`/`departmentId`
	// individually) so progress recomputes on every keystroke - RHF's watch()
	// can return the same `lines` array reference across renders even after a
	// nested Controller field changes, which made a useMemo keyed on that
	// reference lag one render behind the actual field update.
	const watchedValues = form.watch();
	const lines = watchedValues.lines;
	const lineType = watchedValues.lineType;
	const requesterId = watchedValues.requesterId;
	const departmentId = watchedValues.departmentId;

	const progress = calculateRequisitionProgress({
		departmentId,
		requesterId,
		lines,
	});

	useEffect(() => {
		if (!isEditMode && currentUser?.id && !form.getValues('requesterId')) {
			form.setValue('requesterId', currentUser.id);
		}
	}, [currentUser?.id, form, isEditMode]);

	const requesterName = useMemo(
		() =>
			users.find((u) => u.id === requesterId)?.name ??
			currentUser?.name ??
			'...',
		[users, requesterId, currentUser?.name]
	);

	const handleTypeSelect = (type: ItemTypeEnum) => {
		if (isEditMode || type === lineType) return;
		form.setValue('lineType', type);
		const current = form.getValues('lines');
		form.setValue(
			'lines',
			current.map((l) => ({ ...l, itemId: '' }))
		);
	};

	return (
		<>
			<UnsavedChangesGuard when={hasChanges} />
			<PageHeader
				breadcrumbs={['Requests', isEditMode ? 'Edit request' : 'New request']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto'>
				<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
					<FormPageHeader
						title={isEditMode ? 'Edit request' : 'New request'}
						subtitle={
							isEditMode
								? `Editing as ${requesterName}`
								: `Raising as ${requesterName}`
						}
						isDirty={hasChanges}
						actions={
							<div className='flex items-center gap-2'>
								{!isEditMode && (
									<LoadingButton
										variant='outline'
										onClick={handleCancel}
										disabled={isAnyPending}
									>
										Cancel
									</LoadingButton>
								)}
								<LoadingButton
									onClick={handleSubmit}
									isLoading={isPendingSubmit}
									disabled={
										isAnyPending ||
										!hasPermission ||
										(isEditMode && !hasChanges) ||
										isPendingSubmit
									}
									className='text-white'
								>
									{isEditMode ? 'Save changes' : 'Submit for approval'}
								</LoadingButton>
							</div>
						}
					/>

					<div className='mt-3'>
						<div className='flex items-center justify-between mb-1.5'>
							<span className='text-xs font-medium text-muted-foreground'>
								Form progress
							</span>
							<span className='text-xs font-medium'>
								{progress.percent}% complete
							</span>
						</div>
						<div className='h-1.5 rounded-full bg-muted overflow-hidden'>
							<div
								className='h-full rounded-full bg-primary transition-all'
								style={{ width: `${progress.percent}%` }}
							/>
						</div>
						<div className='flex flex-wrap gap-1.5 mt-2'>
							{progress.chips.map((chip) => (
								<span
									key={chip.label}
									className={cn(
										'text-[11px] px-2 py-0.5 rounded-full',
										chip.done
											? 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-400'
											: 'bg-muted text-muted-foreground'
									)}
								>
									{chip.label}
								</span>
							))}
						</div>
					</div>
				</div>

				<div className='p-6 space-y-6'>
					{!hasPermission && (
						<Alert className='border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-400'>
							<TriangleAlert className='text-amber-600 dark:text-amber-400' />
							<AlertDescription className='text-amber-800 dark:text-amber-400'>
								You do not have permission to {isEditMode ? 'edit' : 'create'}{' '}
								requests. Please contact your administrator to request access.
							</AlertDescription>
						</Alert>
					)}

					<div>
						<Label className='mb-3'>What are you requesting?</Label>
						<div className='grid grid-cols-2 gap-3'>
							<Card
								role='button'
								tabIndex={isEditMode ? -1 : 0}
								onClick={() => handleTypeSelect(ItemTypeEnum.ITEM)}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										handleTypeSelect(ItemTypeEnum.ITEM);
									}
								}}
								className={cn(
									'flex-row items-center gap-3 py-4 px-4 transition-all shadow-none',
									isEditMode
										? 'cursor-not-allowed opacity-60'
										: 'cursor-pointer',
									lineType === ItemTypeEnum.ITEM
										? 'border-primary bg-primary/5 ring-1 ring-primary/20'
										: !isEditMode && 'hover:bg-accent/50'
								)}
							>
								<div
									className={cn(
										'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
										lineType === ItemTypeEnum.ITEM
											? 'bg-primary/10 text-primary'
											: 'bg-muted text-muted-foreground'
									)}
								>
									<Package className='h-5 w-5' />
								</div>
								<div className='flex flex-col gap-0.5'>
									<CardTitle className='text-sm'>Items</CardTitle>
									<CardDescription className='text-xs'>
										Physical goods - raw materials, packing, spares, trading
										items.
									</CardDescription>
								</div>
							</Card>
							<Card
								role='button'
								tabIndex={isEditMode ? -1 : 0}
								onClick={() => handleTypeSelect(ItemTypeEnum.SERVICE)}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										handleTypeSelect(ItemTypeEnum.SERVICE);
									}
								}}
								className={cn(
									'flex-row items-center gap-3 py-4 px-4 transition-all shadow-none',
									isEditMode
										? 'cursor-not-allowed opacity-60'
										: 'cursor-pointer',
									lineType === ItemTypeEnum.SERVICE
										? 'border-primary bg-primary/5 ring-1 ring-primary/20'
										: !isEditMode && 'hover:bg-accent/50'
								)}
							>
								<div
									className={cn(
										'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors',
										lineType === ItemTypeEnum.SERVICE
											? 'bg-primary/10 text-primary'
											: 'bg-muted text-muted-foreground'
									)}
								>
									<Wrench className='h-5 w-5' />
								</div>
								<div className='flex flex-col gap-0.5'>
									<CardTitle className='text-sm'>Services</CardTitle>
									<CardDescription className='text-xs'>
										Work &amp; contracts - maintenance, AMC, civil, calibration.
									</CardDescription>
								</div>
							</Card>
						</div>
					</div>

					<Form {...form}>
						<form className='space-y-6'>
							<DepartmentScopeSection form={form} />

							<ItemsServicesSection
								form={form}
								lines={lines}
								lineType={lineType}
								addLine={addLine}
								removeLine={removeLine}
								lineAttachments={lineAttachments}
								onRemoveExistingAttachment={removeExistingAttachment}
							/>
						</form>
					</Form>
				</div>
			</div>

			<ConfirmDialog
				open={showLeaveConfirm}
				onOpenChange={setShowLeaveConfirm}
				title='Leave without saving?'
				description="Your progress on this form hasn't been saved and will be lost if you leave now."
				confirmLabel='Leave & discard'
				confirmVariant='destructive'
				isPending={false}
				onConfirm={confirmLeave}
			/>
		</>
	);
}

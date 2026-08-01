'use client';

import { ItemStatusEnum, ItemTypeEnum } from '@repo/enums';
import type { AttachmentType, CreateRequisitionInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Combobox } from '@repo/ui/components/combobox';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type UseFormReturn, useController, useWatch } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import SearchableSelect from '@/components/general/SearchableSelect';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { QuantityInput } from '@/components/shared/quantity-input';
import {
	useAllItemsQuery,
	useAllOrganisationsQuery,
	useAllUomsQuery,
} from '@/queries';
import { PackagingSpecFields } from './fields/PackagingSpecFields';
import { SupportingFilesField } from './SupportingFilesField';

interface LineItemProps {
	index: number;
	form: UseFormReturn<CreateRequisitionInput>;
	lineType: ItemTypeEnum;
	canRemove: boolean;
	onRemove: () => void;
	existingAttachments?: AttachmentType[];
	onRemoveExistingAttachment?: (attachmentId: string) => void;
}

export const LineItem = ({
	index,
	form,
	lineType,
	canRemove,
	onRemove,
	existingAttachments,
	onRemoveExistingAttachment,
}: LineItemProps) => {
	const { control, setValue } = form;
	const isItems = lineType === ItemTypeEnum.ITEM;

	const { data: uoms = [] } = useAllUomsQuery();
	const uomOptions = useMemo(
		() => uoms.map((u) => ({ value: u.uom, label: `${u.uom} · ${u.uomDesc}` })),
		[uoms]
	);
	const { data: masterItems = [] } = useAllItemsQuery({
		type: isItems ? ItemTypeEnum.ITEM : ItemTypeEnum.SERVICE,
		unapproved: true,
	});

	const { data: organisations = [] } = useAllOrganisationsQuery();

	const departmentId = useWatch({ control, name: 'departmentId' });
	const categoryId = useWatch({ control, name: `lines.${index}.category` });
	const siteId = useWatch({ control, name: `lines.${index}.siteProductFor` });
	const itemId = useWatch({ control, name: `lines.${index}.itemId` });
	const lineUom = useWatch({ control, name: `lines.${index}.uom` });
	const {
		fieldState: { error: uomError },
	} = useController({ control, name: `lines.${index}.uom` });

	const selectedOrg = organisations.find((o) => o.id === departmentId);
	const sites = (selectedOrg?.siteLinks ?? []).map((link) => link.site);
	const categories = (selectedOrg?.categories ?? []).map((c) => c.category);

	const prevDepartmentId = useRef(departmentId);
	useEffect(() => {
		if (prevDepartmentId.current !== departmentId) {
			prevDepartmentId.current = departmentId;
			setValue(`lines.${index}.siteProductFor`, '');
			setValue(`lines.${index}.category`, '');
			setValue(`lines.${index}.itemId`, '');
		}
	}, [departmentId, index, setValue]);

	const prevFilterKey = useRef(`${categoryId}|${siteId}`);
	useEffect(() => {
		const filterKey = `${categoryId}|${siteId}`;
		if (prevFilterKey.current !== filterKey) {
			prevFilterKey.current = filterKey;
			setValue(`lines.${index}.itemId`, '');
		}
	}, [categoryId, siteId, index, setValue]);

	// Clear stale carton/box spec data on category change - otherwise leftover
	// values from a previous category (whose showCartonSpec/showBoxSpec may
	// have differed) get silently submitted even though the fields are no
	// longer shown for the newly selected category.
	const prevCategoryId = useRef(categoryId);
	useEffect(() => {
		if (prevCategoryId.current !== categoryId) {
			prevCategoryId.current = categoryId;
			setValue(`lines.${index}.cartonSpec`, undefined);
			setValue(`lines.${index}.boxSpec`, undefined);
		}
	}, [categoryId, index, setValue]);

	const filteredItems = masterItems.filter((item) => {
		if (categoryId && item.categoryId !== categoryId) return false;
		if (siteId && !item.itemSites.some((is) => is.site.id === siteId))
			return false;
		return true;
	});

	const isUnapproved = Boolean(
		itemId &&
			!filteredItems.some(
				(item) => item.id === itemId && item.status === ItemStatusEnum.APPROVED
			)
	);

	const itemLabel = itemId
		? (filteredItems.find((item) => item.id === itemId)?.name ?? itemId)
		: '';
	const numberedTitle = `${isItems ? 'Item' : 'Service'} ${index + 1}`;

	const categoryOptions = useMemo(() => {
		return categories.map((cat) => ({
			value: cat.id,
			label: cat.name,
		}));
	}, [categories]);

	const selectedCategory = categories.find((cat) => cat.id === categoryId);
	const showCartonSpec = selectedCategory?.showCartonSpec ?? false;
	const showBoxSpec = selectedCategory?.showBoxSpec ?? false;

	const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

	return (
		<div className='p-3'>
			<div className='border border-dashed rounded-lg p-4 space-y-4'>
				<div className='flex items-center justify-between pb-3 border-b'>
					<div className='flex items-center gap-2'>
						<span className='flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold'>
							{index + 1}
						</span>
						<p className='text-sm font-semibold'>{numberedTitle}</p>
						{itemLabel && (
							<span className='text-xs text-muted-foreground'>
								· {itemLabel}
							</span>
						)}
					</div>
					{canRemove && (
						<Button
							type='button'
							variant='ghost'
							size='icon'
							onClick={() => setConfirmRemoveOpen(true)}
							className='h-6 w-6 text-muted-foreground hover:text-destructive'
						>
							<X className='h-4 w-4' />
						</Button>
					)}
				</div>

				<ConfirmDialog
					open={confirmRemoveOpen}
					onOpenChange={setConfirmRemoveOpen}
					title={`Remove ${isItems ? 'item' : 'service'}?`}
					description={`Are you sure you want to remove this ${isItems ? 'item' : 'service'}? Any details you've entered for it will be lost.`}
					confirmLabel='Remove'
					confirmVariant='destructive'
					isPending={false}
					onConfirm={() => {
						setConfirmRemoveOpen(false);
						onRemove();
					}}
				/>

				<div className='grid grid-cols-2 gap-4 items-start'>
					<FormField
						control={control}
						name={`lines.${index}.siteProductFor`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Site / Product for <span className='text-destructive'>*</span>
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={sites.map((site) => ({
											value: site.id,
											label: site.name,
										}))}
										value={field.value}
										onChange={field.onChange}
										placeholder={
											sites.length === 0
												? 'No sites for this organisation'
												: 'Select site'
										}
										searchPlaceholder='Search sites...'
										emptyMessage='No sites found.'
										disabled={sites.length === 0}
										className='w-full bg-background'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`lines.${index}.category`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Category (request for){' '}
									<span className='text-destructive'>*</span>
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={categoryOptions}
										value={field.value}
										onChange={field.onChange}
										placeholder={
											categoryOptions.length === 0
												? 'No categories for this organisation'
												: 'Select category'
										}
										searchPlaceholder='Search categories...'
										emptyMessage='No categories found.'
										disabled={categoryOptions.length === 0}
										className='w-full bg-background'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`lines.${index}.itemId`}
						render={({ field }) => (
							<FormItem className='col-span-2'>
								<FormLabel>
									{isItems ? 'Item' : 'Service'}{' '}
									<span className='text-destructive'>*</span>
									{isUnapproved && (
										<span className='ml-1.5 text-[11px] font-normal text-amber-600'>
											(unapproved)
										</span>
									)}
								</FormLabel>
								<FormControl>
									<Combobox
										options={filteredItems.map((item) => ({
											value: item.id,
											label: item.name,
										}))}
										value={field.value}
										onValueChange={(v) => {
											field.onChange(v);
											const item = filteredItems.find((i) => i.id === v);
											if (item?.hsCode) {
												setValue(`lines.${index}.hsCode`, item.hsCode);
											}
										}}
										allowManualInput
										fieldName={isItems ? 'item' : 'service'}
										placeholder={
											isItems
												? 'Search the item master, or type to add a new item'
												: 'Search the service master, or type to add a new service'
										}
										searchPlaceholder={
											isItems ? 'Search items...' : 'Search services...'
										}
										emptyText={
											isItems ? 'No items found.' : 'No services found.'
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`lines.${index}.needByDate`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Need-by date <span className='text-destructive'>*</span>
								</FormLabel>
								<FormControl>
									<DatePicker
										value={field.value}
										onChange={field.onChange}
										placeholder='When is it needed?'
										minDate={new Date()}
										buttonClassName='bg-background hover:bg-background'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`lines.${index}.quantity`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									{isItems ? 'Quantity' : 'Quantity needed'}{' '}
									<span className='text-destructive'>*</span>
								</FormLabel>
								<FormControl>
									<QuantityInput
										value={
											Number.isNaN(field.value) || field.value == null
												? ''
												: field.value
										}
										onValueChange={field.onChange}
										uom={lineUom ?? ''}
										onUomChange={(v) =>
											setValue(`lines.${index}.uom`, v, {
												shouldDirty: true,
												shouldValidate: true,
											})
										}
										uomOptions={uomOptions}
									/>
								</FormControl>
								<FormMessage />
								{uomError && (
									<p className='text-[13px] text-destructive'>
										{uomError.message}
									</p>
								)}
							</FormItem>
						)}
					/>

					{isItems && (
						<FormField
							control={control}
							name={`lines.${index}.availableStock`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Available stock</FormLabel>
									<FormControl>
										<QuantityInput
											value={
												field.value == null || Number.isNaN(field.value)
													? ''
													: field.value
											}
											onValueChange={field.onChange}
											uom={lineUom ?? ''}
											onUomChange={(v) =>
												setValue(`lines.${index}.uom`, v, {
													shouldDirty: true,
													shouldValidate: true,
												})
											}
											uomOptions={uomOptions}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}

					<div className='col-span-2 space-y-4'>
						<PackagingSpecFields
							index={index}
							control={control}
							setValue={setValue as (name: string, value: unknown) => void}
							showCartonSpec={showCartonSpec}
							showBoxSpec={showBoxSpec}
						/>
					</div>

					<FormField
						control={control}
						name={`lines.${index}.remarks`}
						render={({ field }) => (
							<FormItem className='col-span-2'>
								<FormLabel>Remarks</FormLabel>
								<FormControl>
									<Input
										placeholder="Any extra detail, preferred supplier, 'as per sample', etc."
										className='bg-background w-full'
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className='col-span-2'>
						<SupportingFilesField
							index={index}
							form={form}
							existingAttachments={existingAttachments}
							onRemoveExisting={onRemoveExistingAttachment}
						/>
					</div>
				</div>
			</div>
		</div>
	);
};

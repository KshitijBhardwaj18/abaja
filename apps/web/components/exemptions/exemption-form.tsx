'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ExemptionFormSchema, type ExemptionFormValues } from '@repo/schemas';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { Textarea } from '@repo/ui/components/textarea';
import { FileText, Paperclip } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import SearchableSelect from '@/components/general/SearchableSelect';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { FileUploadSection } from '@/components/shared/file-upload-section';
import { FormSection } from '@/components/shared/form-section';
import { QuantityInput } from '@/components/shared/quantity-input';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import {
	useAllCategoriesQuery,
	useAllOrganisationsQuery,
	useAllUomsQuery,
} from '@/queries';

interface ExistingAttachment {
	id: string;
	name: string;
	url: string;
}

interface ExemptionFormProps {
	onSubmit: (data: ExemptionFormValues) => void;
	defaultValues?: Partial<ExemptionFormValues>;
	onDirtyChange?: (isDirty: boolean) => void;
	existingAttachments?: ExistingAttachment[];
	onDeleteAttachment?: (attachmentId: string) => void;
}

const FORM_DEFAULTS: ExemptionFormValues = {
	organisationId: '',
	category: '',
	hsCode: '',
	exemptionNumber: '',
	expiryDate: '',
	itemDescription: '',
	originalQty: 0,
	originalUom: 'KG',
	availableQty: 0,
	availableUom: 'KG',
	notes: '',
	isActive: true,
	attachment: null,
} as unknown as ExemptionFormValues;

export function ExemptionForm({
	onSubmit,
	defaultValues,
	onDirtyChange,
	existingAttachments = [],
	onDeleteAttachment,
}: ExemptionFormProps) {
	const { data: organisations = [], isLoading: isOrgsLoading } =
		useAllOrganisationsQuery();
	const { data: categories = [], isLoading: isCategoriesLoading } =
		useAllCategoriesQuery();
	const { data: uoms = [] } = useAllUomsQuery();

	const organisationOptions = useMemo(
		() => organisations.map((o) => ({ label: o.name, value: o.id })),
		[organisations]
	);

	const categoryOptions = useMemo(
		() => (categories ?? []).map((c) => ({ label: c.name, value: c.name })),
		[categories]
	);

	const uomOptions = useMemo(
		() => uoms.map((u) => ({ label: u.uom, value: u.uom })),
		[uoms]
	);

	const form = useForm<ExemptionFormValues>({
		resolver: zodResolver(ExemptionFormSchema),
		defaultValues: { ...FORM_DEFAULTS, ...defaultValues },
	});

	const attachment = form.watch('attachment') as File | null;
	useEffect(() => {
		onDirtyChange?.(form.formState.isDirty);
	}, [form.formState.isDirty, onDirtyChange]);

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id='exemption-form' onSubmit={handleSubmit} className='space-y-6'>
				<FormSection icon={FileText} title='Exemption details'>
					<div className='grid grid-cols-6 gap-4 items-start'>
						<FormField
							control={form.control}
							name='exemptionNumber'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Exemption number <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											value={field.value ?? ''}
											placeholder='e.g. EXM170626103261'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='hsCode'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										HS code <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder='e.g. 8414.10.0099'
											className='font-mono'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='organisationId'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Trader (organisation){' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={organisationOptions}
											value={field.value}
											onChange={field.onChange}
											placeholder='Select trader'
											searchPlaceholder='Search traders...'
											isLoading={isOrgsLoading}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='category'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Exemption category{' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={categoryOptions}
											value={field.value}
											onChange={field.onChange}
											placeholder='Select category'
											searchPlaceholder='Search categories...'
											isLoading={isCategoriesLoading}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='itemDescription'
							render={({ field }) => (
								<FormItem className='col-span-4'>
									<FormLabel>
										Item description <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder='Full description as on the exemption form'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='expiryDate'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Expiry date <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<DatePicker
											value={field.value ?? ''}
											onChange={field.onChange}
											placeholder='Select expiry date'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='originalQty'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Original quantity{' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<QuantityInput
											value={field.value ?? 0}
											onValueChange={field.onChange}
											uom={form.watch('originalUom') ?? ''}
											onUomChange={(v) => {
												form.setValue('originalUom', v, { shouldDirty: true });
												form.setValue('availableUom', v, { shouldDirty: true });
											}}
											uomOptions={uomOptions}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='availableQty'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Available quantity{' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<QuantityInput
											value={field.value ?? 0}
											onValueChange={field.onChange}
											uom={form.watch('availableUom') ?? ''}
											onUomChange={(v) => {
												form.setValue('availableUom', v, { shouldDirty: true });
												form.setValue('originalUom', v, { shouldDirty: true });
											}}
											uomOptions={uomOptions}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='notes'
							render={({ field }) => (
								<FormItem className='col-span-6'>
									<FormLabel>Notes</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											placeholder='Any extra details.'
											className='min-h-[80px] resize-y'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='isActive'
							render={({ field }) => (
								<FormItem className='col-span-6 flex items-center justify-between mt-1'>
									<div>
										<FormLabel>Active</FormLabel>
										<p className='text-sm text-muted-foreground'>
											Inactive exemptions won't appear in exemption selections.
										</p>
									</div>
									<FormControl>
										<Switch
											checked={field.value ?? true}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					</div>
				</FormSection>

				<FormSection
					icon={Paperclip}
					title='Attachment'
					description='Attach the exemption form as an image or PDF.'
				>
					<FileUploadSection
						pendingFile={attachment}
						onFileChange={(file) =>
							form.setValue('attachment', file, { shouldDirty: true })
						}
						savedAttachments={existingAttachments}
						onDeleteSaved={onDeleteAttachment}
					/>
				</FormSection>
			</form>
		</Form>
	);
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { PermitFormSchema, type PermitFormValues } from '@repo/schemas';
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
import { useAllOrganisationsQuery, useAllUomsQuery } from '@/queries';

interface ExistingAttachment {
	id: string;
	name: string;
	url: string;
}

interface PermitFormProps {
	onSubmit: (data: PermitFormValues) => void;
	defaultValues?: Partial<PermitFormValues>;
	onDirtyChange?: (isDirty: boolean) => void;
	existingAttachments?: ExistingAttachment[];
	onDeleteAttachment?: (attachmentId: string) => void;
}

const FORM_DEFAULTS: PermitFormValues = {
	organisationId: '',
	hsCode: '',
	permitNumber: '',
	expiryDate: '',
	itemDescription: '',
	tradeName: '',
	manufacturer: '',
	originalQty: 0,
	originalUom: 'KG',
	availableQty: 0,
	availableUom: 'KG',
	notes: '',
	isActive: true,
	attachment: null,
};

export function PermitForm({
	onSubmit,
	defaultValues,
	onDirtyChange,
	existingAttachments = [],
	onDeleteAttachment,
}: PermitFormProps) {
	const { data: organisations = [], isLoading: isOrgsLoading } =
		useAllOrganisationsQuery();
	const { data: uoms = [] } = useAllUomsQuery();

	const organisationOptions = useMemo(
		() => organisations.map((o) => ({ label: o.name, value: o.id })),
		[organisations]
	);

	const uomOptions = useMemo(
		() => uoms.map((u) => ({ label: u.uom, value: u.uom })),
		[uoms]
	);

	const form = useForm<PermitFormValues>({
		resolver: zodResolver(PermitFormSchema),
		defaultValues: { ...FORM_DEFAULTS, ...defaultValues },
	});

	useEffect(() => {
		onDirtyChange?.(form.formState.isDirty);
	}, [form.formState.isDirty, onDirtyChange]);

	const attachment = form.watch('attachment') as File | null;

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id='permit-form' onSubmit={handleSubmit} className='space-y-6'>
				{/* Section 1 - Permit / Exemption Details */}
				<FormSection icon={FileText} title='Permit / Exemption details'>
					<div className='grid grid-cols-6 gap-4 items-start'>
						<FormField
							control={form.control}
							name='permitNumber'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Permit number <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input {...field} placeholder='e.g. MCI/2024/1234' />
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
											placeholder='e.g. 3822.00'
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
										Importer (organisation){' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={organisationOptions}
											value={field.value}
											onChange={field.onChange}
											placeholder='Select importer'
											searchPlaceholder='Search importers...'
											isLoading={isOrgsLoading}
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
											value={field.value}
											onChange={(v) => field.onChange(v ?? '')}
											placeholder='Select expiry date'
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
											placeholder='Full description as on the permit'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='tradeName'
							render={({ field }) => (
								<FormItem className='col-span-3'>
									<FormLabel>
										Trade name <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input {...field} placeholder='Brand or trade name' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='manufacturer'
							render={({ field }) => (
								<FormItem className='col-span-3'>
									<FormLabel>
										Manufacturer <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input {...field} placeholder='Manufacturer name' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='originalQty'
							render={({ field }) => (
								<FormItem className='col-span-3'>
									<FormLabel>
										Original quantity{' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<QuantityInput
											value={field.value}
											onValueChange={field.onChange}
											uom={form.watch('originalUom')}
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
								<FormItem className='col-span-3'>
									<FormLabel>
										Available quantity{' '}
										<span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<QuantityInput
											value={field.value}
											onValueChange={field.onChange}
											uom={form.watch('availableUom')}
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
									<FormLabel>Details / notes</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											placeholder='Any extra details - added by the procurement handler.'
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
											Inactive permits won't appear in permit selections.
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
					description='Attach the permit as an image or PDF.'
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

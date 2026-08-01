'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
	CARTON_BOX_TYPE_OPTIONS,
	CARTON_FLUTE_TYPE_OPTIONS,
	CARTON_PRINT_FINISH_OPTIONS,
	CARTON_TOP_LINER_OPTIONS,
} from '@repo/constants';
import { CartonFormSchema, type CartonFormValues } from '@repo/schemas';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Switch } from '@repo/ui/components/switch';
import { Package } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { FormSection } from '@/components/shared/form-section';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import {
	useAllCategoriesQuery,
	useAllOrganisationsQuery,
	useAllUomsQuery,
} from '@/queries';

interface CartonFormProps {
	onSubmit: (data: CartonFormValues) => void;
	defaultValues?: Partial<CartonFormValues>;
	onDirtyChange?: (isDirty: boolean) => void;
}

const FORM_DEFAULTS: Partial<CartonFormValues> = {
	code: '',
	name: '',
	organisationId: '',
	categoryId: '',
	description: '',
	boxType: '',
	topLiner: '',
	fluteType: '',
	plyCount: undefined,
	printFinish: '',
	gsm: undefined,
	lengthMm: undefined,
	widthMm: undefined,
	heightMm: undefined,
	uom: '',
	isActive: true,
};

export function CartonForm({
	onSubmit,
	defaultValues,
	onDirtyChange,
}: CartonFormProps) {
	const { data: organisations = [], isLoading: isOrgsLoading } =
		useAllOrganisationsQuery();
	const { data: categories = [], isLoading: isCatsLoading } =
		useAllCategoriesQuery();
	const { data: uoms = [] } = useAllUomsQuery();

	const organisationOptions = useMemo(
		() =>
			organisations.map((o) => ({
				label: `${o.code} - ${o.name}`,
				value: o.id,
			})),
		[organisations]
	);

	const categoryOptions = useMemo(
		() => categories.map((c) => ({ label: c.name, value: c.id })),
		[categories]
	);

	const uomOptions = useMemo(
		() => uoms.map((u) => ({ label: `${u.uomDesc} (${u.uom})`, value: u.uom })),
		[uoms]
	);

	const form = useForm<CartonFormValues>({
		resolver: zodResolver(CartonFormSchema),
		defaultValues: { ...FORM_DEFAULTS, ...defaultValues },
	});

	useEffect(() => {
		onDirtyChange?.(form.formState.isDirty);
	}, [form.formState.isDirty, onDirtyChange]);

	// Default new cartons to the first category with Carton Master enabled -
	// the user can still change it, this just saves the extra click most of
	// the time.
	useEffect(() => {
		if (defaultValues?.categoryId || form.getValues('categoryId')) return;
		const cartonCategory = categories.find((c) => c.showCartonSpec);
		if (cartonCategory) {
			form.setValue('categoryId', cartonCategory.id);
		}
	}, [categories, defaultValues?.categoryId, form]);

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id='carton-form' onSubmit={handleSubmit} className='space-y-6'>
				<FormSection icon={Package} title='Carton Details'>
					<div className='grid grid-cols-6 gap-4 items-start'>
						{/* Code */}
						<FormField
							control={form.control}
							name='code'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Code <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder='e.g. 1CTN5PLY'
											className='font-mono'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Name */}
						<FormField
							control={form.control}
							name='name'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Name <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input {...field} placeholder='e.g. Shipper Carton 5-ply' />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Organisation */}
						<FormField
							control={form.control}
							name='organisationId'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Organisation <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={organisationOptions}
											value={field.value}
											onChange={field.onChange}
											placeholder='Select organisation'
											searchPlaceholder='Search organisations...'
											isLoading={isOrgsLoading}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Description */}
						<FormField
							control={form.control}
							name='description'
							render={({ field }) => (
								<FormItem className='col-span-6'>
									<FormLabel>
										Description <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											placeholder='e.g. RSC shipper carton, printed (Ketchup 12x1kg)'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Category */}
						<FormField
							control={form.control}
							name='categoryId'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Category <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={categoryOptions}
											value={field.value ?? ''}
											onChange={field.onChange}
											placeholder='Select category'
											searchPlaceholder='Search categories...'
											isLoading={isCatsLoading}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Box type */}
						<FormField
							control={form.control}
							name='boxType'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Box type <span className='text-destructive'>*</span>
									</FormLabel>
									<Select value={field.value} onValueChange={field.onChange}>
										<FormControl>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select box type' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{CARTON_BOX_TYPE_OPTIONS.map((opt) => (
												<SelectItem key={opt} value={opt}>
													{opt}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Top liner */}
						<FormField
							control={form.control}
							name='topLiner'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Top liner <span className='text-destructive'>*</span>
									</FormLabel>
									<Select value={field.value} onValueChange={field.onChange}>
										<FormControl>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select top liner' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{CARTON_TOP_LINER_OPTIONS.map((opt) => (
												<SelectItem key={opt} value={opt}>
													{opt}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Print finish */}
						<FormField
							control={form.control}
							name='printFinish'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Print finish <span className='text-destructive'>*</span>
									</FormLabel>
									<Select value={field.value} onValueChange={field.onChange}>
										<FormControl>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select print finish' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{CARTON_PRINT_FINISH_OPTIONS.map((opt) => (
												<SelectItem key={opt} value={opt}>
													{opt}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Flute type */}
						<FormField
							control={form.control}
							name='fluteType'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Flute type <span className='text-destructive'>*</span>
									</FormLabel>
									<Select value={field.value} onValueChange={field.onChange}>
										<FormControl>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select flute type' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{CARTON_FLUTE_TYPE_OPTIONS.map((opt) => (
												<SelectItem key={opt} value={opt}>
													{opt}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Ply count */}
						<FormField
							control={form.control}
							name='plyCount'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Ply count <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 5'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* GSM */}
						<FormField
							control={form.control}
							name='gsm'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										GSM <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 1200'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Length */}
						<FormField
							control={form.control}
							name='lengthMm'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Length (mm) <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 400'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Width */}
						<FormField
							control={form.control}
							name='widthMm'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Width (mm) <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 300'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Height */}
						<FormField
							control={form.control}
							name='heightMm'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Height (mm) <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											placeholder='e.g. 250'
											value={field.value ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* UOM */}
						<FormField
							control={form.control}
							name='uom'
							render={({ field }) => (
								<FormItem className='col-span-2'>
									<FormLabel>
										Unit of Measure <span className='text-destructive'>*</span>
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={uomOptions}
											value={field.value ?? ''}
											onChange={field.onChange}
											placeholder='Select UOM'
											searchPlaceholder='Search UOMs...'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Active toggle */}
						<FormField
							control={form.control}
							name='isActive'
							render={({ field }) => (
								<FormItem className='col-span-6 flex items-center justify-between mt-1'>
									<div>
										<FormLabel>Active</FormLabel>
										<p className='text-sm text-muted-foreground'>
											Inactive cartons won&apos;t appear in carton selections.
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
			</form>
		</Form>
	);
}

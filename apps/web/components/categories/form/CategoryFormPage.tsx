'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateCategorySchema } from '@repo/schemas';
import type { CategoryType, CreateCategoryInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { Textarea } from '@repo/ui/components/textarea';
import { Layers, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import GlobalLoading from '@/app/loading';
import LoadingButton from '@/components/general/LoadingButton';
import RequiredStar from '@/components/general/RequiredStar';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useCreateCategoryMutation,
	useUpdateCategoryMutation,
} from '@/queries';

interface CategoryFormPageProps {
	mode: 'create' | 'edit';
	category?: CategoryType | null;
	isLoading?: boolean;
}

const getDefaults = (c?: CategoryType | null): CreateCategoryInput => ({
	code: c?.code ?? '',
	name: c?.name ?? '',
	description: c?.description ?? undefined,
	isActive: c?.isActive ?? true,
	showCartonSpec: c?.showCartonSpec ?? false,
	showBoxSpec: c?.showBoxSpec ?? false,
});

export function CategoryFormPage({
	mode,
	category,
	isLoading,
}: CategoryFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateCategoryMutation();
	const updateMutation = useUpdateCategoryMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateCategoryInput>({
		resolver: zodResolver(CreateCategorySchema),
		defaultValues: getDefaults(category),
		values: category ? getDefaults(category) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateCategoryInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/master-data/categories');
		};
		if (isEditMode && category) {
			updateMutation.mutate({ id: category.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('category-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel = mode === 'create' ? 'New Category' : 'Edit Category';

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Categories', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add category' : 'Edit category'}
					subtitle={
						mode === 'create'
							? 'Add a new category.'
							: 'Update category details.'
					}
					actions={
						<LoadingButton
							onClick={triggerSubmit}
							isLoading={isSaving}
							disabled={(isEditMode && !isDirty) || isSaving}
							className='text-white'
						>
							{!isSaving && <Save className='size-4 mr-1.5' />}
							{isEditMode ? 'Save Changes' : 'Create'}
						</LoadingButton>
					}
				/>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<Form {...form}>
						<UnsavedChangesGuard when={form.formState.isDirty} />
						<form
							id='category-form'
							onSubmit={handleSubmit}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<Layers className='size-5 text-primary' />
										Category Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-2 gap-x-4 gap-y-5 items-start'>
										<FormField
											control={form.control}
											name='code'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Code <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															onChange={(e) =>
																field.onChange(e.target.value.toUpperCase())
															}
															placeholder='e.g. RAW, PKG, CHEM'
															className='uppercase'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='name'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Name <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. Raw Materials, Packaging'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='description'
											render={({ field }) => (
												<FormItem className='col-span-2'>
													<FormLabel>Description</FormLabel>
													<FormControl>
														<Textarea
															{...field}
															value={field.value ?? ''}
															placeholder='Brief description of this category'
															rows={3}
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
												<FormItem className='col-span-1 flex items-center justify-between mt-1'>
													<div>
														<FormLabel>Active</FormLabel>
														<FormDescription>
															Inactive categories won't appear in selections.
														</FormDescription>
													</div>
													<FormControl>
														<Switch
															checked={field.value}
															onCheckedChange={field.onChange}
														/>
													</FormControl>
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='showCartonSpec'
											render={({ field }) => (
												<FormItem className='col-span-1 flex items-center justify-between mt-1'>
													<div>
														<FormLabel>Show carton spec fields</FormLabel>
														<p className='text-[11px] text-muted-foreground'>
															Requisition lines in this category will capture
															carton packaging details.
														</p>
													</div>
													<FormControl>
														<Switch
															checked={field.value}
															onCheckedChange={field.onChange}
														/>
													</FormControl>
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='showBoxSpec'
											render={({ field }) => (
												<FormItem className='col-span-1 flex items-center justify-between mt-1'>
													<div>
														<FormLabel>Show box spec fields</FormLabel>
														<p className='text-[11px] text-muted-foreground'>
															Requisition lines in this category will capture
															box packaging details.
														</p>
													</div>
													<FormControl>
														<Switch
															checked={field.value}
															onCheckedChange={field.onChange}
														/>
													</FormControl>
												</FormItem>
											)}
										/>
									</div>
								</CardContent>
							</Card>
						</form>
					</Form>
				)}
			</div>
		</>
	);
}

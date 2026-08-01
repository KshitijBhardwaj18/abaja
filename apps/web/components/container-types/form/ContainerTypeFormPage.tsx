'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateContainerTypeSchema } from '@repo/schemas';
import type { ContainerTypeType, CreateContainerTypeInput } from '@repo/types';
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
import { Package, Save } from 'lucide-react';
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
	useCreateContainerTypeMutation,
	useUpdateContainerTypeMutation,
} from '@/queries';

interface ContainerTypeFormPageProps {
	mode: 'create' | 'edit';
	containerType?: ContainerTypeType | null;
	isLoading?: boolean;
}

const getDefaults = (
	c?: ContainerTypeType | null
): CreateContainerTypeInput => ({
	name: c?.name ?? '',
	description: c?.description ?? undefined,
	isActive: c?.isActive ?? true,
});

export function ContainerTypeFormPage({
	mode,
	containerType,
	isLoading,
}: ContainerTypeFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateContainerTypeMutation();
	const updateMutation = useUpdateContainerTypeMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateContainerTypeInput>({
		resolver: zodResolver(CreateContainerTypeSchema),
		defaultValues: getDefaults(containerType),
		values: containerType ? getDefaults(containerType) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateContainerTypeInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/master-data/container-types');
		};
		if (isEditMode && containerType) {
			updateMutation.mutate(
				{ id: containerType.id, data },
				{ onSuccess: redirect }
			);
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('container-type-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel =
		mode === 'create' ? 'New Container Type' : 'Edit Container Type';

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Container Types', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={
						mode === 'create' ? 'Add container type' : 'Edit container type'
					}
					subtitle={
						mode === 'create'
							? 'Add a new container type.'
							: 'Update container type details.'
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
							id='container-type-form'
							onSubmit={handleSubmit}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<Package className='size-5 text-primary' />
										Container Type Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-2 gap-x-4 gap-y-5 items-start'>
										<FormField
											control={form.control}
											name='name'
											render={({ field }) => (
												<FormItem className='col-span-2'>
													<FormLabel>
														Shipment type <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. 20ft Container, Air Freight'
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
															placeholder='Brief description of this container type'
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
															Inactive container types won't appear in
															selections.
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

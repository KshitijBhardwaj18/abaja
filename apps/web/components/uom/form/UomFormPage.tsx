'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { UOM_CLASSES } from '@repo/constants';
import { CreateUomSchema } from '@repo/schemas';
import type { CreateUomInput, UomType } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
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
import { Ruler, Save } from 'lucide-react';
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
import { useCreateUomMutation, useUpdateUomMutation } from '@/queries';

interface UomFormPageProps {
	mode: 'create' | 'edit';
	uom?: UomType | null;
	isLoading?: boolean;
}

const getDefaults = (u?: UomType | null): CreateUomInput => ({
	uom: u?.uom ?? '',
	uomDesc: u?.uomDesc ?? '',
	uomClass: u?.uomClass ?? undefined,
	uomClassDesc: u?.uomClassDesc ?? undefined,
});

export function UomFormPage({ mode, uom, isLoading }: UomFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateUomMutation();
	const updateMutation = useUpdateUomMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateUomInput>({
		resolver: zodResolver(CreateUomSchema),
		defaultValues: getDefaults(uom),
		values: uom ? getDefaults(uom) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateUomInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/master-data/uom');
		};
		if (isEditMode && uom) {
			updateMutation.mutate({ id: uom.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const handleClassChange = (value: string) => {
		form.setValue('uomClass', value, { shouldDirty: true });
		const match = UOM_CLASSES.find((c) => c.value === value);
		if (match) {
			form.setValue('uomClassDesc', match.label, { shouldDirty: true });
		}
	};

	const triggerSubmit = () => {
		(document.getElementById('uom-form') as HTMLFormElement)?.requestSubmit();
	};

	const breadcrumbLabel = mode === 'create' ? 'New Unit' : 'Edit Unit';

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Units of Measure', breadcrumbLabel]}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add unit' : 'Edit unit'}
					subtitle={
						mode === 'create'
							? 'Add a new unit of measure.'
							: 'Update unit of measure details.'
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
						<form id='uom-form' onSubmit={handleSubmit} className='space-y-6'>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<Ruler className='size-5 text-primary' />
										Unit Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='grid grid-cols-2 gap-x-4 gap-y-5 items-start'>
										<FormField
											control={form.control}
											name='uom'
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
															placeholder='e.g. PCS, KG, MTR'
															className='uppercase'
															disabled={isEditMode}
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='uomDesc'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Name <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. Pieces, Kilogram'
														/>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='uomClass'
											render={({ field }) => (
												<FormItem>
													<FormLabel>Class</FormLabel>
													<FormControl>
														<Select
															key={field.value}
															value={field.value ?? ''}
															onValueChange={handleClassChange}
														>
															<SelectTrigger className='w-full'>
																<SelectValue placeholder='Select a class' />
															</SelectTrigger>
															<SelectContent>
																{UOM_CLASSES.map((cls) => (
																	<SelectItem key={cls.value} value={cls.value}>
																		{cls.value} – {cls.label}
																	</SelectItem>
																))}
															</SelectContent>
														</Select>
													</FormControl>
													<FormMessage />
												</FormItem>
											)}
										/>

										<FormField
											control={form.control}
											name='uomClassDesc'
											render={({ field }) => (
												<FormItem>
													<FormLabel>Class Description</FormLabel>
													<FormControl>
														<Input
															{...field}
															value={field.value ?? ''}
															placeholder='e.g. Quantity Units'
														/>
													</FormControl>
													<FormMessage />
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

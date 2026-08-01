'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateDocumentTypeSchema } from '@repo/schemas';
import type { CreateDocumentTypeInput, DocumentTypeType } from '@repo/types';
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
import { FileText, Save } from 'lucide-react';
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
	useCreateDocumentTypeMutation,
	useUpdateDocumentTypeMutation,
} from '@/queries';

interface DocumentTypeFormPageProps {
	mode: 'create' | 'edit';
	documentType?: DocumentTypeType | null;
	isLoading?: boolean;
}

const getDefaults = (d?: DocumentTypeType | null): CreateDocumentTypeInput => ({
	name: d?.name ?? '',
	description: d?.description ?? undefined,
	isActive: d?.isActive ?? true,
});

export function DocumentTypeFormPage({
	mode,
	documentType,
	isLoading,
}: DocumentTypeFormPageProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateDocumentTypeMutation();
	const updateMutation = useUpdateDocumentTypeMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateDocumentTypeInput>({
		resolver: zodResolver(CreateDocumentTypeSchema),
		defaultValues: getDefaults(documentType),
		values: documentType ? getDefaults(documentType) : undefined,
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateDocumentTypeInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/master-data/documents-types');
		};
		if (isEditMode && documentType) {
			updateMutation.mutate(
				{ id: documentType.id, data },
				{ onSuccess: redirect }
			);
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('document-form') as HTMLFormElement
		)?.requestSubmit();
	};

	const breadcrumbLabel = mode === 'create' ? 'New Document' : 'Edit Document';

	return (
		<>
			<PageHeader breadcrumbs={['Master Data', 'Documents', breadcrumbLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					isDirty={isDirty}
					title={mode === 'create' ? 'Add document' : 'Edit document'}
					subtitle={
						mode === 'create'
							? 'Create a new document type/name. Fields marked * are required.'
							: 'Update document type details.'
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
							id='document-form'
							onSubmit={handleSubmit}
							className='space-y-6'
						>
							<Card className='overflow-hidden shadow-none px-0 pt-0'>
								<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
									<CardTitle className='flex items-center gap-2 text-base'>
										<FileText className='size-5 text-primary' />
										Document Details
									</CardTitle>
								</CardHeader>
								<CardContent className='pt-0'>
									<div className='space-y-5'>
										<FormField
											control={form.control}
											name='name'
											render={({ field }) => (
												<FormItem>
													<FormLabel>
														Document name <RequiredStar />
													</FormLabel>
													<FormControl>
														<Input
															{...field}
															placeholder='e.g. Invoice, Packing List'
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
												<FormItem>
													<FormLabel>Description</FormLabel>
													<FormControl>
														<Textarea
															{...field}
															value={field.value ?? ''}
															placeholder='Brief description of this document type'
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
												<FormItem className='flex items-center justify-between mt-1'>
													<div>
														<FormLabel>Active</FormLabel>
														<FormDescription>
															Inactive document types won't appear in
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

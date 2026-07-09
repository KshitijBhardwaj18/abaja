'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { DocumentFormSchema } from '@repo/schemas';
import type { DocumentFormInput, DocumentRecord } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { Textarea } from '@repo/ui/components/textarea';
import { format } from 'date-fns';
import { FileCheck, FilePlus, Upload, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import LoadingButton from '@/components/general/LoadingButton';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import {
	useCreateDocumentMutation,
	useUpdateDocumentMutation,
} from '@/queries/documents.query';
import { useAllDocumentTypesQuery } from '@/queries/documents-type.query';
import { useAllSuppliersQuery } from '@/queries/suppliers.query';

interface AddDocumentModalProps {
	open: boolean;
	onClose: () => void;
	category: string;
	referenceId: string;
	document?: DocumentRecord;
}

function getDefaults(doc?: DocumentRecord): DocumentFormInput {
	return {
		documentTypeId: doc?.documentType?.id ?? '',
		documentNumber: doc?.documentNumber ?? null,
		supplierId: doc?.supplier?.id ?? null,
		issuedAt: doc?.issuedAt
			? format(new Date(doc.issuedAt), 'yyyy-MM-dd')
			: null,
		notes: doc?.notes ?? null,
	};
}

export function AddDocumentModal({
	open,
	onClose,
	category,
	referenceId,
	document,
}: AddDocumentModalProps) {
	const isEdit = !!document;

	const [files, setFiles] = useState<File[]>([]);
	const [removeAttachmentIds, setRemoveAttachmentIds] = useState<string[]>([]);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const form = useForm<DocumentFormInput>({
		resolver: zodResolver(DocumentFormSchema),
		defaultValues: getDefaults(document),
	});

	const { data: documentTypes } = useAllDocumentTypesQuery();
	const { data: suppliers } = useAllSuppliersQuery();

	const createMutation = useCreateDocumentMutation(category, referenceId);
	const updateMutation = useUpdateDocumentMutation(category, referenceId);
	const isPending = createMutation.isPending || updateMutation.isPending;

	useEffect(() => {
		if (open) {
			form.reset(getDefaults(document));
			setFiles([]);
			setRemoveAttachmentIds([]);
		}
	}, [open, document, form]);

	const documentTypeOptions = (documentTypes ?? [])
		.filter((dt: { isActive: boolean }) => dt.isActive)
		.map((dt: { id: string; name: string }) => ({
			value: dt.id,
			label: dt.name,
		}));

	const supplierOptions = [
		{ value: '', label: 'None' },
		...(suppliers ?? []).map((s: { id: string; name: string }) => ({
			value: s.id,
			label: s.name,
		})),
	];

	const handleFileDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)]);
	}, []);

	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])]);
	};

	const existingAttachments = (document?.attachments ?? []).filter(
		(a) => !removeAttachmentIds.includes(a.id)
	);

	const hasMinAttachment = existingAttachments.length + files.length >= 1;

	const handleSubmit = (data: DocumentFormInput) => {
		if (!hasMinAttachment) return;

		const formData = new FormData();

		if (!isEdit) {
			formData.append('category', category);
			formData.append('referenceId', referenceId);
		}

		formData.append('documentTypeId', data.documentTypeId);
		if (data.documentNumber)
			formData.append('documentNumber', data.documentNumber);
		if (data.supplierId) formData.append('supplierId', data.supplierId);
		if (data.issuedAt) formData.append('issuedAt', data.issuedAt);
		if (data.notes) formData.append('notes', data.notes);

		for (const file of files) {
			formData.append('files', file);
		}

		if (isEdit && removeAttachmentIds.length > 0) {
			formData.append(
				'removeAttachmentIds',
				JSON.stringify(removeAttachmentIds)
			);
		}

		const onSuccess = () => onClose();

		if (isEdit && document) {
			updateMutation.mutate({ id: document.id, data: formData }, { onSuccess });
		} else {
			createMutation.mutate(formData, { onSuccess });
		}
	};

	const isDirty =
		form.formState.isDirty ||
		files.length > 0 ||
		removeAttachmentIds.length > 0;

	return (
		<Dialog open={open} onOpenChange={(o) => !o && !isPending && onClose()}>
			<DialogContent className='max-w-lg'>
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Edit document' : 'Add document'}</DialogTitle>
					<DialogDescription>
						{isEdit
							? 'Update the document details and attachments.'
							: 'Attach a file and tag it with a type so it shows on the record and in the repository.'}
					</DialogDescription>
				</DialogHeader>

				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className='space-y-4'
					>
						<FormField
							control={form.control}
							name='documentTypeId'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Choose document <RequiredStar />
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={documentTypeOptions}
											value={field.value}
											onChange={field.onChange}
											placeholder='Choose document type'
											searchPlaceholder='Search document types...'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className='grid grid-cols-2 gap-4'>
							<FormField
								control={form.control}
								name='documentNumber'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Document no.</FormLabel>
										<FormControl>
											<Input
												{...field}
												value={field.value ?? ''}
												placeholder='e.g. INV-2024-001'
											/>
										</FormControl>
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name='issuedAt'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Issued date</FormLabel>
										<FormControl>
											<DatePicker
												value={field.value ?? undefined}
												onChange={(v) => field.onChange(v ?? null)}
												placeholder='Select date'
											/>
										</FormControl>
									</FormItem>
								)}
							/>
						</div>

						<div className='grid grid-cols-2 gap-4'>
							<div className='space-y-1.5'>
								<Label>Logged date</Label>
								<Input value={format(new Date(), 'dd/MM/yyyy')} disabled />
							</div>
							<FormField
								control={form.control}
								name='supplierId'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Supplier</FormLabel>
										<FormControl>
											<SearchableSelect
												options={supplierOptions}
												value={field.value ?? ''}
												onChange={field.onChange}
												placeholder='Select supplier'
												searchPlaceholder='Search suppliers...'
											/>
										</FormControl>
									</FormItem>
								)}
							/>
						</div>

						<div className='space-y-1.5'>
							<Label>Attachments</Label>
							<div
								className='flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border p-6 transition-colors hover:border-primary/50 hover:bg-muted/50'
								onDragOver={(e) => e.preventDefault()}
								onDrop={handleFileDrop}
								onClick={() => fileInputRef.current?.click()}
							>
								<Upload className='size-6 text-muted-foreground' />
								<span className='text-sm text-muted-foreground'>
									Upload image or PDF — you can add several
								</span>
								<input
									ref={fileInputRef}
									type='file'
									multiple
									className='hidden'
									onChange={handleFileSelect}
								/>
							</div>

							{existingAttachments.length > 0 && (
								<div className='mt-2 space-y-1'>
									{existingAttachments.map((a) => (
										<div
											key={a.id}
											className='flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-1.5 text-sm'
										>
											<FileCheck className='size-4 shrink-0 text-green-600' />
											<span className='flex-1 truncate'>{a.name}</span>
											<button
												type='button'
												className='text-xs text-muted-foreground hover:text-destructive'
												onClick={() =>
													setRemoveAttachmentIds((prev) => [...prev, a.id])
												}
											>
												Remove
											</button>
										</div>
									))}
								</div>
							)}

							{files.length > 0 && (
								<div className='mt-2 space-y-1'>
									{files.map((file, idx) => (
										<div
											key={`new-${idx}-${file.name}`}
											className='flex items-center gap-2 rounded-md border border-dashed border-primary/40 bg-primary/5 px-3 py-1.5 text-sm'
										>
											<FilePlus className='size-4 shrink-0 text-primary' />
											<span className='flex-1 truncate'>{file.name}</span>
											<span className='text-xs text-muted-foreground shrink-0'>
												New
											</span>
											<Button
												type='button'
												variant='ghost'
												size='icon'
												className='size-6 shrink-0'
												onClick={() =>
													setFiles((prev) => prev.filter((_, i) => i !== idx))
												}
											>
												<X className='size-3.5' />
											</Button>
										</div>
									))}
								</div>
							)}

							{!hasMinAttachment && (
								<p className='text-xs text-destructive mt-1'>
									At least one attachment is required.
								</p>
							)}
						</div>

						<FormField
							control={form.control}
							name='notes'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Notes</FormLabel>
									<FormControl>
										<Textarea
											{...field}
											value={field.value ?? ''}
											placeholder='Optional'
											className='min-h-[80px]'
										/>
									</FormControl>
								</FormItem>
							)}
						/>

						<DialogFooter>
							<Button
								type='button'
								variant='outline'
								onClick={onClose}
								disabled={isPending}
							>
								Cancel
							</Button>
							<LoadingButton
								type='submit'
								isLoading={isPending}
								disabled={
									!hasMinAttachment || (isEdit && !isDirty) || isPending
								}
								className='text-white'
							>
								{isEdit ? 'Save' : 'Add document'}
							</LoadingButton>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}

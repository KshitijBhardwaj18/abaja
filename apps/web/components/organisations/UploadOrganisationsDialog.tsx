'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ORGANISATIONS_IMPORT_HEADERS } from '@repo/constants';
import { UploadOrganisationsSchema } from '@repo/schemas';
import type { UploadOrganisationsInput } from '@repo/types';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@repo/ui/components/dialog';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import { UploadCloud } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { DownloadTemplateBanner } from '@/components/general/DownloadTemplateBanner';
import {
	FileUploadDialogFooter,
	FileUploadFormFooter,
} from '@/components/general/FileUploadFormFooter';
import { useFileUploadHandlers } from '@/hooks/useFileUploadHandlers';
import { useImportOrganisations } from '@/queries';
import { downloadCsvFromHeaders } from '@/utils/csv-template';
import { OrganisationsSampleFormat } from './OrganisationsSampleFormat';

interface UploadOrganisationsDialogProps {
	open: boolean;
	onClose: () => void;
}

export function UploadOrganisationsDialog({
	open,
	onClose,
}: UploadOrganisationsDialogProps) {
	const [apiError, setApiError] = useState<string | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [showSampleFormat, setShowSampleFormat] = useState(false);

	const form = useForm<UploadOrganisationsInput>({
		resolver: zodResolver(UploadOrganisationsSchema),
		defaultValues: { file: undefined },
	});

	const { mutate: importOrganisations, isPending } = useImportOrganisations();
	const {
		file,
		handleFileChange,
		handleDrop,
		handleDragEnter,
		handleDragLeave,
		handleClose,
	} = useFileUploadHandlers({
		form,
		setApiError,
		setIsDragging,
		setShowSampleFormat,
		onClose,
	});

	const onSubmit = (data: UploadOrganisationsInput) => {
		const formData = new FormData();
		formData.append('file', data.file);
		importOrganisations(formData, {
			onSuccess: () => handleClose(),
			onError: (err: Error) => setApiError(err.message),
		});
	};

	useEffect(() => {
		if (open) {
			form.reset();
			setApiError(null);
			setShowSampleFormat(false);
		}
	}, [open, form]);

	return (
		<Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
			<DialogContent className='max-w-2xl overflow-x-hidden'>
				<DialogHeader>
					<DialogTitle>Import Organisations</DialogTitle>
					<DialogDescription>
						Upload a CSV or Excel file with your organisations. Ensure the file
						has the required columns.
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)}>
						<div className='grid gap-6 py-4'>
							<DownloadTemplateBanner
								onDownload={() =>
									downloadCsvFromHeaders(
										[...ORGANISATIONS_IMPORT_HEADERS],
										'organisations_import_template.csv'
									)
								}
							/>
							<OrganisationsSampleFormat
								open={showSampleFormat}
								onOpenChange={setShowSampleFormat}
							/>
							<FormField
								control={form.control}
								name='file'
								render={({ fieldState }) => (
									<FormItem>
										<label
											htmlFor='organisations-file-upload'
											className={cn(
												'relative block cursor-pointer rounded-lg border-2 border-dashed border-border p-8 text-center',
												isDragging && 'border-primary bg-primary/10',
												fieldState.error && 'border-destructive'
											)}
											onDrop={handleDrop}
											onDragOver={(e) => e.preventDefault()}
											onDragEnter={handleDragEnter}
											onDragLeave={handleDragLeave}
										>
											<FormControl>
												<div>
													<UploadCloud className='mx-auto mb-4 h-12 w-12 text-muted-foreground' />
													<p className='text-sm'>
														Drag and drop your file here, or click to browse.
													</p>
													<p className='text-muted-foreground text-xs'>
														Supports: .csv, .xlsx, .xls
													</p>
													<Input
														id='organisations-file-upload'
														type='file'
														className='sr-only'
														onChange={handleFileChange}
														accept='.csv, .xlsx, .xls'
														disabled={isPending}
													/>
												</div>
											</FormControl>
										</label>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FileUploadFormFooter
								file={file}
								form={form}
								isPending={isPending}
								apiError={apiError}
								setShowSampleFormat={setShowSampleFormat}
							/>
						</div>
						<FileUploadDialogFooter
							file={file}
							form={form}
							isPending={isPending}
							handleClose={handleClose}
						/>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}

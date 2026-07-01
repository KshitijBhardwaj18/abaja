'use client';

import type { AttachmentType, CreateRequisitionInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { FormControl, FormItem, FormLabel } from '@repo/ui/components/form';
import {
	ExternalLink,
	FileSpreadsheet,
	FileText,
	Image,
	Paperclip,
	X,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { toast } from 'sonner';

const MAX_FILES_PER_ITEM = 5;
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

interface SupportingFilesFieldProps {
	index: number;
	form: UseFormReturn<CreateRequisitionInput>;
	existingAttachments?: AttachmentType[];
	onRemoveExisting?: (attachmentId: string) => void;
}

function getFileIcon(type: string) {
	if (type.startsWith('image/')) return Image;
	if (type.includes('spreadsheet') || type.includes('excel'))
		return FileSpreadsheet;
	return FileText;
}

function formatFileSize(size: number) {
	if (size < 1024) return `${size} B`;
	if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
	return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getExtension(name: string) {
	return name.split('.').pop()?.toUpperCase() ?? '';
}

export function SupportingFilesField({
	index,
	form,
	existingAttachments = [],
	onRemoveExisting,
}: SupportingFilesFieldProps) {
	const files: File[] = form.watch(`lines.${index}.supportingFiles`) ?? [];

	const totalCount = existingAttachments.length + files.length;
	const remainingSlots = MAX_FILES_PER_ITEM - totalCount;
	const isAtLimit = remainingSlots <= 0;

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		const selected = Array.from(e.target.files ?? []);

		// Check file count limit
		if (selected.length > remainingSlots) {
			toast.error(
				`Max ${MAX_FILES_PER_ITEM} files per item. You can add ${remainingSlots} more.`
			);
			e.target.value = '';
			return;
		}

		// Check file size limit
		const oversized = selected.filter((f) => f.size > MAX_FILE_SIZE_BYTES);
		if (oversized.length > 0) {
			toast.error(
				`Files must be under ${MAX_FILE_SIZE_MB}MB: ${oversized.map((f) => f.name).join(', ')}`
			);
			e.target.value = '';
			return;
		}

		form.setValue(`lines.${index}.supportingFiles`, [...files, ...selected], {
			shouldDirty: true,
		});
		e.target.value = '';
	};

	const removeNewFile = (fileIndex: number) => {
		form.setValue(
			`lines.${index}.supportingFiles`,
			files.filter((_f, i) => i !== fileIndex),
			{ shouldDirty: true }
		);
	};

	const hasFiles = existingAttachments.length > 0 || files.length > 0;

	return (
		<FormItem>
			<div className='flex items-center gap-2'>
				<FormLabel>Supporting files</FormLabel>
				<span className='text-[11px] text-muted-foreground'>
					({totalCount}/{MAX_FILES_PER_ITEM})
				</span>
			</div>
			<FormControl>
				<label
					className={`flex items-center gap-1.5 w-fit ${isAtLimit ? 'cursor-not-allowed' : 'cursor-pointer'}`}
				>
					<input
						type='file'
						multiple
						accept='.pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx'
						className='hidden'
						onChange={handleChange}
						disabled={isAtLimit}
					/>
					<span
						className={`flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-sm transition-colors ${
							isAtLimit
								? 'text-muted-foreground/50 cursor-not-allowed'
								: 'text-muted-foreground hover:bg-accent hover:text-foreground'
						}`}
					>
						<Paperclip className='h-3.5 w-3.5' />
						Attach file
					</span>
				</label>
			</FormControl>

			{hasFiles && (
				<div className='mt-2 grid grid-cols-3 gap-2'>
					{existingAttachments.map((attachment) => {
						const Icon = getFileIcon(attachment.type);
						const ext = getExtension(attachment.name);
						return (
							<div
								key={attachment.id}
								className='relative flex flex-col items-center gap-1.5 rounded-lg border bg-muted/50 p-3 text-center group'
							>
								<div className='flex h-9 w-9 items-center justify-center rounded-md bg-background'>
									<Icon className='h-5 w-5 text-muted-foreground' />
								</div>
								<p className='w-full truncate text-xs text-foreground'>
									{attachment.name}
								</p>
								<span className='text-[10px] text-muted-foreground uppercase'>
									{ext}
								</span>
								<div className='absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity'>
									<a
										href={attachment.url}
										target='_blank'
										rel='noopener noreferrer'
										className='flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors'
									>
										<ExternalLink className='h-3 w-3' />
									</a>
									{onRemoveExisting && (
										<Button
											type='button'
											variant='ghost'
											size='icon'
											className='h-5 w-5 text-muted-foreground hover:text-destructive'
											onClick={() => onRemoveExisting(attachment.id)}
										>
											<X className='h-3 w-3' />
										</Button>
									)}
								</div>
							</div>
						);
					})}

					{files.map((file, fileIndex) => {
						const Icon = getFileIcon(file.type);
						const ext = getExtension(file.name);
						return (
							<div
								key={`new-${file.name}-${fileIndex}`}
								className='relative flex flex-col items-center gap-1.5 rounded-lg border border-dashed border-primary/30 bg-primary/5 p-3 text-center group'
							>
								<div className='flex h-9 w-9 items-center justify-center rounded-md bg-background'>
									<Icon className='h-5 w-5 text-primary' />
								</div>
								<p className='w-full truncate text-xs text-foreground'>
									{file.name}
								</p>
								<span className='text-[10px] text-muted-foreground'>
									{ext} · {formatFileSize(file.size)}
								</span>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									className='absolute top-1 right-1 h-5 w-5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity'
									onClick={() => removeNewFile(fileIndex)}
								>
									<X className='h-3 w-3' />
								</Button>
							</div>
						);
					})}
				</div>
			)}

			<p className='text-[11px] text-muted-foreground'>
				{hasFiles
					? `Max ${MAX_FILES_PER_ITEM} files, ${MAX_FILE_SIZE_MB}MB each.`
					: `Optional — PDF / image: spec, drawing, sample photo. Max ${MAX_FILES_PER_ITEM} files, ${MAX_FILE_SIZE_MB}MB each.`}
			</p>
		</FormItem>
	);
}

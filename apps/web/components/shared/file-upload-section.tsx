'use client';

import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { Paperclip, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';

interface SavedAttachment {
	id: string;
	name: string;
	url: string;
}

interface FileUploadSectionProps {
	accept?: string;
	hint?: string;
	multiple?: boolean;
	pendingFile?: File | null;
	onFileChange?: (file: File | null) => void;
	pendingFiles?: File[];
	onFilesChange?: (files: File[]) => void;
	savedAttachments?: SavedAttachment[];
	onDeleteSaved?: (id: string) => void;
}

export function FileUploadSection({
	accept = 'image/*,.pdf',
	hint = 'PNG, JPG or PDF',
	multiple = false,
	pendingFile,
	onFileChange,
	pendingFiles,
	onFilesChange,
	savedAttachments = [],
	onDeleteSaved,
}: FileUploadSectionProps) {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [deleteAttachmentId, setDeleteAttachmentId] = useState<string | null>(
		null
	);

	const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		e.stopPropagation();
		setIsDragging(false);
		const droppedFiles = Array.from(e.dataTransfer.files);
		if (multiple && onFilesChange && pendingFiles) {
			onFilesChange([...pendingFiles, ...droppedFiles]);
		} else if (onFileChange) {
			onFileChange(droppedFiles[0] ?? null);
		}
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selected = Array.from(e.target.files ?? []);
		if (multiple && onFilesChange && pendingFiles) {
			onFilesChange([...pendingFiles, ...selected]);
		} else if (onFileChange) {
			onFileChange(selected[0] ?? null);
		}
		if (fileInputRef.current) fileInputRef.current.value = '';
	};

	const removeFile = (index: number) => {
		if (onFilesChange && pendingFiles) {
			onFilesChange(pendingFiles.filter((_, i) => i !== index));
		}
	};

	return (
		<div className='space-y-2'>
			<div
				onDrop={handleDrop}
				onDragOver={(e) => e.preventDefault()}
				onDragEnter={(e) => {
					e.preventDefault();
					e.stopPropagation();
					setIsDragging(true);
				}}
				onDragLeave={(e) => {
					e.preventDefault();
					e.stopPropagation();
					setIsDragging(false);
				}}
				className={cn(
					'flex flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center text-muted-foreground transition-colors hover:bg-accent',
					isDragging && 'border-primary bg-primary/10'
				)}
			>
				<UploadCloud className='h-6 w-6' />
				<p className='text-sm'>
					Drag and drop here, or{' '}
					<label className='cursor-pointer text-primary underline-offset-2 hover:underline'>
						browse
						<input
							ref={fileInputRef}
							type='file'
							accept={accept}
							multiple={multiple}
							className='hidden'
							onChange={handleInputChange}
						/>
					</label>
				</p>
				<p className='text-xs'>{hint}</p>
			</div>

			{savedAttachments.map((a) => (
				<div
					key={a.id}
					className='flex items-center justify-between rounded-md border px-3 py-1.5 text-sm'
				>
					<a
						href={a.url}
						target='_blank'
						rel='noopener noreferrer'
						className='flex items-center gap-2 text-muted-foreground hover:text-foreground'
					>
						<Paperclip className='h-3.5 w-3.5' />
						{a.name}
					</a>
					<Button
						type='button'
						variant='ghost'
						size='icon'
						className='h-5 w-5 text-muted-foreground hover:text-destructive'
						onClick={() => setDeleteAttachmentId(a.id)}
					>
						<X className='h-3.5 w-3.5' />
					</Button>
				</div>
			))}

			{/* Single-file mode */}
			{!multiple && pendingFile && (
				<div className='flex items-center justify-between rounded-md border px-3 py-1.5 text-sm'>
					<div className='flex items-center gap-2 text-muted-foreground'>
						<Paperclip className='h-3.5 w-3.5' />
						{pendingFile.name}
					</div>
					<Button
						type='button'
						variant='ghost'
						size='icon'
						className='h-5 w-5 text-muted-foreground hover:text-destructive'
						onClick={() => onFileChange?.(null)}
					>
						<X className='h-3.5 w-3.5' />
					</Button>
				</div>
			)}

			{/* Multi-file mode */}
			{multiple &&
				pendingFiles?.map((file, idx) => (
					<div
						key={`${file.name}-${idx}`}
						className='flex items-center justify-between rounded-md border px-3 py-1.5 text-sm'
					>
						<div className='flex items-center gap-2 text-muted-foreground'>
							<Paperclip className='h-3.5 w-3.5' />
							{file.name}
						</div>
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className='h-5 w-5 text-muted-foreground hover:text-destructive'
							onClick={() => removeFile(idx)}
						>
							<X className='h-3.5 w-3.5' />
						</Button>
					</div>
				))}

			<ConfirmDialog
				open={!!deleteAttachmentId}
				onOpenChange={(open) => !open && setDeleteAttachmentId(null)}
				title='Delete attachment?'
				description='This attachment will be permanently removed. This cannot be undone.'
				confirmLabel='Delete'
				confirmVariant='destructive'
				isPending={false}
				onConfirm={() => {
					if (deleteAttachmentId) onDeleteSaved?.(deleteAttachmentId);
					setDeleteAttachmentId(null);
				}}
			/>
		</div>
	);
}

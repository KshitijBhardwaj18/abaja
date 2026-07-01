'use client';

import { Button } from '@repo/ui/components/button';
import { CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Paperclip, UploadCloud, X } from 'lucide-react';
import { useRef } from 'react';
import { SectionBadge } from './SectionBadge';
import { SectionCard } from './SectionCard';

interface AttachmentsSectionProps {
	files: File[];
	onFilesChange: (files: File[]) => void;
}

export function AttachmentsSection({
	files,
	onFilesChange,
}: AttachmentsSectionProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const done = files.length > 0;

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const selected = Array.from(e.target.files ?? []);
		onFilesChange([...files, ...selected]);
		if (inputRef.current) inputRef.current.value = '';
	};

	const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
		e.preventDefault();
		const dropped = Array.from(e.dataTransfer.files);
		onFilesChange([...files, ...dropped]);
	};

	const removeFile = (name: string) => {
		onFilesChange(files.filter((f) => f.name !== name));
	};

	return (
		<SectionCard done={done}>
			<CardHeader className='pt-4 pb-2 border-b'>
				<CardTitle className='flex items-center gap-2 text-sm font-semibold'>
					<SectionBadge n={3} done={done} />
					Attachments
				</CardTitle>
				<p className='pl-8 text-xs text-muted-foreground'>
					Optional - photos / references for the whole request.
				</p>
			</CardHeader>
			<CardContent className='pt-4 pb-4 space-y-3'>
				<div
					onDrop={handleDrop}
					onDragOver={(e) => e.preventDefault()}
					className='flex flex-col items-center justify-center gap-2 rounded-md border border-dashed px-4 py-6 text-center text-muted-foreground transition-colors hover:bg-accent'
				>
					<UploadCloud className='h-6 w-6' />
					<p className='text-sm'>
						Drag and drop files here, or{' '}
						<label className='cursor-pointer text-primary underline-offset-2 hover:underline'>
							browse
							<input
								ref={inputRef}
								type='file'
								multiple
								accept='.pdf,.png,.jpg,.jpeg,.webp'
								className='hidden'
								onChange={handleChange}
								aria-label='Attach files for the whole request'
							/>
						</label>
					</p>
					<p className='text-xs'>PDF, PNG, JPG, WEBP</p>
				</div>
				{files.length > 0 && (
					<div className='space-y-1'>
						{files.map((file) => (
							<div
								key={file.name}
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
									onClick={() => removeFile(file.name)}
								>
									<X className='h-3.5 w-3.5' />
								</Button>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</SectionCard>
	);
}

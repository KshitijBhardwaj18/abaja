'use client';

import { Button } from '@repo/ui/components/button';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import { cn } from '@repo/ui/lib/utils';
import { CloudUpload, Loader2, Stamp, X } from 'lucide-react';
import Image from 'next/image';
import type { ChangeEvent, DragEvent } from 'react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import {
	useDeleteOrgDocumentMutation,
	useUploadOrgDocumentMutation,
} from '@/queries';

type DocField = 'headerUrl' | 'footerUrl' | 'stampUrl';

interface LetterheadSectionProps {
	organisationId: string;
	headerUrl?: string | null;
	footerUrl?: string | null;
	stampUrl?: string | null;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg'];

function validateFile(file: File): string | null {
	if (!ALLOWED_TYPES.includes(file.type))
		return 'Only PNG and JPG images are allowed';
	if (file.size > MAX_FILE_SIZE) return 'File must be under 5MB';
	return null;
}

function DocumentSlot({
	label,
	url,
	organisationId,
	field,
}: {
	label: string;
	url?: string | null;
	organisationId: string;
	field: DocField;
}) {
	const uploadMutation = useUploadOrgDocumentMutation();
	const deleteMutation = useDeleteOrgDocumentMutation();
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [isDragging, setIsDragging] = useState(false);

	const displayUrl = previewUrl ?? url ?? null;
	const isUploading = uploadMutation.isPending;
	const isDeleting = deleteMutation.isPending;
	const isBusy = isUploading || isDeleting;

	const processFile = useCallback(
		(file: File) => {
			const error = validateFile(file);
			if (error) {
				toast.error(error);
				return;
			}

			setPreviewUrl(URL.createObjectURL(file));

			uploadMutation.mutate(
				{ organisationId, field, file },
				{
					onSuccess: () => {
						setPreviewUrl(null);
						toast.success(`${label} uploaded`);
					},
					onError: () => {
						setPreviewUrl(null);
					},
				}
			);
		},
		[organisationId, field, label, uploadMutation]
	);

	const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		e.target.value = '';
		processFile(file);
	};

	const handleDrop = (e: DragEvent) => {
		e.preventDefault();
		setIsDragging(false);
		if (isBusy) return;
		const file = e.dataTransfer.files[0];
		if (file) processFile(file);
	};

	const handleDragOver = (e: DragEvent) => {
		e.preventDefault();
	};

	const handleDragEnter = (e: DragEvent) => {
		e.preventDefault();
		if (!isBusy) setIsDragging(true);
	};

	const handleDragLeave = (e: DragEvent) => {
		e.preventDefault();
		setIsDragging(false);
	};

	const handleRemove = () => {
		deleteMutation.mutate(
			{ organisationId, field },
			{
				onSuccess: () => {
					setPreviewUrl(null);
					toast.success(`${label} removed`);
				},
			}
		);
	};

	return (
		<div className='space-y-2'>
			<div className='flex items-center justify-between h-6'>
				<span className='text-sm font-medium'>{label}</span>
				{displayUrl ? (
					<Button
						type='button'
						variant='ghost'
						size='sm'
						className='h-6 text-xs text-muted-foreground hover:text-destructive'
						onClick={handleRemove}
						disabled={isBusy}
					>
						{isDeleting ? (
							<Loader2 className='size-3 mr-1 animate-spin' />
						) : (
							<X className='size-3 mr-1' />
						)}
						Remove
					</Button>
				) : null}
			</div>

			{displayUrl ? (
				<a
					href={url ?? '#'}
					target='_blank'
					rel='noopener noreferrer'
					className='block rounded-lg border overflow-hidden hover:ring-2 hover:ring-primary/20 transition-all'
				>
					<Image
						src={displayUrl}
						alt={label}
						width={400}
						height={128}
						className='w-full h-32 object-contain bg-muted/30 p-2'
						unoptimized
					/>
				</a>
			) : (
				<label
					className={cn(
						'flex flex-col items-center justify-center h-32 rounded-lg border-2 border-dashed transition-colors',
						isBusy && 'cursor-not-allowed border-muted',
						!isBusy &&
							!isDragging &&
							'cursor-pointer border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50',
						isDragging && 'border-primary bg-primary/10'
					)}
					onDrop={handleDrop}
					onDragOver={handleDragOver}
					onDragEnter={handleDragEnter}
					onDragLeave={handleDragLeave}
				>
					<input
						type='file'
						accept='.png,.jpg,.jpeg'
						className='hidden'
						onChange={handleFileChange}
						disabled={isBusy}
					/>
					{isUploading ? (
						<Loader2 className='size-6 text-muted-foreground animate-spin' />
					) : (
						<>
							<CloudUpload className='size-6 text-muted-foreground mb-1.5' />
							<span className='text-xs text-muted-foreground'>
								{isDragging ? 'Drop image here' : 'Upload image (PNG, JPG)'}
							</span>
							{!isDragging && (
								<span className='text-[10px] text-muted-foreground/60 mt-0.5'>
									Max 5MB
								</span>
							)}
						</>
					)}
				</label>
			)}
		</div>
	);
}

export function LetterheadSection({
	organisationId,
	headerUrl,
	footerUrl,
	stampUrl,
}: LetterheadSectionProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 pt-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Stamp className='size-5 text-primary' />
					Letterhead & stamp
				</CardTitle>
			</CardHeader>
			<CardContent className='pt-0'>
				<div className='grid grid-cols-3 gap-6'>
					<DocumentSlot
						label='Header'
						url={headerUrl}
						organisationId={organisationId}
						field='headerUrl'
					/>
					<DocumentSlot
						label='Footer'
						url={footerUrl}
						organisationId={organisationId}
						field='footerUrl'
					/>
					<DocumentSlot
						label='Stamp'
						url={stampUrl}
						organisationId={organisationId}
						field='stampUrl'
					/>
				</div>
			</CardContent>
		</Card>
	);
}

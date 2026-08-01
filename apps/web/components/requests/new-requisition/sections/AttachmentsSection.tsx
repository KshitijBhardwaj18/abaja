'use client';

import { CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { FileUploadSection } from '@/components/shared/file-upload-section';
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
	const done = files.length > 0;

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
			<CardContent className='pt-4 pb-4'>
				<FileUploadSection
					accept='.pdf,.png,.jpg,.jpeg,.webp'
					hint='PDF, PNG, JPG, WEBP'
					multiple
					pendingFiles={files}
					onFilesChange={onFilesChange}
				/>
			</CardContent>
		</SectionCard>
	);
}

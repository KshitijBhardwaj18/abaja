'use client';

import { Download } from 'lucide-react';

interface DocumentAttachmentChipProps {
	name: string;
	url: string;
}

export function DocumentAttachmentChip({
	name,
	url,
}: DocumentAttachmentChipProps) {
	return (
		<a
			href={url}
			target='_blank'
			rel='noopener noreferrer'
			className='inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted'
		>
			<span className='max-w-[120px] truncate'>{name}</span>
			<Download className='size-3 shrink-0' />
		</a>
	);
}

'use client';

import { ImageOff } from 'lucide-react';
import Image from 'next/image';

interface ImagePreviewProps {
	label: string;
	url: string | null | undefined;
	width: number;
	height: number;
	className?: string;
}

export function ImagePreview({
	label,
	url,
	width,
	height,
	className,
}: ImagePreviewProps) {
	return (
		<div>
			<p className='text-xs text-muted-foreground mb-2'>{label}</p>
			<div
				className={`rounded-lg border border-border overflow-hidden flex items-center justify-center bg-muted/30 ${className ?? ''}`}
			>
				{url ? (
					<Image
						src={url}
						alt={label}
						width={width}
						height={height}
						className='w-full h-full object-contain'
						unoptimized
					/>
				) : (
					<div className='flex flex-col items-center gap-1.5 text-muted-foreground'>
						<ImageOff className='size-6' />
						<span className='text-xs'>No {label.toLowerCase()}</span>
					</div>
				)}
			</div>
		</div>
	);
}

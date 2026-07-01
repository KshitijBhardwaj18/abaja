'use client';

import type { ReactNode } from 'react';

interface SectionHeaderProps {
	title: string;
	description?: string;
	actions?: ReactNode;
}

export function SectionHeader({
	title,
	description,
	actions,
}: SectionHeaderProps) {
	return (
		<div className='flex items-start justify-between'>
			<div>
				<h1 className='text-2xl font-semibold tracking-tight'>{title}</h1>
				{description && (
					<p className='text-sm text-muted-foreground mt-1'>{description}</p>
				)}
			</div>
			{actions && <div className='flex items-center gap-2'>{actions}</div>}
		</div>
	);
}

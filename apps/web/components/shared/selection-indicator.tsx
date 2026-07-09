'use client';

import { Button } from '@repo/ui/components/button';

interface SelectionIndicatorProps {
	count: number;
	onClear: () => void;
}

export function SelectionIndicator({
	count,
	onClear,
}: SelectionIndicatorProps) {
	if (count === 0) return null;

	return (
		<div className='flex items-center gap-1 ml-auto'>
			<span className='text-sm font-medium whitespace-nowrap'>
				{count} selected
			</span>
			<Button
				variant='ghost'
				size='sm'
				className='text-muted-foreground'
				onClick={onClear}
			>
				Clear selection
			</Button>
		</div>
	);
}

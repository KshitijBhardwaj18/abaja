import type { ReactNode } from 'react';

interface DetailFieldProps {
	label: string;
	value: ReactNode;
	uppercase?: boolean;
}

export function DetailField({
	label,
	value,
	uppercase = false,
}: DetailFieldProps) {
	return (
		<div>
			<p
				className={`text-muted-foreground ${uppercase ? 'text-[11px] uppercase tracking-wide' : 'text-xs'}`}
			>
				{label}
			</p>
			<p className='text-sm font-medium mt-0.5'>{value || '\u2013'}</p>
		</div>
	);
}

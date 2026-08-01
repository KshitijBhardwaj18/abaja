import type { ReactNode } from 'react';

interface DetailFieldProps {
	label: string;
	value: ReactNode;
	uppercase?: boolean;
	href?: string;
	onClick?: () => void;
}

export function DetailField({
	label,
	value,
	uppercase = false,
	href,
	onClick,
}: DetailFieldProps) {
	const isClickable = !!(href || onClick);

	return (
		<div>
			<p
				className={`text-muted-foreground ${uppercase ? 'text-[11px] uppercase tracking-wide' : 'text-xs'}`}
			>
				{label}
			</p>
			{isClickable ? (
				<button
					type='button'
					className='text-sm font-medium mt-0.5 hover:underline cursor-pointer'
					onClick={onClick}
				>
					{value || '-'}
				</button>
			) : (
				<div className='text-sm font-medium mt-0.5'>{value || '-'}</div>
			)}
		</div>
	);
}

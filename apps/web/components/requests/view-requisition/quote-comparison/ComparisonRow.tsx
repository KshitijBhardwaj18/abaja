import { COMPARISON_ROW_HEIGHT } from '@repo/constants';
import type { ReactNode } from 'react';

interface ComparisonRowProps {
	children: ReactNode;
	className?: string;
}

export function ComparisonRow({
	children,
	className = '',
}: ComparisonRowProps) {
	return (
		<div
			className={`px-3 flex items-center border-b border-border/40 ${className}`}
			style={{ height: COMPARISON_ROW_HEIGHT }}
		>
			{children}
		</div>
	);
}

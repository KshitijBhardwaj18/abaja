import { Card } from '@repo/ui/components/card';
import { cn } from '@repo/ui/lib/utils';
import type { ReactNode } from 'react';

interface SectionCardProps {
	children: ReactNode;
	done: boolean;
}

export function SectionCard({ children, done }: SectionCardProps) {
	return (
		<Card
			className={cn(
				'transition-colors duration-300',
				done &&
					'border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950/30'
			)}
		>
			{children}
		</Card>
	);
}

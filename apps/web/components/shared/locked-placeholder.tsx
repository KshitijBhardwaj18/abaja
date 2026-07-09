import { Card } from '@repo/ui/components/card';
import { Lock, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface LockedPlaceholderProps {
	title: string;
	description: string;
	icon?: LucideIcon;
	children?: ReactNode;
}

export function LockedPlaceholder({
	title,
	description,
	icon: Icon = Lock,
	children,
}: LockedPlaceholderProps) {
	return (
		<Card className='rounded-2xl p-6 gap-0 shadow-none border-dashed'>
			<div className='flex flex-col items-center justify-center py-12 text-center'>
				<Icon className='size-8 text-muted-foreground/50 mb-3' />
				<h3 className='text-sm font-semibold'>{title}</h3>
				<p className='text-sm text-muted-foreground mt-1 max-w-sm'>
					{description}
				</p>
				{children}
			</div>
		</Card>
	);
}

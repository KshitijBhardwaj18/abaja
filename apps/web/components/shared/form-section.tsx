'use client';

import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface FormSectionProps {
	icon: LucideIcon;
	title: string;
	description?: string;
	headerRight?: ReactNode;
	children: ReactNode;
}

export function FormSection({
	icon: Icon,
	title,
	description,
	headerRight,
	children,
}: FormSectionProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 pt-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<div className='flex items-center justify-between'>
					<CardTitle className='flex items-center gap-2 text-base'>
						<Icon className='size-5 text-primary' />
						{title}
					</CardTitle>
					{headerRight}
				</div>
				{description && (
					<p className='text-sm text-muted-foreground mt-0.5'>{description}</p>
				)}
			</CardHeader>
			<CardContent className='pt-4'>{children}</CardContent>
		</Card>
	);
}

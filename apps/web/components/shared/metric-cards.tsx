'use client';

import { Card, CardContent } from '@repo/ui/components/card';
import { Skeleton } from '@repo/ui/components/skeleton';
import { cn } from '@repo/ui/lib/utils';
import type { ReactNode } from 'react';

export interface MetricCardProps {
	title: string;
	value: number;
	icon: ReactNode;
	valueClassName?: string;
}

export function MetricCard({
	title,
	value,
	icon,
	valueClassName,
}: MetricCardProps) {
	return (
		<Card className={cn('shadow-xs py-4 px-6!')}>
			<CardContent className='p-0!'>
				<div className='mb-3 flex items-center justify-between'>
					<p className='text-sm font-medium text-muted-foreground'>{title}</p>
					<div className='text-muted-foreground'>{icon}</div>
				</div>
				<p className={cn('text-4xl font-bold', valueClassName)}>{value}</p>
			</CardContent>
		</Card>
	);
}

export function MetricCardSkeleton() {
	return (
		<Card className={cn('shadow-xs py-4 px-6!')}>
			<CardContent className='p-0!'>
				<div className='mb-3 flex items-center justify-between'>
					<Skeleton className='h-4 w-28' />
					<Skeleton className='h-5 w-5 rounded' />
				</div>
				<Skeleton className='h-10 w-16' />
			</CardContent>
		</Card>
	);
}

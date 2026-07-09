'use client';

import { CircleCheck, CircleX, Layers } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useBoxLabelStatsQuery } from '@/queries';

export function BoxLabelMetricCards() {
	const { data: stats, isLoading } = useBoxLabelStatsQuery();

	if (isLoading) {
		return (
			<section className='grid grid-cols-1 gap-4 md:grid-cols-3'>
				<MetricCardSkeleton />
				<MetricCardSkeleton />
				<MetricCardSkeleton />
			</section>
		);
	}

	return (
		<section className='grid grid-cols-1 gap-4 md:grid-cols-3'>
			<MetricCard
				title='Total Box/Labels'
				value={stats?.total ?? 0}
				icon={<Layers className='size-5' />}
			/>
			<MetricCard
				title='Active'
				value={stats?.active ?? 0}
				icon={<CircleCheck className='size-5' />}
				valueClassName='text-teal-600 dark:text-teal-400'
			/>
			<MetricCard
				title='Inactive'
				value={stats?.inactive ?? 0}
				icon={<CircleX className='size-5' />}
				valueClassName='text-muted-foreground'
			/>
		</section>
	);
}

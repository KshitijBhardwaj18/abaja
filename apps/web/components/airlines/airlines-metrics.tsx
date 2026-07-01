'use client';

import { CheckCircle2, Plane, XCircle } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useAirlineStatsQuery } from '@/queries';

export function AirlinesMetrics() {
	const { data: stats, isLoading } = useAirlineStatsQuery();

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
				title='Total Airlines'
				value={stats?.total ?? 0}
				icon={<Plane className='size-5' />}
			/>
			<MetricCard
				title='Active'
				value={stats?.active ?? 0}
				icon={<CheckCircle2 className='size-5' />}
				valueClassName='text-emerald-600 dark:text-emerald-400'
			/>
			<MetricCard
				title='Inactive'
				value={stats?.inactive ?? 0}
				icon={<XCircle className='size-5' />}
			/>
		</section>
	);
}

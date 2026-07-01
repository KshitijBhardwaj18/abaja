'use client';

import { Layers, ShieldCheck, ShieldOff, ShieldX } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useExemptionStatsQuery } from '@/queries';

export function ExemptionsMetricCards() {
	const { data: stats, isLoading } = useExemptionStatsQuery();

	if (isLoading) {
		return (
			<section className='grid grid-cols-1 gap-4 md:grid-cols-4'>
				<MetricCardSkeleton />
				<MetricCardSkeleton />
				<MetricCardSkeleton />
				<MetricCardSkeleton />
			</section>
		);
	}

	return (
		<section className='grid grid-cols-1 gap-4 md:grid-cols-4'>
			<MetricCard
				title='Total'
				value={stats?.total ?? 0}
				icon={<Layers className='size-5' />}
			/>
			<MetricCard
				title='Active cover'
				value={stats?.activeCover ?? 0}
				icon={<ShieldCheck className='size-5' />}
				valueClassName='text-teal-600 dark:text-teal-400'
			/>
			<MetricCard
				title='Expired'
				value={stats?.expired ?? 0}
				icon={<ShieldOff className='size-5' />}
				valueClassName='text-red-600 dark:text-red-400'
			/>
			<MetricCard
				title='Used up'
				value={stats?.usedUp ?? 0}
				icon={<ShieldX className='size-5' />}
				valueClassName='text-orange-600 dark:text-orange-400'
			/>
		</section>
	);
}

'use client';

import { ArrowLeftRight, Coins, Globe, Hash } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useCurrencyStatsQuery } from '@/queries';

export function CurrencyMetrics() {
	const { data: stats, isLoading } = useCurrencyStatsQuery();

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
				title='Total Currencies'
				value={stats?.total ?? 0}
				icon={<Coins className='size-5' />}
			/>
			<MetricCard
				title='With FX Rate'
				value={stats?.withFxRate ?? 0}
				icon={<ArrowLeftRight className='size-5' />}
				valueClassName='text-emerald-600 dark:text-emerald-400'
			/>
			<MetricCard
				title='With Symbol'
				value={stats?.withSymbol ?? 0}
				icon={<Hash className='size-5' />}
			/>
			<MetricCard
				title='Countries'
				value={stats?.countries ?? 0}
				icon={<Globe className='size-5' />}
			/>
		</section>
	);
}

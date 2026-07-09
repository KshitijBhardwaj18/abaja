'use client';

import { Coins, Globe, Hash } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useCurrencyStatsQuery } from '@/queries';

export function CurrencyMetrics() {
	const { data: stats, isLoading } = useCurrencyStatsQuery();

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
				title='Total Currencies'
				value={stats?.total ?? 0}
				icon={<Coins className='size-5' />}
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

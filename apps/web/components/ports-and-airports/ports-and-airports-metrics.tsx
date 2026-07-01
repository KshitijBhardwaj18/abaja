'use client';

import { Anchor, Plane, Ship } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { usePortsAndAirportsStatsQuery } from '@/queries';

export function PortsAndAirportsMetrics() {
	const { data: stats, isLoading } = usePortsAndAirportsStatsQuery();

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
				title='Total Ports'
				value={stats?.total ?? 0}
				icon={<Anchor className='size-5' />}
			/>
			<MetricCard
				title='Airports'
				value={stats?.airports ?? 0}
				icon={<Plane className='size-5' />}
			/>
			<MetricCard
				title='Seaports'
				value={stats?.seaports ?? 0}
				icon={<Ship className='size-5' />}
			/>
		</section>
	);
}

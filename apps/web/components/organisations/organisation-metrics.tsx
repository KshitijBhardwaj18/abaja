'use client';

import { Building2, MapPin } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useOrganisationStatsQuery } from '@/queries';

export function OrganisationMetrics() {
	const { data: stats, isLoading } = useOrganisationStatsQuery();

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
				title='Organisations'
				value={stats?.totalOrganisations ?? 0}
				icon={<Building2 className='size-5' />}
			/>
			<MetricCard
				title='Sites'
				value={stats?.totalSites ?? 0}
				icon={<MapPin className='size-5' />}
			/>
			<MetricCard
				title='Active Organisations'
				value={stats?.activeOrganisations ?? 0}
				icon={<Building2 className='size-5' />}
			/>
			<MetricCard
				title='Active Sites'
				value={stats?.activeSites ?? 0}
				icon={<MapPin className='size-5' />}
			/>
		</section>
	);
}

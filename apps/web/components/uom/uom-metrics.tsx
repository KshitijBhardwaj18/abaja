'use client';

import { Layers, Layers2, Package, Weight } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useUomStatsQuery } from '@/queries';

export function UomMetrics() {
	const { data: stats, isLoading } = useUomStatsQuery();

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
				title='Total UOMs'
				value={stats?.total ?? 0}
				icon={<Layers className='size-5' />}
			/>
			<MetricCard
				title='Quantity Units'
				value={stats?.quantityUnits ?? 0}
				icon={<Layers2 className='size-5' />}
			/>
			<MetricCard
				title='Packaging Units'
				value={stats?.packagingUnits ?? 0}
				icon={<Package className='size-5' />}
			/>
			<MetricCard
				title='Weight Measurements'
				value={stats?.weightMeasurements ?? 0}
				icon={<Weight className='size-5' />}
			/>
		</section>
	);
}

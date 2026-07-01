'use client';

import { Ban, CheckCircle2, Clock, Users } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useSupplierStatsQuery } from '@/queries';

export function SuppliersMetrics() {
	const { data: stats, isLoading } = useSupplierStatsQuery();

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
				title='Total Suppliers'
				value={stats?.total ?? 0}
				icon={<Users className='size-5' />}
			/>
			<MetricCard
				title='Onboarding'
				value={stats?.onboarding ?? 0}
				icon={<Clock className='size-5' />}
				valueClassName='text-amber-600 dark:text-amber-400'
			/>
			<MetricCard
				title='Onboarded'
				value={stats?.onboarded ?? 0}
				icon={<CheckCircle2 className='size-5' />}
				valueClassName='text-emerald-600 dark:text-emerald-400'
			/>
			<MetricCard
				title='Blacklisted'
				value={stats?.blacklisted ?? 0}
				icon={<Ban className='size-5' />}
				valueClassName='text-destructive'
			/>
		</section>
	);
}

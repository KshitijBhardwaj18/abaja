'use client';

import { CheckCircle2, FileText, XCircle } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { usePayTermStatsQuery } from '@/queries';

export function PayTermsMetrics() {
	const { data: stats, isLoading } = usePayTermStatsQuery();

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
				title='Total Terms'
				value={stats?.total ?? 0}
				icon={<FileText className='size-5' />}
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

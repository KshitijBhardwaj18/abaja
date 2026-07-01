'use client';

import type { ItemTypeEnum } from '@repo/enums';
import { CheckCircle2, Clock, FileText, XCircle } from 'lucide-react';
import {
	MetricCard,
	MetricCardSkeleton,
} from '@/components/shared/metric-cards';
import { useItemStatsQuery } from '@/queries';

interface ItemsServiceMetricsProps {
	variant: ItemTypeEnum;
}

export function ItemsServiceMetrics({ variant }: ItemsServiceMetricsProps) {
	const { data: stats, isLoading } = useItemStatsQuery(variant);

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
				icon={<FileText className='size-5' />}
			/>
			<MetricCard
				title='Approved'
				value={stats?.approved ?? 0}
				icon={<CheckCircle2 className='size-5' />}
				valueClassName='text-emerald-600 dark:text-emerald-400'
			/>
			<MetricCard
				title='Pending'
				value={stats?.pending ?? 0}
				icon={<Clock className='size-5' />}
			/>
			<MetricCard
				title='Rejected'
				value={stats?.rejected ?? 0}
				icon={<XCircle className='size-5' />}
			/>
		</section>
	);
}

'use client';

import type { CategoryType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { DetailField } from '@/components/shared/detail-field';
import { StatusBadge } from '@/components/shared/status-badge';

interface CategoryDetailsProps {
	category: CategoryType;
}

export function CategoryDetails({ category }: CategoryDetailsProps) {
	return (
		<Card className='rounded-2xl p-4 gap-0 shadow-none'>
			<div className='mb-4'>
				<h2 className='text-base font-semibold'>Category details</h2>
				<p className='text-sm text-muted-foreground'>
					Master fields for this category.
				</p>
			</div>

			<div className='border-t border-border/60 pt-5 space-y-5'>
				<div className='grid grid-cols-3 gap-6'>
					<DetailField
						label='Code'
						value={<span className='font-mono'>{category.code}</span>}
					/>
					<DetailField label='Name' value={category.name} />
					<DetailField
						label='Status'
						value={<StatusBadge active={category.isActive} />}
					/>
				</div>
			</div>
		</Card>
	);
}

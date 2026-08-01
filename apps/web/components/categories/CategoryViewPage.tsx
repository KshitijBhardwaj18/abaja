'use client';

import { useParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useCategoryQuery } from '@/queries';
import { CategoryDetails } from './CategoryDetails';

export function CategoryViewPage() {
	const { id } = useParams<{ id: string }>();
	const { data: category, isLoading } = useCategoryQuery(id);

	return (
		<>
			<PageHeader
				breadcrumbs={['Master Data', 'Categories', 'View Category']}
			/>
			<div className='flex-1 min-w-0 overflow-y-auto p-6 space-y-6'>
				<FormPageHeader
					title={category?.name ?? 'View Category'}
					subtitle={category?.code ?? ''}
				/>

				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : category ? (
					<CategoryDetails category={category} />
				) : (
					<div className='text-center py-20 text-muted-foreground'>
						Category not found.
					</div>
				)}
			</div>
		</>
	);
}

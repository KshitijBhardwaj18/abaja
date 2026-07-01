'use client';
import { PageHeader } from '@/components/page-header';
import { useSession } from '@/lib/auth-client';

export default function DashboardPage() {
	const { data } = useSession();
	const name = data?.user?.name ?? '';

	return (
		<>
			<PageHeader breadcrumbs={['Dashboard']} />
			<div className='flex-1 overflow-y-auto p-6 space-y-6'>
				<div>
					<h1 className='text-xl font-semibold'>Welcome, {name}</h1>
				</div>
			</div>
		</>
	);
}

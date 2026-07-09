'use client';

import type { FreightRequestType } from '@repo/types';
import { useRouter } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import { PageHeader } from '@/components/page-header';
import { ShipmentFormInner } from './ShipmentFormInner';

interface ShipmentFormPageProps {
	mode: 'create' | 'edit';
	shipment?: FreightRequestType | null;
	isLoading?: boolean;
}

export function ShipmentFormPage({
	mode,
	shipment,
	isLoading,
}: ShipmentFormPageProps) {
	const router = useRouter();
	const breadcrumbLabel = mode === 'create' ? 'New Shipment' : 'Edit Shipment';

	return (
		<>
			<PageHeader breadcrumbs={['Shipments', breadcrumbLabel]} />
			<div className='flex-1 min-w-0 overflow-y-auto'>
				{isLoading ? (
					<div className='flex items-center justify-center py-20'>
						<GlobalLoading />
					</div>
				) : (
					<ShipmentFormInner
						key={shipment?.id ?? 'new'}
						mode={mode}
						shipment={shipment}
						onCancel={() => router.push('/shipments')}
					/>
				)}
			</div>
		</>
	);
}

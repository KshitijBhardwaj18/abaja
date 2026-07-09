'use client';

import { Card } from '@repo/ui/components/card';
import { FileText } from 'lucide-react';
import GlobalLoading from '@/app/loading';
import { useFreightPoDetailQuery } from '@/queries';

interface FreightPoDetailsProps {
	poId: string;
}

export function FreightPoDetails({ poId }: FreightPoDetailsProps) {
	const { data: po, isLoading } = useFreightPoDetailQuery(poId);

	if (isLoading) {
		return (
			<div className='relative h-24 py-8'>
				<GlobalLoading isAbsolute={false} />
			</div>
		);
	}

	if (!po) return null;

	return (
		<Card className='rounded-2xl p-5 gap-0 shadow-none'>
			<div className='flex items-center gap-2'>
				<FileText className='size-5 text-muted-foreground' />
				<h3 className='text-sm font-semibold'>Purchase order</h3>
				<span className='text-sm text-muted-foreground font-mono'>
					{po.poNumber}
				</span>
			</div>
		</Card>
	);
}

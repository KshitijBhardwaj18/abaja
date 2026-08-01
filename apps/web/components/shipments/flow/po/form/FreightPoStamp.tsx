'use client';

import type { FreightPoDetailType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import Image from 'next/image';

interface FreightPoStampProps {
	po: FreightPoDetailType;
}

export function FreightPoStamp({ po }: FreightPoStampProps) {
	const stampUrl = po.freightRequest.purchaseOrder.stampOrganisation?.stampUrl;

	if (!stampUrl) return null;

	return (
		<Card className='rounded-2xl shadow-none p-5 gap-0'>
			<div className='flex flex-col items-end'>
				<Image
					src={stampUrl}
					alt='Organisation stamp'
					width={112}
					height={112}
					className='size-28 object-contain'
				/>
				<p className='text-xs text-muted-foreground mt-2'>
					Authorised signature & stamp
				</p>
			</div>
		</Card>
	);
}

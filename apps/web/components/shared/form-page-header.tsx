'use client';

import { Button } from '@repo/ui/components/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

interface FormPageHeaderProps {
	title: string;
	subtitle?: string;
	actions?: ReactNode;
}

export function FormPageHeader({
	title,
	subtitle,
	actions,
}: FormPageHeaderProps) {
	const router = useRouter();

	return (
		<div className='flex items-start justify-between'>
			<div className='flex items-start gap-3'>
				<Button
					variant='ghost'
					size='icon'
					className='mt-0.5 size-8'
					onClick={() => router.back()}
				>
					<ArrowLeft className='size-5' />
				</Button>
				<div>
					<h1 className='text-xl font-semibold tracking-tight'>{title}</h1>
					{subtitle && (
						<p className='text-sm text-muted-foreground mt-0.5'>{subtitle}</p>
					)}
				</div>
			</div>
			{actions}
		</div>
	);
}

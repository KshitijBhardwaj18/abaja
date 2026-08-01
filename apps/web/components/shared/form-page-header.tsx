'use client';

import { Button } from '@repo/ui/components/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useUnsavedChangesConfirm } from '@/hooks/useUnsavedChangesConfirm';

interface FormPageHeaderProps {
	title: string;
	subtitle?: string;
	actions?: ReactNode;
	// When true, the back button confirms before navigating away - needed
	// because router.back() isn't caught by UnsavedChangesGuard/
	// next-navigation-guard (that library only intercepts push/replace).
	isDirty?: boolean;
}

export function FormPageHeader({
	title,
	subtitle,
	actions,
	isDirty,
}: FormPageHeaderProps) {
	const router = useRouter();
	const { confirmLeave, dialog } = useUnsavedChangesConfirm();

	const handleBack = async () => {
		if (isDirty && !(await confirmLeave())) return;
		router.back();
	};

	return (
		<div className='flex items-start justify-between'>
			<div className='flex items-start gap-3'>
				<Button
					variant='ghost'
					size='icon'
					className='mt-0.5 size-8'
					onClick={handleBack}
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
			{dialog}
		</div>
	);
}

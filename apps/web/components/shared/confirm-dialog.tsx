'use client';

import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@repo/ui/components/alert-dialog';
import { Button } from '@repo/ui/components/button';
import { Textarea } from '@repo/ui/components/textarea';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

interface ConfirmDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description: string;
	confirmLabel: string;
	cancelLabel?: string;
	confirmVariant?: 'default' | 'destructive';
	isPending: boolean;
	onConfirm: (reason?: string) => void;
	showReasonInput?: boolean;
	reasonPlaceholder?: string;
}

export function ConfirmDialog({
	open,
	onOpenChange,
	title,
	description,
	confirmLabel,
	cancelLabel = 'Cancel',
	confirmVariant = 'default',
	isPending,
	onConfirm,
	showReasonInput = false,
	reasonPlaceholder = 'Enter reason...',
}: ConfirmDialogProps) {
	const [reason, setReason] = useState('');

	const handleConfirm = () => {
		onConfirm(showReasonInput ? reason : undefined);
	};

	const handleOpenChange = (val: boolean) => {
		if (!val && !isPending) {
			setReason('');
			onOpenChange(false);
		}
	};

	return (
		<AlertDialog open={open} onOpenChange={handleOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>

				{showReasonInput && (
					<Textarea
						value={reason}
						onChange={(e) => setReason(e.target.value)}
						placeholder={reasonPlaceholder}
						className='min-h-[80px]'
					/>
				)}

				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending}>
						{cancelLabel}
					</AlertDialogCancel>
					<Button
						onClick={handleConfirm}
						disabled={isPending || (showReasonInput && !reason.trim())}
						variant={confirmVariant}
						className={
							confirmVariant === 'destructive' ? 'text-white' : 'text-white'
						}
					>
						{isPending && <Loader2 className='mr-2 size-4 animate-spin' />}
						{confirmLabel}
					</Button>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}

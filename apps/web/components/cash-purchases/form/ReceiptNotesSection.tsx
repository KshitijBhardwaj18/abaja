'use client';

import type { CashPurchaseType, CreateCashPurchaseInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';
import { FileText } from 'lucide-react';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { FileUploadSection } from '@/components/shared/file-upload-section';

interface ReceiptNotesSectionProps {
	form: UseFormReturn<CreateCashPurchaseInput>;
	cashPurchase?: CashPurchaseType | null;
	pendingReceipt: File | null;
	onReceiptChange: (file: File | null) => void;
	receiptRemoved: boolean;
	onReceiptRemoved: (removed: boolean) => void;
}

export function ReceiptNotesSection({
	form,
	cashPurchase,
	pendingReceipt,
	onReceiptChange,
	receiptRemoved,
	onReceiptRemoved,
}: ReceiptNotesSectionProps) {
	const receiptMeta = cashPurchase?.receiptMeta as {
		name?: string;
	} | null;

	const savedAttachments = useMemo(() => {
		if (!cashPurchase?.receiptUrl || receiptRemoved) return [];
		return [
			{
				id: cashPurchase.id,
				name: receiptMeta?.name ?? 'Receipt',
				url: cashPurchase.receiptUrl,
			},
		];
	}, [cashPurchase, receiptRemoved, receiptMeta]);

	const handleFileChange = (file: File | null) => {
		onReceiptChange(file);
		if (file) {
			onReceiptRemoved(false);
		}
	};

	const handleDeleteSaved = () => {
		onReceiptChange(null);
		onReceiptRemoved(true);
	};

	return (
		<Card className='overflow-hidden shadow-none px-0 pt-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<FileText className='size-5 text-primary' />
					Receipt & Notes
				</CardTitle>
			</CardHeader>
			<CardContent className='pt-0'>
				<div className='grid grid-cols-2 gap-4 items-start'>
					<FormField
						control={form.control}
						name='receiptNumber'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Receipt / voucher number</FormLabel>
								<FormControl>
									<Input
										{...field}
										value={field.value ?? ''}
										placeholder='e.g. RCPT-2291'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormItem className='col-span-2'>
						<FormLabel>Receipt / voucher scan</FormLabel>
						<FileUploadSection
							accept='image/*,.pdf'
							hint='PNG, JPG or PDF (max 10 MB)'
							pendingFile={pendingReceipt}
							onFileChange={handleFileChange}
							savedAttachments={savedAttachments}
							onDeleteSaved={handleDeleteSaved}
						/>
					</FormItem>

					<FormField
						control={form.control}
						name='notes'
						render={({ field }) => (
							<FormItem className='col-span-2'>
								<FormLabel>Notes</FormLabel>
								<FormControl>
									<Textarea
										{...field}
										value={field.value ?? ''}
										placeholder='Anything else worth recording.'
										rows={3}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</CardContent>
		</Card>
	);
}

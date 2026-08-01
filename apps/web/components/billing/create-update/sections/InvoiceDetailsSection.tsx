'use client';

import type { CreateSupplierInvoiceInput } from '@repo/types';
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
import { FileText } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';

interface InvoiceDetailsSectionProps {
	form: UseFormReturn<CreateSupplierInvoiceInput>;
	disabled?: boolean;
}

export function InvoiceDetailsSection({
	form,
	disabled = false,
}: InvoiceDetailsSectionProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<FileText className='size-5 text-primary' />
					Invoice details
				</CardTitle>
			</CardHeader>
			<CardContent className='p-5'>
				<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
					<FormField
						control={form.control}
						name='invoiceNumber'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Invoice number <RequiredStar />
								</FormLabel>
								<FormControl>
									<Input
										placeholder='e.g. INV-2026-001'
										disabled={disabled}
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='invoiceDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Invoice date</FormLabel>
								<FormControl>
									<Input type='date' disabled={disabled} {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='dueDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Pay by (due date) <RequiredStar />
								</FormLabel>
								<FormControl>
									<Input type='date' disabled={disabled} {...field} />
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

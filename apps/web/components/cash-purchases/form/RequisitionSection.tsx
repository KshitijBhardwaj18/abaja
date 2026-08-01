'use client';

import type { CreateCashPurchaseInput } from '@repo/types';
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
import { ClipboardList } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface RequisitionSectionProps {
	form: UseFormReturn<CreateCashPurchaseInput>;
	requisitionOptions: SearchableSelectOption[];
}

export function RequisitionSection({
	form,
	requisitionOptions,
}: RequisitionSectionProps) {
	return (
		<Card className='overflow-hidden shadow-none px-0 pt-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<ClipboardList className='size-5 text-primary' />
					Link to Requisition
				</CardTitle>
			</CardHeader>
			<CardContent className='pt-0'>
				<div className='grid grid-cols-2 gap-4 items-start'>
					<FormField
						control={form.control}
						name='requisitionId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Requisition <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={requisitionOptions}
										value={field.value}
										onChange={field.onChange}
										placeholder='Select requisition'
										searchPlaceholder='Search requisitions...'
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

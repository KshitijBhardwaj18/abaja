'use client';

import { PURCHASE_TYPE_OPTIONS } from '@repo/constants';
import type { LogDailyContractItemInput } from '@repo/types';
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
import { Package } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

const purchaseTypeOptions = PURCHASE_TYPE_OPTIONS.map((o) => ({
	label: o.label,
	value: o.value,
}));

interface LogItemDetailsSectionProps {
	form: UseFormReturn<LogDailyContractItemInput>;
	itemOptions: SearchableSelectOption[];
	allItems: Array<{
		id: string;
		code: string;
		name: string;
		hsCode?: string | null;
	}>;
}

export function LogItemDetailsSection({
	form,
	itemOptions,
	allItems,
}: LogItemDetailsSectionProps) {
	const watchedItemId = form.watch('itemId');
	const selectedItem = allItems.find((i) => i.id === watchedItemId);
	const hsCode = selectedItem?.hsCode ?? '';

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Package className='size-5 text-primary' />
					Item
				</CardTitle>
			</CardHeader>
			<CardContent className='p-5'>
				<div className='grid grid-cols-3 gap-4'>
					<FormField
						control={form.control}
						name='purchaseType'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Purchase type <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={purchaseTypeOptions}
										value={field.value}
										onChange={field.onChange}
										placeholder='Select type'
										searchPlaceholder='Search...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='itemId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Item name (from master) <RequiredStar />
								</FormLabel>
								<FormControl>
									<SearchableSelect
										options={itemOptions}
										value={field.value}
										onChange={field.onChange}
										placeholder='Select an item'
										searchPlaceholder='Search items...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className='space-y-1.5'>
						<FormLabel>HS code</FormLabel>
						<Input value={hsCode} readOnly disabled placeholder='—' />
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

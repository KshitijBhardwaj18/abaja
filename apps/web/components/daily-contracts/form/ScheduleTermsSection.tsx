'use client';

import { INCOTERM_OPTIONS } from '@repo/constants';
import type { CreateDailyContractInput } from '@repo/types';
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
import { CalendarClock } from 'lucide-react';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllPayTermsQuery } from '@/queries';

interface ScheduleTermsSectionProps {
	form: UseFormReturn<CreateDailyContractInput>;
}

export function ScheduleTermsSection({ form }: ScheduleTermsSectionProps) {
	const { data: payTerms = [] } = useAllPayTermsQuery();

	const incotermOptions = useMemo(
		() => INCOTERM_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
		[]
	);

	const payTermOptions = useMemo(
		() =>
			payTerms.map((pt) => {
				const description =
					pt.description.length > 40
						? `${pt.description.slice(0, 40)}…`
						: pt.description;
				return {
					label: description ? `${pt.code} — ${description}` : pt.code,
					value: pt.code,
				};
			}),
		[payTerms]
	);

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<CalendarClock className='size-5 text-primary' />
					Schedule & terms
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Contract period, expiry and payment terms.
				</p>
			</CardHeader>
			<CardContent className='p-5'>
				<div className='grid grid-cols-3 gap-4 items-start'>
					<FormField
						control={form.control}
						name='issueDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Issued date <RequiredStar />
								</FormLabel>
								<FormControl>
									<DatePicker
										value={field.value}
										onChange={(v) => field.onChange(v ?? '')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='expiryDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Expiry date <RequiredStar />
								</FormLabel>
								<FormControl>
									<DatePicker
										value={field.value}
										onChange={(v) => field.onChange(v ?? '')}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='deliveryTerms'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Delivery terms</FormLabel>
								<FormControl>
									<SearchableSelect
										options={incotermOptions}
										value={field.value ?? ''}
										onChange={field.onChange}
										placeholder='Select incoterm'
										searchPlaceholder='Search incoterms...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='paymentTerms'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Payment terms</FormLabel>
								<FormControl>
									<SearchableSelect
										options={payTermOptions}
										value={field.value ?? ''}
										onChange={field.onChange}
										placeholder='Select payment terms'
										searchPlaceholder='Search payment terms...'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='deliverTo'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Deliver to</FormLabel>
								<FormControl>
									<Input
										{...field}
										value={field.value ?? ''}
										placeholder='e.g. Barka Factory — Line 1'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>

				<div className='mt-4 space-y-4'>
					<FormField
						control={form.control}
						name='supplierContact'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Supplier contact</FormLabel>
								<FormControl>
									<Input
										{...field}
										value={field.value ?? ''}
										placeholder='Name · +968 ...'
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

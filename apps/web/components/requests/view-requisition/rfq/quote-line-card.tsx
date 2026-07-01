'use client';

import { PAYMENT_TERMS_OPTIONS } from '@repo/constants';
import type { LogQuoteFormValues, RfqLineItemType } from '@repo/types';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import type { Control } from 'react-hook-form';

interface QuoteLineCardProps {
	line: RfqLineItemType;
	idx: number;
	control: Control<LogQuoteFormValues>;
	unitPrice: number;
	taxPct: number;
	currency: string;
}

export function QuoteLineCard({
	line,
	idx,
	control,
	unitPrice,
	taxPct,
	currency,
}: QuoteLineCardProps) {
	const qty = Number(line.item.quantity ?? 1);
	const lineTotal = unitPrice * qty * (1 + taxPct / 100);

	return (
		<div className='border border-border rounded-lg p-4 space-y-3'>
			<div className='flex items-center justify-between'>
				<p className='text-sm font-medium'>{line.item.itemName}</p>
				<p className='text-xs text-muted-foreground'>
					{qty} {line.item.uom}
				</p>
			</div>

			<div className='grid grid-cols-2 gap-3'>
				<FormField
					control={control}
					name={`lines.${idx}.unitPrice`}
					render={({ field }) => (
						<FormItem>
							<FormLabel className='text-xs'>Price / UOM</FormLabel>
							<FormControl>
								<Input
									type='number'
									min={0}
									value={field.value ?? ''}
									onChange={(e) => field.onChange(Number(e.target.value))}
									placeholder='0.00'
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`lines.${idx}.taxPct`}
					render={({ field }) => (
						<FormItem>
							<FormLabel className='text-xs'>Tax · VAT %</FormLabel>
							<FormControl>
								<Input
									type='number'
									min={0}
									max={100}
									value={field.value ?? ''}
									onChange={(e) =>
										field.onChange(
											e.target.value === '' ? undefined : Number(e.target.value)
										)
									}
									placeholder='0'
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`lines.${idx}.leadTimeDays`}
					render={({ field }) => (
						<FormItem>
							<FormLabel className='text-xs'>Lead time (days)</FormLabel>
							<FormControl>
								<Input
									type='number'
									min={0}
									value={field.value ?? ''}
									onChange={(e) =>
										field.onChange(
											e.target.value === '' ? undefined : Number(e.target.value)
										)
									}
									placeholder='—'
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`lines.${idx}.paymentTerms`}
					render={({ field }) => (
						<FormItem>
							<FormLabel className='text-xs'>Payment terms</FormLabel>
							<Select
								value={field.value ?? ''}
								onValueChange={(v) => field.onChange(v || undefined)}
							>
								<FormControl>
									<SelectTrigger>
										<SelectValue placeholder='Select' />
									</SelectTrigger>
								</FormControl>
								<SelectContent>
									{PAYMENT_TERMS_OPTIONS.map((o) => (
										<SelectItem key={o.value} value={o.value}>
											{o.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			{unitPrice > 0 && (
				<div className='flex justify-between pt-1.5 border-t border-border/60'>
					<p className='text-xs text-muted-foreground'>
						Line total · incl. tax
					</p>
					<p className='text-xs font-medium'>
						{currency} {lineTotal.toFixed(3)}
					</p>
				</div>
			)}
		</div>
	);
}

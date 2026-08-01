'use client';

import { VAT_RATE_OPTIONS } from '@repo/constants';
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Coins } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import { useCurrenciesQuery } from '@/queries';

function round2(value: number) {
	return Math.round(value * 100) / 100;
}

interface AmountsSectionProps {
	form: UseFormReturn<CreateSupplierInvoiceInput>;
	onTotalWithVatRoChange: (totalWithVatRo: number) => void;
	disabled?: boolean;
}

export function AmountsSection({
	form,
	onTotalWithVatRoChange,
	disabled = false,
}: AmountsSectionProps) {
	const { data: currencies } = useCurrenciesQuery();

	const currencyOptions = useMemo(
		() =>
			(currencies ?? []).map((c) => ({ value: c.isoCode, label: c.isoCode })),
		[currencies]
	);

	const amount = form.watch('amount') ?? 0;
	const currency = form.watch('currency');
	const exchangeRate = form.watch('exchangeRate') ?? 0;
	const vatRate = form.watch('vatRate');
	const isBaseCurrency = currency === 'OMR';

	// OMR is the base currency (RO) - the exchange rate to itself is always
	// exactly 1, so lock it rather than let it drift to some other value.
	useEffect(() => {
		if (isBaseCurrency && exchangeRate !== 1) {
			form.setValue('exchangeRate', 1, { shouldValidate: true });
		}
	}, [isBaseCurrency, exchangeRate, form]);

	const vatFraction =
		VAT_RATE_OPTIONS.find((opt) => opt.value === vatRate)?.rate ?? 0;

	// Raw float math (e.g. 121 * 1.2496...) produces artifacts like
	// 151.19621999999998, which then fails the Final payable input's step
	// validation downstream in PaymentSection. Round to 2dp at the source.
	const amountRo = round2(amount * exchangeRate);
	const vatAmountRo = round2(amountRo * vatFraction);
	const totalWithVatRo = round2(amountRo + vatAmountRo);
	const totalWithVatUsd =
		exchangeRate > 0 ? round2(totalWithVatRo / exchangeRate) : 0;

	useEffect(() => {
		onTotalWithVatRoChange(totalWithVatRo);
	}, [totalWithVatRo, onTotalWithVatRoChange]);

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Coins className='size-5 text-primary' />
					Amounts
				</CardTitle>
			</CardHeader>
			<CardContent className='p-5 space-y-5'>
				<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
					<FormField
						control={form.control}
						name='amount'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Amount ({form.watch('currency')})</FormLabel>
								<FormControl>
									<Input
										type='number'
										step='0.01'
										min='0'
										value={field.value ?? ''}
										disabled={disabled}
										onChange={(e) =>
											field.onChange(
												e.target.value === ''
													? undefined
													: Math.max(0, Number(e.target.value))
											)
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='currency'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Currency</FormLabel>
								<Select
									value={field.value}
									onValueChange={field.onChange}
									disabled={disabled}
								>
									<FormControl>
										<SelectTrigger className='w-full'>
											<SelectValue placeholder='Select currency' />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{currencyOptions.map((opt) => (
											<SelectItem key={opt.value} value={opt.value}>
												{opt.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='exchangeRate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Exchange rate (1 {form.watch('currency')} → OMR){' '}
									<RequiredStar />
								</FormLabel>
								<FormControl>
									<Input
										type='number'
										step='0.0001'
										value={isBaseCurrency ? 1 : field.value || ''}
										readOnly={isBaseCurrency}
										disabled={isBaseCurrency || disabled}
										onChange={(e) =>
											field.onChange(Number(e.target.value) || 0)
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='vatRate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>VAT rate</FormLabel>
								<Select
									value={field.value}
									onValueChange={field.onChange}
									disabled={disabled}
								>
									<FormControl>
										<SelectTrigger className='w-full'>
											<SelectValue placeholder='Select VAT rate' />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{VAT_RATE_OPTIONS.map((opt) => (
											<SelectItem key={opt.value} value={opt.value}>
												{opt.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div>
						<p className='text-sm font-medium mb-1.5'>VAT amount (RO)</p>
						<Input value={`RO ${vatAmountRo.toFixed(3)}`} disabled />
					</div>

					<div>
						<p className='text-sm font-medium mb-1.5'>
							Total with VAT ({form.watch('currency')})
						</p>
						<Input
							value={`${form.watch('currency')} ${totalWithVatUsd.toFixed(2)}`}
							disabled
						/>
					</div>

					<div>
						<p className='text-sm font-medium mb-1.5'>Total with VAT (RO)</p>
						<Input value={`RO ${totalWithVatRo.toFixed(3)}`} disabled />
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

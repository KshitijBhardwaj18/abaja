'use client';

import { INCOTERM_OPTIONS } from '@repo/constants';
import { MODE_OF_TRANSPORT_LABELS, ModeOfTransportEnum } from '@repo/enums';
import type { CreatePurchaseOrderInput } from '@repo/types';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
} from '@repo/ui/components/form';
import { Textarea } from '@repo/ui/components/textarea';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllPayTermsQuery } from '@/queries';

interface PoShippingSectionProps {
	form: UseFormReturn<CreatePurchaseOrderInput>;
}

export function PoShippingSection({ form }: PoShippingSectionProps) {
	const transportOptions = useMemo(
		() =>
			Object.values(ModeOfTransportEnum).map((val) => ({
				label: MODE_OF_TRANSPORT_LABELS[val],
				value: val,
			})),
		[]
	);

	const incotermOptions = useMemo(
		() => INCOTERM_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
		[]
	);

	const { data: allPayTerms = [] } = useAllPayTermsQuery();
	const payTermOptions = useMemo(
		() =>
			allPayTerms
				.filter((p) => p.isActive)
				.map((p) => ({
					value: p.code,
					label: `${p.code} — ${p.description}`,
				})),
		[allPayTerms]
	);

	return (
		<div className='space-y-5'>
			<p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
				Shipping & Inspection
			</p>

			<div className='grid grid-cols-2 gap-4 items-start'>
				<FormField
					control={form.control}
					name='modeOfTransport'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Mode of transport</FormLabel>
							<FormControl>
								<SearchableSelect
									options={transportOptions}
									value={field.value ?? ''}
									onChange={(v) => field.onChange(v)}
									placeholder='Select mode'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='deliveryTerms'
					render={({ field }) => (
						<FormItem>
							<FormLabel>Incoterm</FormLabel>
							<FormControl>
								<SearchableSelect
									options={incotermOptions}
									value={field.value ?? ''}
									onChange={(v) => field.onChange(v)}
									placeholder='Select incoterm'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='paymentTerms'
					render={({ field }) => (
						<FormItem className='col-span-2'>
							<FormLabel>Payment terms</FormLabel>
							<FormControl>
								<SearchableSelect
									options={payTermOptions}
									value={field.value ?? ''}
									onChange={(v) => field.onChange(v)}
									placeholder='Select payment terms'
									searchPlaceholder='Search...'
									emptyMessage='No payment terms found.'
								/>
							</FormControl>
						</FormItem>
					)}
				/>

				<FormField
					control={form.control}
					name='inspectionTerms'
					render={({ field }) => (
						<FormItem className='col-span-2'>
							<FormLabel>Inspection</FormLabel>
							<FormControl>
								<Textarea
									{...field}
									value={field.value ?? ''}
									placeholder='Inspection terms and requirements...'
									className='min-h-[100px]'
								/>
							</FormControl>
						</FormItem>
					)}
				/>
			</div>
		</div>
	);
}

'use client';

import type { CreateCashPurchaseInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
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
import { Package, Plus, Trash2 } from 'lucide-react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface ItemsSectionProps {
	form: UseFormReturn<CreateCashPurchaseInput>;
	itemOptions: SearchableSelectOption[];
	uomOptions: SearchableSelectOption[];
}

export function ItemsSection({
	form,
	itemOptions,
	uomOptions,
}: ItemsSectionProps) {
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'items',
	});

	const watchedItems = form.watch('items');
	const totalAmount = (watchedItems ?? []).reduce(
		(sum: number, item: { quantity?: number; amount?: number }) =>
			sum + (Number(item.quantity) || 0) * (Number(item.amount) || 0),
		0
	);

	return (
		<Card className='overflow-hidden shadow-none px-0 pt-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Package className='size-5 text-primary' />
					What was bought
				</CardTitle>
			</CardHeader>
			<CardContent className='pt-0 space-y-4'>
				{fields.map((field, index) => (
					<div key={field.id} className='rounded-xl border border-border p-4'>
						<div className='flex items-center justify-between mb-4'>
							<div className='flex items-center gap-2'>
								<span className='size-6 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-semibold'>
									{index + 1}
								</span>
								<span className='text-sm font-medium'>Item {index + 1}</span>
							</div>
							<Button
								type='button'
								variant='ghost'
								size='sm'
								className='text-muted-foreground hover:text-destructive gap-1.5'
								onClick={() => remove(index)}
								disabled={fields.length <= 1}
							>
								<Trash2 className='size-4' />
								Remove
							</Button>
						</div>

						<div className='grid grid-cols-3 gap-4 items-start'>
							<FormField
								control={form.control}
								name={`items.${index}.itemId`}
								render={({ field: f }) => (
									<FormItem className='col-span-3'>
										<FormLabel>
											Item <RequiredStar />
										</FormLabel>
										<FormControl>
											<SearchableSelect
												options={itemOptions}
												value={f.value}
												onChange={f.onChange}
												placeholder='Select an item'
												searchPlaceholder='Search items...'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name={`items.${index}.quantity`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Quantity <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												type='number'
												step='any'
												min={0}
												placeholder='0'
												value={f.value ?? ''}
												onChange={(e) =>
													f.onChange(
														e.target.value === '' ? 0 : Number(e.target.value)
													)
												}
												onBlur={f.onBlur}
												name={f.name}
												ref={f.ref}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name={`items.${index}.uom`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											UOM <RequiredStar />
										</FormLabel>
										<FormControl>
											<SearchableSelect
												options={uomOptions}
												value={f.value}
												onChange={f.onChange}
												placeholder='Unit'
												searchPlaceholder='Search...'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name={`items.${index}.amount`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Amount (OMR) <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												type='number'
												step='any'
												min={0}
												placeholder='0.000'
												value={f.value ?? ''}
												onChange={(e) =>
													f.onChange(
														e.target.value === '' ? 0 : Number(e.target.value)
													)
												}
												onBlur={f.onBlur}
												name={f.name}
												ref={f.ref}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
				))}

				<button
					type='button'
					className='w-full rounded-xl border border-dashed border-border py-3 text-sm text-muted-foreground hover:bg-muted/50 transition-colors flex items-center justify-center gap-1.5'
					onClick={() =>
						append({
							itemId: '',
							quantity: 1,
							uom: '',
							amount: 0,
						})
					}
				>
					<Plus className='size-4' />
					Add another item
				</button>

				<div className='flex justify-end pt-2 border-t border-border'>
					<p className='text-sm'>
						Total{' '}
						<span className='font-bold'>
							OMR{' '}
							{totalAmount.toLocaleString('en-OM', {
								minimumFractionDigits: 3,
								maximumFractionDigits: 3,
							})}
						</span>
					</p>
				</div>
			</CardContent>
		</Card>
	);
}

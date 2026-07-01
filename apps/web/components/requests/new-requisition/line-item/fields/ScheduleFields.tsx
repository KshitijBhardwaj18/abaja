'use client';

import type { CreateRequisitionInput, UomType } from '@repo/types';
import { Combobox } from '@repo/ui/components/combobox';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import type { Control } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';

interface ScheduleFieldsProps {
	index: number;
	control: Control<CreateRequisitionInput>;
	isItems: boolean;
	uoms: UomType[];
}

export function ScheduleFields({
	index,
	control,
	isItems,
	uoms,
}: ScheduleFieldsProps) {
	return (
		<>
			{/* Need-by date | Quantity */}
			<div className='grid grid-cols-2 gap-4'>
				<FormField
					control={control}
					name={`lines.${index}.needByDate`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>
								Need-by date <span className='text-destructive'>*</span>
							</FormLabel>
							<FormControl>
								<DatePicker
									value={field.value}
									onChange={field.onChange}
									placeholder='When is it needed?'
									minDate={new Date()}
									buttonClassName='bg-background hover:bg-background'
								/>
							</FormControl>
							<p className='text-[11px] text-muted-foreground'>
								When it&apos;s needed.
							</p>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`lines.${index}.quantity`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>
								{isItems ? 'Quantity' : 'Quantity needed'}{' '}
								<span className='text-destructive'>*</span>
							</FormLabel>
							<FormControl>
								<Input
									type='number'
									min='1'
									className='bg-background'
									name={field.name}
									ref={field.ref}
									onBlur={field.onBlur}
									value={
										Number.isNaN(field.value) || field.value == null
											? ''
											: field.value
									}
									onChange={(e) => field.onChange(e.target.valueAsNumber)}
								/>
							</FormControl>
							<p className='text-[11px] text-muted-foreground'>
								{isItems
									? 'How many you need.'
									: 'How much of the service (hours, visits, units).'}
							</p>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<div className='grid grid-cols-2 gap-4'>
				<FormField
					control={control}
					name={`lines.${index}.uom`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>
								UOM <span className='text-destructive'>*</span>
							</FormLabel>
							<FormControl>
								<Combobox
									options={uoms.map((uom) => ({
										value: uom.uom,
										label: `${uom.uom} · ${uom.uomDesc}`,
									}))}
									value={field.value}
									onValueChange={field.onChange}
									placeholder='Select UOM'
									searchPlaceholder='Search UOMs...'
									emptyText='No UOMs found.'
									className='w-full bg-background'
								/>
							</FormControl>
							<p className='text-[11px] text-muted-foreground'>
								Unit of measure.
							</p>
							<FormMessage />
						</FormItem>
					)}
				/>
				{isItems && (
					<FormItem>
						<FormLabel>Available stock</FormLabel>
						<FormControl>
							<Input className='bg-background' placeholder='' />
						</FormControl>
						<p className='text-[11px] text-muted-foreground'>
							On-hand quantity, if known.
						</p>
					</FormItem>
				)}
			</div>
		</>
	);
}

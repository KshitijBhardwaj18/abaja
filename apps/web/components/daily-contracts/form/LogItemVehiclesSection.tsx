'use client';

import type { LogDailyContractItemInput } from '@repo/types';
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Plus, Trash2, Truck } from 'lucide-react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import SearchableSelect from '@/components/general/SearchableSelect';

interface LogItemVehiclesSectionProps {
	form: UseFormReturn<LogDailyContractItemInput>;
	uomOptions: SearchableSelectOption[];
}

export function LogItemVehiclesSection({
	form,
	uomOptions,
}: LogItemVehiclesSectionProps) {
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'vehicles',
	});

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<div className='flex items-center justify-between'>
					<div>
						<CardTitle className='flex items-center gap-2 text-base'>
							<Truck className='size-5 text-primary' />
							Vehicles
						</CardTitle>
						<p className='text-sm text-muted-foreground mt-0.5'>
							Split the load across trucks/tankers — vehicle number, trip number
							and the value each carries.
						</p>
					</div>
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={() =>
							append({
								vehicleType: '',
								vehicleNumber: '',
								tripNumber: '',
								quantity: 0,
								uom: '',
								rate: 0,
								amount: 0,
							})
						}
					>
						<Plus className='size-4 mr-1' />
						Add vehicle
					</Button>
				</div>
			</CardHeader>
			<CardContent className='p-5 space-y-4'>
				{fields.length === 0 && (
					<p className='text-sm text-muted-foreground text-center py-6'>
						No vehicles added yet. Click &quot;Add vehicle&quot; to get started.
					</p>
				)}

				{fields.map((field, index) => (
					<div
						key={field.id}
						className='rounded-xl border border-border p-4 space-y-4'
					>
						<div className='flex items-center justify-between'>
							<span className='text-sm font-medium'>Vehicle {index + 1}</span>
							<Button
								type='button'
								variant='ghost'
								size='sm'
								className='text-muted-foreground hover:text-destructive gap-1.5'
								onClick={() => remove(index)}
							>
								<Trash2 className='size-4' />
							</Button>
						</div>

						<div className='grid grid-cols-7 gap-3 items-start'>
							<FormField
								control={form.control}
								name={`vehicles.${index}.vehicleType`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Vehicle <RequiredStar />
										</FormLabel>
										<Select value={f.value} onValueChange={f.onChange}>
											<FormControl>
												<SelectTrigger className='w-full'>
													<SelectValue placeholder='Select' />
												</SelectTrigger>
											</FormControl>
											<SelectContent>
												<SelectItem value='Truck'>Truck</SelectItem>
												<SelectItem value='Tanker'>Tanker</SelectItem>
											</SelectContent>
										</Select>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name={`vehicles.${index}.vehicleNumber`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Vehicle number <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												placeholder='e.g. AB 1234'
												value={f.value}
												onChange={f.onChange}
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
								name={`vehicles.${index}.tripNumber`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>Trip number</FormLabel>
										<FormControl>
											<Input
												placeholder='e.g. T-001'
												value={f.value ?? ''}
												onChange={f.onChange}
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
								name={`vehicles.${index}.quantity`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Qty <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												type='number'
												step='1'
												min={0}
												placeholder='0'
												value={f.value ?? ''}
												onChange={(e) =>
													f.onChange(
														e.target.value === ''
															? 0
															: Number.parseInt(e.target.value, 10)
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
								name={`vehicles.${index}.uom`}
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
								name={`vehicles.${index}.rate`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Rate (OMR) <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												type='number'
												step='0.001'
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

							<FormField
								control={form.control}
								name={`vehicles.${index}.amount`}
								render={({ field: f }) => (
									<FormItem>
										<FormLabel>
											Amount (OMR) <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												type='number'
												step='0.001'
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
			</CardContent>
		</Card>
	);
}

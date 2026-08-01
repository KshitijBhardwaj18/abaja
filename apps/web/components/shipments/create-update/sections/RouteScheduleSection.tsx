'use client';

import { ModeOfTransportEnum } from '@repo/enums';
import type { CreateFreightRequestInput } from '@repo/types';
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
import { Route } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { AirportPortSelect } from '@/components/general/AirportPortSelect';
import { DatePicker } from '@/components/general/DatePicker';
import RequiredStar from '@/components/general/RequiredStar';

interface RouteScheduleSectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
}

export function RouteScheduleSection({ form }: RouteScheduleSectionProps) {
	const modeOfTransport = form.watch('modeOfTransport');
	const isSea = modeOfTransport === ModeOfTransportEnum.SEA;
	const isRoad = modeOfTransport === ModeOfTransportEnum.ROAD;
	const showPortFields = isSea || modeOfTransport === ModeOfTransportEnum.AIR;
	const showCityFields =
		isRoad || modeOfTransport === ModeOfTransportEnum.COURIER;

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Route className='size-5 text-primary' />
					Route & schedule
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Origin, destination and key dates.
				</p>
			</CardHeader>
			<CardContent className='p-5'>
				<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
					{showPortFields && (
						<>
							<FormField
								control={form.control}
								name='pol'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											{isSea
												? 'POL - Port of Loading'
												: 'POL - Airport of Loading'}{' '}
											<RequiredStar />
										</FormLabel>
										<FormControl>
											<AirportPortSelect
												value={field.value ?? ''}
												onChange={field.onChange}
												placeholder={
													isSea
														? 'POL - Port of Loading'
														: 'POL - Airport of Loading'
												}
												searchPlaceholder='Search...'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name='pod'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											{isSea
												? 'POD - Port of Discharge'
												: 'POD - Airport of Discharge'}{' '}
											<RequiredStar />
										</FormLabel>
										<FormControl>
											<AirportPortSelect
												value={field.value ?? ''}
												onChange={field.onChange}
												placeholder={
													isSea
														? 'POD - Port of Discharge'
														: 'POD - Airport of Discharge'
												}
												searchPlaceholder='Search...'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</>
					)}

					{showCityFields && (
						<>
							<FormField
								control={form.control}
								name='originCity'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											{isRoad ? 'Origin (city)' : 'Origin'} <RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												{...field}
												value={field.value ?? ''}
												placeholder='Origin city'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name='destinationCity'
								render={({ field }) => (
									<FormItem>
										<FormLabel>
											{isRoad ? 'Destination (city)' : 'Destination'}{' '}
											<RequiredStar />
										</FormLabel>
										<FormControl>
											<Input
												{...field}
												value={field.value ?? ''}
												placeholder='Destination city'
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</>
					)}

					{isRoad && (
						<FormField
							control={form.control}
							name='borderCrossing'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Border crossing <RequiredStar />
									</FormLabel>
									<FormControl>
										<Input
											{...field}
											value={field.value ?? ''}
											placeholder='Select crossing'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}

					<FormField
						control={form.control}
						name='cargoReadyDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Cargo ready date <RequiredStar />
								</FormLabel>
								<FormControl>
									<DatePicker
										value={field.value}
										onChange={(v) => field.onChange(v ?? '')}
										placeholder='dd/mm/yyyy'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='needByDate'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Need-by date <RequiredStar />
								</FormLabel>
								<FormControl>
									<DatePicker
										value={field.value}
										onChange={(v) => field.onChange(v ?? '')}
										placeholder='dd/mm/yyyy'
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name='quoteDeadline'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Quote deadline <RequiredStar />
								</FormLabel>
								<FormControl>
									<DatePicker
										value={field.value}
										onChange={(v) => field.onChange(v ?? '')}
										placeholder='dd/mm/yyyy'
										minDate={new Date()}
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

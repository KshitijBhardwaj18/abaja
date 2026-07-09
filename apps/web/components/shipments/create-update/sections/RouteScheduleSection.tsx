'use client';

import type { CreateFreightRequestInput } from '@repo/types';
import { Card, CardContent, CardTitle } from '@repo/ui/components/card';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import type { UseFormReturn } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllPortsAndAirportsQuery } from '@/queries';

interface RouteScheduleSectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
}

export function RouteScheduleSection({ form }: RouteScheduleSectionProps) {
	const { data: portsAndAirports } = useAllPortsAndAirportsQuery();

	const modeOfTransport = form.watch('modeOfTransport');
	const isSea = modeOfTransport === 'BY_SEA';
	const isRoad = modeOfTransport === 'BY_ROAD';
	const showPortFields = isSea || modeOfTransport === 'BY_AIR';
	const showCityFields = isRoad || modeOfTransport === 'BY_COURIER';

	const portOptions = (portsAndAirports ?? []).map((p) => ({
		value: p.code,
		label: `${p.code} - ${p.name}`,
	}));

	return (
		<Card className='shadow-none p-4'>
			<CardContent className='space-y-4 p-0'>
				<CardTitle className='text-base'>Route & schedule</CardTitle>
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
												? 'POL — Port of Loading'
												: 'POL — Airport of Loading'}{' '}
											<RequiredStar />
										</FormLabel>
										<FormControl>
											<SearchableSelect
												options={portOptions}
												value={field.value ?? ''}
												onChange={field.onChange}
												placeholder={
													isSea
														? 'POL — Port of Loading'
														: 'POL — Airport of Loading'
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
												? 'POD — Port of Discharge'
												: 'POD — Airport of Discharge'}{' '}
											<RequiredStar />
										</FormLabel>
										<FormControl>
											<SearchableSelect
												options={portOptions}
												value={field.value ?? ''}
												onChange={field.onChange}
												placeholder={
													isSea
														? 'POD — Port of Discharge'
														: 'POD — Airport of Discharge'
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
								<p className='text-xs text-muted-foreground'>
									Cannot be earlier than today.
								</p>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			</CardContent>
		</Card>
	);
}

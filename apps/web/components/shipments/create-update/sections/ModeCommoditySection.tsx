'use client';

import {
	COMMODITY_OPTIONS,
	LOAD_TYPE_OPTIONS,
	MODE_OF_TRANSPORT_OPTIONS,
	SERVICE_LEVEL_OPTIONS,
} from '@repo/constants';
import type { CreateFreightRequestInput } from '@repo/types';
import { Card, CardContent, CardTitle } from '@repo/ui/components/card';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllContainerTypesQuery } from '@/queries';

interface ModeCommoditySectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
}

export function ModeCommoditySection({ form }: ModeCommoditySectionProps) {
	const { data: containerTypes } = useAllContainerTypesQuery();

	const modeOfTransport = form.watch('modeOfTransport');
	const isSea = modeOfTransport === 'BY_SEA';
	const isRoad = modeOfTransport === 'BY_ROAD';
	const isCourier = modeOfTransport === 'BY_COURIER';

	const containerTypeOptions = (containerTypes ?? []).map((ct) => ({
		value: ct.id,
		label: ct.name,
	}));

	return (
		<Card className='shadow-none p-4'>
			<CardContent className='space-y-4 p-0'>
				<CardTitle className='text-base'>Mode & commodity</CardTitle>
				<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
					<FormField
						control={form.control}
						name='modeOfTransport'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Mode of transport <RequiredStar />
								</FormLabel>
								<Select value={field.value} onValueChange={field.onChange}>
									<FormControl>
										<SelectTrigger className='w-full'>
											<SelectValue placeholder='Select mode' />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{MODE_OF_TRANSPORT_OPTIONS.map((opt) => (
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

					{isSea && (
						<FormField
							control={form.control}
							name='containerTypeId'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Container type <RequiredStar />
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={containerTypeOptions}
											value={field.value ?? ''}
											onChange={field.onChange}
											placeholder='Select container type'
											searchPlaceholder='Search container types...'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					)}

					{isRoad && (
						<FormField
							control={form.control}
							name='loadType'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Load type <RequiredStar />
									</FormLabel>
									<Select
										value={field.value ?? ''}
										onValueChange={field.onChange}
									>
										<FormControl>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select load type' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{LOAD_TYPE_OPTIONS.map((opt) => (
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
					)}

					{isCourier && (
						<FormField
							control={form.control}
							name='serviceLevel'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Service level <RequiredStar />
									</FormLabel>
									<Select
										value={field.value ?? ''}
										onValueChange={field.onChange}
									>
										<FormControl>
											<SelectTrigger className='w-full'>
												<SelectValue placeholder='Select service level' />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{SERVICE_LEVEL_OPTIONS.map((opt) => (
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
					)}

					<FormField
						control={form.control}
						name='commodity'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Commodity / nature <RequiredStar />
								</FormLabel>
								<Select
									value={field.value ?? ''}
									onValueChange={field.onChange}
								>
									<FormControl>
										<SelectTrigger className='w-full'>
											<SelectValue placeholder='Select nature' />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{COMMODITY_OPTIONS.map((opt) => (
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
				</div>
			</CardContent>
		</Card>
	);
}

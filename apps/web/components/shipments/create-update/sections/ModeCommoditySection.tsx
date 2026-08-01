'use client';

import {
	COMMODITY_OPTIONS,
	LOAD_TYPE_OPTIONS,
	MODE_OF_TRANSPORT_OPTIONS,
	SERVICE_LEVEL_OPTIONS,
} from '@repo/constants';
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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@repo/ui/components/select';
import { Ship } from 'lucide-react';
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
	const isSea = modeOfTransport === ModeOfTransportEnum.SEA;
	const isRoad = modeOfTransport === ModeOfTransportEnum.ROAD;
	const isCourier = modeOfTransport === ModeOfTransportEnum.COURIER;

	const containerTypeOptions = (containerTypes ?? []).map((ct) => ({
		value: ct.id,
		label: ct.name,
	}));

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Ship className='size-5 text-primary' />
					Mode & commodity
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Transport mode, commodity type and service level.
				</p>
			</CardHeader>
			<CardContent className='p-5'>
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

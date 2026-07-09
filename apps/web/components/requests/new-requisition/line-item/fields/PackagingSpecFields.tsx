'use client';

import {
	CARTON_BOX_TYPE_OPTIONS,
	CARTON_FLUTE_TYPE_OPTIONS,
	CARTON_PRINT_FINISH_OPTIONS,
	CARTON_TOP_LINER_OPTIONS,
} from '@repo/constants';
import type { CreateRequisitionInput } from '@repo/types';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { useMemo } from 'react';
import { type Control, useWatch } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllCartonsQuery } from '@/queries';
import { BoxSpecField } from './BoxSpecField';

const toOptions = (values: readonly string[]) =>
	values.map((v) => ({ label: v, value: v }));

const CARTON_BOX_TYPE_SELECT_OPTIONS = toOptions(CARTON_BOX_TYPE_OPTIONS);
const CARTON_FLUTE_TYPE_SELECT_OPTIONS = toOptions(CARTON_FLUTE_TYPE_OPTIONS);
const CARTON_TOP_LINER_SELECT_OPTIONS = toOptions(CARTON_TOP_LINER_OPTIONS);
const CARTON_PRINT_FINISH_SELECT_OPTIONS = toOptions(
	CARTON_PRINT_FINISH_OPTIONS
);

interface PackagingSpecFieldsProps {
	index: number;
	control: Control<CreateRequisitionInput>;
	setValue: (name: string, value: unknown) => void;
	showCartonSpec: boolean;
	showBoxSpec: boolean;
}

export function PackagingSpecFields({
	index,
	control,
	setValue,
	showCartonSpec,
	showBoxSpec,
}: PackagingSpecFieldsProps) {
	if (!showCartonSpec && !showBoxSpec) return null;

	return (
		<>
			{showCartonSpec && (
				<CartonSpecField index={index} control={control} setValue={setValue} />
			)}
			{showBoxSpec && (
				<BoxSpecField index={index} control={control} setValue={setValue} />
			)}
		</>
	);
}

function CartonSpecField({
	index,
	control,
	setValue,
}: {
	index: number;
	control: Control<CreateRequisitionInput>;
	setValue: (name: string, value: unknown) => void;
}) {
	const { data: cartons = [] } = useAllCartonsQuery();
	const cartonSpec = useWatch({ control, name: `lines.${index}.cartonSpec` });
	const enabled = !!cartonSpec;

	const cartonOptions = useMemo(
		() =>
			cartons.map((c) => ({
				label: `${c.name ?? c.code} · ${c.code}`,
				value: c.id,
			})),
		[cartons]
	);

	const path = (field: string) => `lines.${index}.cartonSpec.${field}`;

	const handleCartonSelect = (cartonId: string) => {
		const carton = cartons.find((c) => c.id === cartonId);
		if (!carton) return;
		setValue(`lines.${index}.cartonSpec`, {
			sourceCartonId: carton.id,
			boxType: carton.boxType ?? undefined,
			fluteType: carton.fluteType ?? undefined,
			plyCount: carton.plyCount ?? undefined,
			topLiner: carton.topLiner ?? undefined,
			printFinish: carton.printFinish ?? undefined,
			gsm: carton.gsm ?? undefined,
			lengthMm: carton.lengthMm ?? undefined,
			widthMm: carton.widthMm ?? undefined,
			heightMm: carton.heightMm ?? undefined,
		});
	};

	return (
		<div className='rounded-lg border border-border p-4 space-y-4 bg-background'>
			<div className='flex items-start justify-between gap-3'>
				<div>
					<p className='text-sm font-medium'>Carton specification</p>
					<p className='text-[11px] text-muted-foreground'>
						Turn on to add the carton's board spec.
					</p>
				</div>
				<Switch
					checked={enabled}
					onCheckedChange={(checked) => {
						setValue(`lines.${index}.cartonSpec`, checked ? {} : undefined);
					}}
				/>
			</div>

			{enabled && (
				<div className='space-y-4'>
					<FormItem>
						<FormLabel>Use a saved carton</FormLabel>
						<FormControl>
							<SearchableSelect
								options={cartonOptions}
								value={cartonSpec?.sourceCartonId ?? ''}
								onChange={handleCartonSelect}
								placeholder='Pick a carton to prefill (optional)'
								searchPlaceholder='Search cartons...'
								className='w-full bg-background'
							/>
						</FormControl>
						<p className='text-[11px] text-muted-foreground'>
							Optional — prefills the spec below; you can still edit every
							field.
						</p>
					</FormItem>

					<div className='grid grid-cols-2 gap-4'>
						<FormField
							control={control}
							name={path('boxType') as `lines.${number}.cartonSpec.boxType`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Box type</FormLabel>
									<FormControl>
										<SearchableSelect
											options={CARTON_BOX_TYPE_SELECT_OPTIONS}
											value={(field.value as string) ?? ''}
											onChange={field.onChange}
											placeholder='Select box type'
											searchPlaceholder='Search box types...'
											className='w-full bg-background'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={path('fluteType') as `lines.${number}.cartonSpec.fluteType`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Flute type</FormLabel>
									<FormControl>
										<SearchableSelect
											options={CARTON_FLUTE_TYPE_SELECT_OPTIONS}
											value={(field.value as string) ?? ''}
											onChange={field.onChange}
											placeholder='Select flute'
											searchPlaceholder='Search flute types...'
											className='w-full bg-background'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={path('plyCount') as `lines.${number}.cartonSpec.plyCount`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Ply</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											className='bg-background'
											placeholder='e.g. 3'
											value={(field.value as number | undefined) ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={path('topLiner') as `lines.${number}.cartonSpec.topLiner`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Top liner</FormLabel>
									<FormControl>
										<SearchableSelect
											options={CARTON_TOP_LINER_SELECT_OPTIONS}
											value={(field.value as string) ?? ''}
											onChange={field.onChange}
											placeholder='Select liner'
											searchPlaceholder='Search liners...'
											className='w-full bg-background'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={
								path('printFinish') as `lines.${number}.cartonSpec.printFinish`
							}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Print finish</FormLabel>
									<FormControl>
										<SearchableSelect
											options={CARTON_PRINT_FINISH_SELECT_OPTIONS}
											value={(field.value as string) ?? ''}
											onChange={field.onChange}
											placeholder='Select finish'
											searchPlaceholder='Search finishes...'
											className='w-full bg-background'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={path('gsm') as `lines.${number}.cartonSpec.gsm`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>GSM</FormLabel>
									<FormControl>
										<Input
											type='number'
											min={1}
											className='bg-background'
											placeholder='e.g. 559'
											value={(field.value as number | undefined) ?? ''}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormItem>
						<FormLabel>Dimensions (mm)</FormLabel>
						<div className='flex items-center gap-2'>
							<FormField
								control={control}
								name={path('lengthMm') as `lines.${number}.cartonSpec.lengthMm`}
								render={({ field }) => (
									<Input
										type='number'
										min={1}
										className='bg-background'
										placeholder='Length'
										value={(field.value as number | undefined) ?? ''}
										onChange={(e) =>
											field.onChange(
												e.target.value === ''
													? undefined
													: Number(e.target.value)
											)
										}
									/>
								)}
							/>
							<span className='text-muted-foreground'>×</span>
							<FormField
								control={control}
								name={path('widthMm') as `lines.${number}.cartonSpec.widthMm`}
								render={({ field }) => (
									<Input
										type='number'
										min={1}
										className='bg-background'
										placeholder='Width'
										value={(field.value as number | undefined) ?? ''}
										onChange={(e) =>
											field.onChange(
												e.target.value === ''
													? undefined
													: Number(e.target.value)
											)
										}
									/>
								)}
							/>
							<span className='text-muted-foreground'>×</span>
							<FormField
								control={control}
								name={path('heightMm') as `lines.${number}.cartonSpec.heightMm`}
								render={({ field }) => (
									<Input
										type='number'
										min={1}
										className='bg-background'
										placeholder='Height'
										value={(field.value as number | undefined) ?? ''}
										onChange={(e) =>
											field.onChange(
												e.target.value === ''
													? undefined
													: Number(e.target.value)
											)
										}
									/>
								)}
							/>
						</div>
						<p className='text-[11px] text-muted-foreground'>
							Length × Width × Height.
						</p>
					</FormItem>
				</div>
			)}
		</div>
	);
}

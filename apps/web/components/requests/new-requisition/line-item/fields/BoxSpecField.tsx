'use client';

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
import { useAllBoxLabelsQuery } from '@/queries';

interface BoxSpecFieldProps {
	index: number;
	control: Control<CreateRequisitionInput>;
	setValue: (name: string, value: unknown) => void;
}

export function BoxSpecField({ index, control, setValue }: BoxSpecFieldProps) {
	const { data: boxLabels = [] } = useAllBoxLabelsQuery();
	const boxSpec = useWatch({ control, name: `lines.${index}.boxSpec` });
	const enabled = !!boxSpec;

	const boxOptions = useMemo(
		() =>
			boxLabels.map((b) => ({
				label: `${b.description} · ${b.code}`,
				value: b.id,
			})),
		[boxLabels]
	);

	const path = (field: string) => `lines.${index}.boxSpec.${field}`;

	const handleBoxSelect = (boxId: string) => {
		const box = boxLabels.find((b) => b.id === boxId);
		if (!box) return;
		setValue(`lines.${index}.boxSpec`, {
			sourceBoxLabelId: box.id,
			code: box.code ?? undefined,
			refNumber: box.refNumber ?? undefined,
			description: box.description ?? undefined,
			sizeL: box.sizeL ?? undefined,
			sizeB: box.sizeB ?? undefined,
			sizeH: box.sizeH ?? undefined,
			colour: box.colour ?? undefined,
			board: box.board ?? undefined,
		});
	};

	return (
		<div className='rounded-lg border border-border p-4 space-y-4 bg-background'>
			<div className='flex items-start justify-between gap-3'>
				<div>
					<p className='text-sm font-medium'>Box specification</p>
					<p className='text-[11px] text-muted-foreground'>
						Turn on to add the box / label spec from the Box Master.
					</p>
				</div>
				<Switch
					checked={enabled}
					onCheckedChange={(checked) => {
						setValue(`lines.${index}.boxSpec`, checked ? {} : undefined);
					}}
				/>
			</div>

			{enabled && (
				<div className='space-y-4'>
					<FormItem>
						<FormLabel>Use a saved box</FormLabel>
						<FormControl>
							<SearchableSelect
								options={boxOptions}
								value={boxSpec?.sourceBoxLabelId ?? ''}
								onChange={handleBoxSelect}
								placeholder='Pick a box to prefill (optional)'
								searchPlaceholder='Search boxes...'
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
							name={path('code') as `lines.${number}.boxSpec.code`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Code</FormLabel>
									<FormControl>
										<Input
											className='bg-background font-mono'
											placeholder='e.g. SFGL0275'
											value={(field.value as string | undefined) ?? ''}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={path('refNumber') as `lines.${number}.boxSpec.refNumber`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Ref number</FormLabel>
									<FormControl>
										<Input
											className='bg-background'
											placeholder='e.g. 12321-BODY'
											value={(field.value as string | undefined) ?? ''}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={control}
						name={path('description') as `lines.${number}.boxSpec.description`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Description</FormLabel>
								<FormControl>
									<Input
										className='bg-background'
										placeholder='e.g. GARNISH T-KETCHUP LABEL 340GM - BODY'
										value={(field.value as string | undefined) ?? ''}
										onChange={field.onChange}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormItem>
						<FormLabel>Size (L × B × H)</FormLabel>
						<div className='flex items-center gap-2'>
							<FormField
								control={control}
								name={path('sizeL') as `lines.${number}.boxSpec.sizeL`}
								render={({ field }) => (
									<Input
										type='number'
										min={1}
										className='bg-background'
										placeholder='L'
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
								name={path('sizeB') as `lines.${number}.boxSpec.sizeB`}
								render={({ field }) => (
									<Input
										type='number'
										min={1}
										className='bg-background'
										placeholder='B'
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
								name={path('sizeH') as `lines.${number}.boxSpec.sizeH`}
								render={({ field }) => (
									<Input
										type='number'
										min={1}
										className='bg-background'
										placeholder='H'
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
					</FormItem>

					<div className='grid grid-cols-2 gap-4'>
						<FormField
							control={control}
							name={path('colour') as `lines.${number}.boxSpec.colour`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Colour</FormLabel>
									<FormControl>
										<Input
											className='bg-background'
											placeholder='e.g. 4+OPV'
											value={(field.value as string | undefined) ?? ''}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={path('board') as `lines.${number}.boxSpec.board`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Board</FormLabel>
									<FormControl>
										<Input
											className='bg-background'
											placeholder='e.g. 80 GSM Label Paper'
											value={(field.value as string | undefined) ?? ''}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				</div>
			)}
		</div>
	);
}

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ItemTypeEnum } from '@repo/enums';
import { ItemSchema } from '@repo/schemas';
import type { CreateItemInput, ItemType } from '@repo/types';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { Textarea } from '@repo/ui/components/textarea';
import { Building2, Search, Tag, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import {
	useAllCategoriesQuery,
	useAllOrganisationsQuery,
	useAllUomsQuery,
} from '@/queries';

interface ItemServiceFormProps {
	variant: ItemTypeEnum;
	item?: ItemType | null;
	onSubmit: (data: CreateItemInput) => void;
	onDirtyChange?: (isDirty: boolean) => void;
}

export function ItemServiceForm({
	variant,
	item,
	onSubmit,
	onDirtyChange,
}: ItemServiceFormProps) {
	const isItem = variant === ItemTypeEnum.ITEM;
	const label = isItem ? 'Item' : 'Service';

	const { data: categories = [], isLoading: isCategoriesLoading } =
		useAllCategoriesQuery();
	const { data: uoms = [], isLoading: isUomsLoading } = useAllUomsQuery();
	const { data: organisations = [] } = useAllOrganisationsQuery();

	const categoryOptions = useMemo(
		() => categories.map((c) => ({ label: c.name, value: c.id })),
		[categories]
	);

	const uomOptions = useMemo(
		() =>
			uoms.map((u) => ({
				label: `${u.uom} · ${u.uomDesc}`,
				value: u.uom,
			})),
		[uoms]
	);

	const getDefaultValues = useCallback(
		(i?: ItemType | null): CreateItemInput => ({
			name: i?.name ?? '',
			code: i?.code ?? '',
			description: i?.description ?? '',
			uom: i?.uom ?? '',
			categoryId: i?.categoryId ?? '',
			hsCode: i?.hsCode ?? '',
			isActive: i?.isActive ?? false,
			sites:
				i?.itemSites?.map((s) => ({
					id: s.id,
					siteId: s.siteId,
				})) ?? [],
			deletedSiteIds: [],
		}),
		[]
	);

	const form = useForm<CreateItemInput>({
		resolver: zodResolver(ItemSchema),
		defaultValues: getDefaultValues(item),
	});

	useEffect(() => {
		form.reset(getDefaultValues(item));
	}, [item, form, getDefaultValues]);

	const isDirty = form.formState.isDirty;
	useEffect(() => {
		onDirtyChange?.(isDirty);
	}, [isDirty, onDirtyChange]);

	const handleFormSubmit = (data: CreateItemInput) => {
		onSubmit(data);
	};

	// Sites picker state
	const [siteSearch, setSiteSearch] = useState('');

	const selectedSiteIds = new Set(
		(form.watch('sites') ?? []).map((s) => s.siteId)
	);

	const orgSites = useMemo(() => {
		return organisations
			.filter((org) => (org?.organisationSites?.length ?? 0) > 0)
			.map((org) => ({
				org,
				sites: org?.organisationSites?.filter((site) => {
					if (!siteSearch) return true;
					const q = siteSearch.toLowerCase();
					return (
						site.name.toLowerCase().includes(q) ||
						org.name.toLowerCase().includes(q) ||
						org.code.toLowerCase().includes(q)
					);
				}),
			}))
			.filter((g) => (g.sites?.length ?? 0) > 0);
	}, [organisations, siteSearch]);

	const toggleSite = (siteId: string) => {
		const current = form.getValues('sites') ?? [];
		const existing = current.find((s) => s.siteId === siteId);
		if (existing) {
			if (existing.id) {
				const deleted = form.getValues('deletedSiteIds') ?? [];
				form.setValue('deletedSiteIds', [...deleted, existing.id], {
					shouldDirty: true,
				});
			}
			form.setValue(
				'sites',
				current.filter((s) => s.siteId !== siteId),
				{ shouldDirty: true }
			);
		} else {
			form.setValue('sites', [...current, { siteId }], {
				shouldDirty: true,
			});
		}
	};

	const selectedCount = selectedSiteIds.size;

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(handleFormSubmit)}
				id='item-service-form'
				className='space-y-6'
			>
				<Card className='overflow-hidden shadow-none px-0 pt-0'>
					<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
						<CardTitle className='flex items-center gap-2 text-base'>
							<Tag className='size-5 text-primary' />
							{label} Details
						</CardTitle>
					</CardHeader>
					<CardContent className='pt-0'>
						<div className='space-y-5'>
							<FormField
								control={form.control}
								name='name'
								render={({ field }) => (
									<FormItem>
										<FormLabel>{label} name</FormLabel>
										<FormControl>
											<Input
												{...field}
												placeholder={
													isItem
														? 'Short name, e.g. Ball bearing 6204-ZZ'
														: 'Short name, e.g. AC annual maintenance'
												}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name='description'
								render={({ field }) => (
									<FormItem>
										<FormLabel>{label} description</FormLabel>
										<FormControl>
											<Textarea
												{...field}
												value={field.value ?? ''}
												placeholder='Full spec the way a supplier would understand it (size, grade, standard\u2026).'
												className='min-h-[80px]'
											/>
										</FormControl>
									</FormItem>
								)}
							/>

							<div className='grid grid-cols-2 gap-4 items-start'>
								<FormField
									control={form.control}
									name='code'
									render={({ field }) => (
										<FormItem>
											<FormLabel>{label} code</FormLabel>
											<FormControl>
												<Input
													{...field}
													value={field.value ?? ''}
													placeholder='Auto generated'
													disabled
													className='font-mono disabled:opacity-60'
												/>
											</FormControl>
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name='categoryId'
									render={({ field }) => (
										<FormItem>
											<FormLabel>Category</FormLabel>
											<FormControl>
												<SearchableSelect
													options={categoryOptions}
													value={field.value}
													onChange={(v) => field.onChange(v)}
													placeholder='Select category'
													searchPlaceholder='Search categories...'
													isLoading={isCategoriesLoading}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div
								className={isItem ? 'grid grid-cols-2 gap-4 items-start' : ''}
							>
								<FormField
									control={form.control}
									name='uom'
									render={({ field }) => (
										<FormItem>
											<FormLabel>UoM</FormLabel>
											<FormControl>
												<SearchableSelect
													options={uomOptions}
													value={field.value}
													onChange={(v) => field.onChange(v)}
													placeholder='Select UoM'
													searchPlaceholder='Search UoM...'
													isLoading={isUomsLoading}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								{isItem && (
									<FormField
										control={form.control}
										name='hsCode'
										render={({ field }) => (
											<FormItem>
												<FormLabel>HS code</FormLabel>
												<FormControl>
													<Input
														{...field}
														value={field.value ?? ''}
														placeholder='e.g. 4819.10'
														className='font-mono'
													/>
												</FormControl>
												<FormDescription>
													Enter if known \u2013 the procurement handler can also
													add it later.
												</FormDescription>
											</FormItem>
										)}
									/>
								)}
							</div>
							<FormField
								control={form.control}
								name='isActive'
								render={({ field }) => (
									<FormItem className='flex items-center justify-between mt-1'>
										<div>
											<FormLabel>Active</FormLabel>
											<FormDescription>
												Inactive {label}s won't appear in selections.
											</FormDescription>
										</div>
										<FormControl>
											<Switch
												checked={field.value}
												onCheckedChange={field.onChange}
											/>
										</FormControl>
									</FormItem>
								)}
							/>
						</div>
					</CardContent>
				</Card>

				{isItem && (
					<Card className='overflow-hidden shadow-none px-0 pt-0'>
						<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
							<CardTitle className='flex items-center gap-2 text-base'>
								<Building2 className='size-5 text-primary' />
								Sites
							</CardTitle>
						</CardHeader>
						<CardContent className='pt-0'>
							<div className='flex items-center justify-between mb-4'>
								<p className='text-sm text-muted-foreground'>
									Pick one or more sites where this item is used.
								</p>
								<div className='flex items-center gap-1.5 text-sm text-muted-foreground'>
									<Users className='size-4' />
									{selectedCount} selected
								</div>
							</div>

							<div className='relative mb-4'>
								<Search className='absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground' />
								<Input
									placeholder='Filter sites by name, code, type or company...'
									value={siteSearch}
									onChange={(e) => setSiteSearch(e.target.value)}
									className='pl-9'
								/>
							</div>

							<div className='space-y-2 max-h-[400px] overflow-y-auto'>
								{orgSites.length === 0 && (
									<p className='text-sm text-muted-foreground py-4 text-center'>
										No sites found.
									</p>
								)}
								{orgSites.map(({ org, sites }) => (
									<div key={org.id}>
										<div className='flex items-center justify-between px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground'>
											<span>{org.name}</span>
											<span>
												{sites?.filter((s) => selectedSiteIds.has(s.id))
													.length ?? 0}
												/{sites?.length ?? 1}
											</span>
										</div>
										<div className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
											{sites?.map((site) => {
												const checked = selectedSiteIds.has(site.id);
												return (
													<button
														key={site.id}
														type='button'
														onClick={() => toggleSite(site.id)}
														className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
															checked
																? 'border-primary bg-primary/5'
																: 'border-border hover:bg-secondary/30'
														}`}
													>
														<div
															className={`size-4 rounded-full border-2 flex items-center justify-center ${
																checked
																	? 'border-primary'
																	: 'border-muted-foreground/40'
															}`}
														>
															{checked && (
																<div className='size-2 rounded-full bg-primary' />
															)}
														</div>
														<div className='text-sm font-medium'>
															{site.name}
														</div>
													</button>
												);
											})}
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				)}
			</form>
		</Form>
	);
}

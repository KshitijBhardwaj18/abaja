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
import { Textarea } from '@repo/ui/components/textarea';
import { useCallback, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllOrganisationsQuery } from '@/queries';

interface AddressesSectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
}

export function AddressesSection({ form }: AddressesSectionProps) {
	const { data: organisations } = useAllOrganisationsQuery();

	const organisationOptions = useMemo(
		() =>
			(organisations ?? []).map((o) => ({
				value: o.id,
				label: `${o.code} - ${o.name}`,
			})),
		[organisations]
	);

	const handleOrgChange = useCallback(
		(orgId: string) => {
			form.setValue('deliveryOrganisationId', orgId, {
				shouldDirty: true,
				shouldValidate: true,
			});
			const org = organisations?.find((o) => o.id === orgId);
			if (org?.address) {
				form.setValue('deliveryAddress', org.address, {
					shouldDirty: true,
					shouldValidate: true,
				});
			}
		},
		[form, organisations]
	);

	return (
		<Card className='shadow-none p-4'>
			<CardContent className='space-y-4 p-0'>
				<CardTitle className='text-base'>Addresses</CardTitle>
				<div className='grid grid-cols-2 gap-x-4 gap-y-5 items-start'>
					<FormField
						control={form.control}
						name='pickupAddress'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Pickup address <RequiredStar />
								</FormLabel>
								<FormControl>
									<Textarea
										{...field}
										value={field.value ?? ''}
										placeholder='Where the forwarder collects the goods'
										rows={4}
									/>
								</FormControl>
								<p className='text-xs text-muted-foreground'>
									Seeded from the supplier's PO address — editable.
								</p>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className='space-y-5'>
						<FormField
							control={form.control}
							name='deliveryOrganisationId'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Delivery address <RequiredStar />
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={organisationOptions}
											value={field.value ?? ''}
											onChange={handleOrgChange}
											placeholder='Select destination organisation'
											searchPlaceholder='Search organisations...'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name='deliveryAddress'
							render={({ field }) => (
								<FormItem>
									<FormControl>
										<Textarea
											{...field}
											value={field.value ?? ''}
											placeholder='Detailed delivery address'
											rows={4}
										/>
									</FormControl>
									<p className='text-xs text-muted-foreground'>
										Prefilled from the organisation master — editable.
									</p>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

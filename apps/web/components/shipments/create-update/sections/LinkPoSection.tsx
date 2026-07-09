'use client';

import type { CreateFreightRequestInput } from '@repo/types';
import {
	Card,
	CardContent,
	CardDescription,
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
import { useCallback, useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { usePosForShipmentsQuery } from '@/queries';

interface LinkPoSectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
	isEditMode: boolean;
	poNumber?: string;
}

export function LinkPoSection({
	form,
	isEditMode,
	poNumber,
}: LinkPoSectionProps) {
	const { data: pos } = usePosForShipmentsQuery();

	const poOptions = useMemo(
		() =>
			(pos ?? []).map((po) => ({
				value: po.id,
				label: po.poNumber,
			})),
		[pos]
	);

	const handlePoChange = useCallback(
		(poId: string) => {
			form.setValue('purchaseOrderId', poId, { shouldDirty: true });
			const selectedPo = pos?.find((p) => p.id === poId);

			if (selectedPo?.toSupplier) {
				form.setValue('pickupAddress', selectedPo.toSupplier, {
					shouldDirty: true,
					shouldValidate: true,
				});
			}

			const org = selectedPo?.requisition?.organisation;
			if (org) {
				form.setValue('deliveryOrganisationId', org.id, {
					shouldDirty: true,
					shouldValidate: true,
				});
			}

			if (selectedPo?.deliveryTo) {
				form.setValue('deliveryAddress', selectedPo.deliveryTo, {
					shouldDirty: true,
					shouldValidate: true,
				});
			}

			if (selectedPo?.polines?.length) {
				const cargoItems = selectedPo.polines.map((line) => ({
					poLineItemId: line.id,
					description: line.productName ?? '',
					quantity: Number(line.quantity) || 0,
					uom: line.requisitionLine?.uom ?? undefined,
					packages: null,
					packageType: null,
					lengthCm: null,
					breadthCm: null,
					heightCm: null,
					grossWeightKg: null,
					netWeightKg: null,
				}));
				form.setValue('cargoItems', cargoItems, {
					shouldDirty: true,
				});
			}
		},
		[form, pos]
	);

	return (
		<Card className='shadow-none p-4'>
			<CardContent className='space-y-4 p-0'>
				<div>
					<CardTitle className='text-base'>Link to goods PO</CardTitle>
					<CardDescription>
						Choose the goods PO this shipment is for. Cargo, route and incoterm
						are prefilled from it.
					</CardDescription>
				</div>
				<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
					{!isEditMode ? (
						<FormField
							control={form.control}
							name='purchaseOrderId'
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Linked goods PO <RequiredStar />
									</FormLabel>
									<FormControl>
										<SearchableSelect
											options={poOptions}
											value={field.value}
											onChange={handlePoChange}
											placeholder='Select a goods PO'
											searchPlaceholder='Search PO number...'
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					) : (
						<div>
							<p className='text-sm font-medium mb-1.5'>Linked goods PO</p>
							<Input value={poNumber ?? ''} disabled />
						</div>
					)}
				</div>
			</CardContent>
		</Card>
	);
}

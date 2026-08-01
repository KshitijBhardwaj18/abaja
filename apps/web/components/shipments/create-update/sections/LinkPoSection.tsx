'use client';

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
import { Link2 } from 'lucide-react';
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
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Link2 className='size-5 text-primary' />
					Link to goods PO
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Choose the goods PO this shipment is for. Cargo, route and incoterm
					are prefilled from it.
				</p>
			</CardHeader>
			<CardContent className='p-5'>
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

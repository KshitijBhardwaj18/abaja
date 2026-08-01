'use client';

import type { CreateSupplierInvoiceInput } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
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
import { ExternalLink, Link2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import RequiredStar from '@/components/general/RequiredStar';
import SearchableSelect from '@/components/general/SearchableSelect';
import { PoPreviewDialog } from '@/components/requests/view-requisition/po/PoPreviewDialog';
import { usePosForBillingQuery, usePurchaseOrderQuery } from '@/queries';

interface LinkPoSectionProps {
	form: UseFormReturn<CreateSupplierInvoiceInput>;
	isEditMode: boolean;
	poNumber?: string;
	onPoDetailsChange: (details: {
		paymentTerms: string | null;
		currency: string | null;
		rateToOmanRial: number | null;
	}) => void;
	disabled?: boolean;
}

export function LinkPoSection({
	form,
	isEditMode,
	poNumber,
	onPoDetailsChange,
	disabled = false,
}: LinkPoSectionProps) {
	const { data: pos } = usePosForBillingQuery();
	const purchaseOrderId = form.watch('purchaseOrderId');
	const [previewOpen, setPreviewOpen] = useState(false);

	const poOptions = useMemo(
		() =>
			(pos ?? []).map((po) => ({
				value: po.id,
				label: `${po.poNumber} · ${po.toSupplier ?? '-'} · ${po.requisitionNumber}`,
			})),
		[pos]
	);

	const selectedPo = pos?.find((p) => p.id === purchaseOrderId);

	// Payment terms / currency / exchange rate live on the full PO record, not
	// the lightweight list used for the picker, so fetch it once a PO is chosen.
	const { data: fullPo } = usePurchaseOrderQuery(purchaseOrderId || undefined);

	const handlePoChange = (poId: string) => {
		form.setValue('purchaseOrderId', poId, {
			shouldDirty: true,
			shouldValidate: true,
		});
	};

	useEffect(() => {
		if (fullPo && fullPo.id === purchaseOrderId) {
			onPoDetailsChange({
				paymentTerms: fullPo.paymentTerms ?? null,
				currency: fullPo.currency ?? null,
				rateToOmanRial: fullPo.rateToOmanRial
					? Number(fullPo.rateToOmanRial)
					: null,
			});
		}
	}, [fullPo, purchaseOrderId, onPoDetailsChange]);

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<CardTitle className='flex items-center gap-2 text-base'>
					<Link2 className='size-5 text-primary' />
					Link to purchase order
				</CardTitle>
				<p className='text-sm text-muted-foreground'>
					Choose the order this invoice is for.
				</p>
			</CardHeader>
			<CardContent className='p-5 space-y-5'>
				{!isEditMode ? (
					<FormField
						control={form.control}
						name='purchaseOrderId'
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Purchase order <RequiredStar />
								</FormLabel>
								<div className='flex items-center gap-2'>
									<div className='flex-1'>
										<FormControl>
											<SearchableSelect
												options={poOptions}
												value={field.value}
												onChange={handlePoChange}
												placeholder='Select a purchase order'
												searchPlaceholder='Search PO number...'
												disabled={disabled}
											/>
										</FormControl>
									</div>
									<Button
										variant='outline'
										type='button'
										disabled={!purchaseOrderId}
										onClick={() => setPreviewOpen(true)}
									>
										<ExternalLink className='size-4 mr-1.5' />
										View PO
									</Button>
								</div>
								<FormMessage />
							</FormItem>
						)}
					/>
				) : (
					<div>
						<p className='text-sm font-medium mb-1.5'>Purchase order</p>
						<div className='flex items-center gap-2'>
							<Input value={poNumber ?? ''} disabled className='flex-1' />
							<Button
								variant='outline'
								type='button'
								disabled={!purchaseOrderId}
								onClick={() => setPreviewOpen(true)}
							>
								<ExternalLink className='size-4 mr-1.5' />
								View PO
							</Button>
						</div>
					</div>
				)}

				{selectedPo && (
					<div className='grid grid-cols-3 gap-x-4 gap-y-5 items-start'>
						<div>
							<p className='text-sm font-medium mb-1.5'>Requisition</p>
							<Input value={selectedPo.requisitionNumber} disabled />
						</div>
						<div>
							<p className='text-sm font-medium mb-1.5'>Supplier</p>
							<Input value={selectedPo.toSupplier ?? '-'} disabled />
						</div>
						<div>
							<p className='text-sm font-medium mb-1.5'>Organisation</p>
							<Input
								value={selectedPo.requisition?.organisation?.name ?? '-'}
								disabled
							/>
						</div>
						<div>
							<p className='text-sm font-medium mb-1.5'>Payment terms</p>
							<Input value={fullPo?.paymentTerms ?? '-'} disabled />
						</div>
						<div className='col-span-2'>
							<p className='text-sm font-medium mb-1.5'>Items</p>
							<div className='flex flex-col divide-y rounded-md border bg-muted/30'>
								{selectedPo.polines.map((line) => (
									<div
										key={line.id}
										className='flex items-center justify-between gap-2 px-3 py-2 text-sm'
									>
										<span className='truncate'>{line.productName}</span>
										{line.hsCode && (
											<Badge
												variant='outline'
												className='shrink-0 text-[11px] font-mono'
											>
												HS {line.hsCode}
											</Badge>
										)}
									</div>
								))}
							</div>
						</div>
					</div>
				)}
			</CardContent>

			<PoPreviewDialog
				poId={previewOpen ? purchaseOrderId : null}
				onClose={() => setPreviewOpen(false)}
			/>
		</Card>
	);
}

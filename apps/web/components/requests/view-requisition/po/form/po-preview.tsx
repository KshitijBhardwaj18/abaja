'use client';

import {
	MODE_OF_TRANSPORT_LABELS,
	type ModeOfTransportEnum,
} from '@repo/enums';
import type { PurchaseOrderType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Separator } from '@repo/ui/components/separator';
import { formatCurrency, formatDate } from '@repo/utils';
import { Download } from 'lucide-react';
import Image from 'next/image';
import { useMemo } from 'react';
import { PaginatedTable } from '@/components/paginated-table';
import { DetailField } from '@/components/shared/detail-field';
import { generatePoPdf } from './generate-po-pdf';
import { getPreviewLineItemColumns } from './po-preview-columns';

interface PoPreviewProps {
	po: PurchaseOrderType;
}

export function PoPreview({ po }: PoPreviewProps) {
	const columns = useMemo(() => getPreviewLineItemColumns(), []);
	const requisitionOrg = po.requisition?.organisation;
	const letterhead = po.letterheadOrganisation ?? requisitionOrg;
	const footer = po.footerOrganisation ?? requisitionOrg;
	const stamp = po.stampOrganisation ?? requisitionOrg;

	const lineData = po.polines.map((l) => ({
		productName: l.productName,
		quantity: Number(l.quantity),
		uom: l.requisitionLine?.uom ?? '',
		unitRate: Number(l.unitRate),
		lineTotal: Number(l.lineTotal),
	}));

	const subtotal = Number(po.subtotal);
	const vatAmount = Number(po.vatAmount);
	const totalAmount = Number(po.totalAmount);

	const transportLabel = po.modeOfTransport
		? (MODE_OF_TRANSPORT_LABELS[po.modeOfTransport as ModeOfTransportEnum] ??
			po.modeOfTransport)
		: '\u2014';

	return (
		<Card className='rounded-2xl p-4 gap-0 shadow-none space-y-4'>
			{letterhead?.headerUrl && (
				<div className='rounded-lg border overflow-hidden bg-muted/30'>
					<Image
						src={letterhead.headerUrl}
						alt={letterhead.name}
						width={800}
						height={150}
						className='w-full h-28 object-contain p-2'
						unoptimized
					/>
				</div>
			)}

			<div className='flex items-start justify-between'>
				<div>
					<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
						Purchase Order
					</p>
					<p className='text-lg font-bold font-mono'>{po.poNumber}</p>
				</div>
				<div className='text-right'>
					<p className='text-sm font-semibold'>
						{po.correspondenceAddress?.split('\n')[0] ?? ''}
					</p>
					{po.isoDocumentRef && (
						<p className='text-xs text-muted-foreground'>
							Ref: {po.isoDocumentRef}
						</p>
					)}
					<p className='text-xs text-muted-foreground'>
						{formatDate(po.poDate) ?? '\u2014'}
					</p>
				</div>
			</div>

			<Separator />

			<div className='grid grid-cols-4 gap-x-6 gap-y-4'>
				<DetailField uppercase label='Supplier' value={po.toSupplier} />
				<DetailField uppercase label='Currency' value={po.currency} />
				<DetailField
					uppercase
					label='Payment terms'
					value={po.paymentTerms || '\u2014'}
				/>
				<DetailField
					uppercase
					label='Delivery date'
					value={formatDate(po.deliveryRequiredBy) ?? '\u2014'}
				/>
				<DetailField uppercase label='Shipping' value={transportLabel} />
				<DetailField
					uppercase
					label='Deliver to'
					value={po.deliveryTo || '\u2014'}
				/>
			</div>

			{po.subject && (
				<div>
					<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
						Subject
					</p>
					<p className='text-sm'>{po.subject}</p>
				</div>
			)}

			<PaginatedTable
				data={lineData}
				columns={columns}
				isLoading={false}
				page={1}
				totalCount={lineData.length}
				pageSize={lineData.length || 10}
				onPageChange={() => {}}
				emptyMessage='No line items.'
				stickyLastColumn={false}
				hidePagination
			/>

			<div className='flex justify-end'>
				<div className='space-y-1 min-w-[280px]'>
					<div className='flex justify-between text-sm text-muted-foreground'>
						<span>Subtotal</span>
						<span>{formatCurrency(subtotal)}</span>
					</div>
					<div className='flex justify-between text-sm text-muted-foreground'>
						<span>VAT</span>
						<span>{formatCurrency(vatAmount)}</span>
					</div>
					<div className='flex justify-between text-sm font-semibold pt-1'>
						<span>Total</span>
						<span>{formatCurrency(totalAmount)}</span>
					</div>
				</div>
			</div>

			<Separator />

			<div className='grid grid-cols-2 gap-6'>
				{po.termsAndConditions.length > 0 && (
					<div>
						<p className='text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-2'>
							Terms & Conditions
						</p>
						<ul className='space-y-1'>
							{po.termsAndConditions.map((term) => (
								<li key={term} className='text-sm flex gap-2'>
									<span className='text-muted-foreground'>&bull;</span>
									{term}
								</li>
							))}
						</ul>
					</div>
				)}
				{po.documentsRequired.length > 0 && (
					<div>
						<p className='text-[11px] uppercase tracking-wide text-muted-foreground font-semibold mb-2'>
							Documents Required
						</p>
						<ul className='space-y-1'>
							{po.documentsRequired.map((doc) => (
								<li key={doc} className='text-sm flex gap-2'>
									<span className='text-muted-foreground'>&bull;</span>
									{doc}
								</li>
							))}
						</ul>
					</div>
				)}
			</div>

			{(footer?.footerUrl || stamp?.stampUrl) && (
				<>
					<Separator />
					<div className='grid grid-cols-2 gap-4'>
						{footer?.footerUrl && (
							<div>
								<p className='text-[11px] uppercase tracking-wide text-muted-foreground mb-1'>
									Footer
								</p>
								<div className='rounded-lg border overflow-hidden bg-muted/30'>
									<Image
										src={footer.footerUrl}
										alt={footer.name}
										width={800}
										height={150}
										className='w-full h-24 object-contain p-2'
										unoptimized
									/>
								</div>
							</div>
						)}
						{stamp?.stampUrl && (
							<div>
								<p className='text-[11px] uppercase tracking-wide text-muted-foreground mb-1'>
									Stamp
								</p>
								<div className='rounded-lg border overflow-hidden bg-muted/30 size-24'>
									<Image
										src={stamp.stampUrl}
										alt={stamp.name}
										width={200}
										height={200}
										className='w-full h-full object-contain p-2'
										unoptimized
									/>
								</div>
							</div>
						)}
					</div>
				</>
			)}

			<div className='flex justify-end'>
				<Button
					type='button'
					variant='outline'
					size='sm'
					onClick={() => void generatePoPdf(po)}
				>
					<Download className='size-4 mr-1.5' />
					Download PDF
				</Button>
			</div>
		</Card>
	);
}

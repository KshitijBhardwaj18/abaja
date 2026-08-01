'use client';

import {
	MODE_OF_TRANSPORT_LABELS,
	type ModeOfTransportEnum,
} from '@repo/enums';
import type { PurchaseOrderType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { formatDate } from '@repo/utils';
import { Download } from 'lucide-react';
import Image from 'next/image';
import { generatePoPdf } from './generate-po-pdf';
import { InfoField } from './info-field';

interface PoPreviewProps {
	po: PurchaseOrderType;
}

export function PoPreview({ po }: PoPreviewProps) {
	const requisitionOrg = po.requisition?.organisation;
	const letterhead = po.letterheadOrganisation ?? requisitionOrg;
	const footer = po.footerOrganisation ?? requisitionOrg;
	const stamp = po.stampOrganisation ?? requisitionOrg;

	const subtotal = Number(po.subtotal ?? 0);
	const discountPct = Number(po.supplierDiscountPercentage ?? 0);
	const discountAmount = subtotal * (discountPct / 100);
	const vatAmount = Number(po.vatAmount);
	const totalAmount = Number(po.totalAmount);
	const currencyLabel = po.currency ?? 'OMR';
	const additionalCharges = po.additionalCharges ?? [];

	const transportLabel = po.modeOfTransport
		? (MODE_OF_TRANSPORT_LABELS[po.modeOfTransport as ModeOfTransportEnum] ??
			po.modeOfTransport)
		: '-';

	return (
		<Card className='rounded-2xl p-6 gap-0 shadow-none space-y-5 text-foreground bg-background'>
			{/* Letterhead */}
			{letterhead?.headerUrl && (
				<div className='relative pb-4'>
					<Image
						src={letterhead.headerUrl}
						alt={letterhead.name}
						width={800}
						height={150}
						className='w-full h-auto max-h-32 object-fill mx-auto'
						unoptimized
					/>
					{letterhead.isoFormNumber && (
						<p className='absolute right-0 bottom-0 text-[10px] text-muted-foreground'>
							ISO Form No: {letterhead.isoFormNumber}
						</p>
					)}
				</div>
			)}

			<p className='text-center text-base font-bold underline underline-offset-4'>
				PURCHASE ORDER
			</p>

			{/* PO reference fields */}
			<div className='rounded-xl border border-border overflow-hidden'>
				<div className='grid grid-cols-4 divide-x divide-border'>
					<div className='p-3'>
						<InfoField label='PO Date' value={formatDate(po.poDate) ?? '-'} />
					</div>
					<div className='p-3'>
						<InfoField
							label='PO Number'
							value={po.poNumber}
							valueClassName='font-mono'
						/>
					</div>
					<div className='p-3'>
						<InfoField label='Requisition No.' value={po.requisitionNumber} />
					</div>
					<div className='p-3'>
						<InfoField label='Currency' value={po.currency ?? '-'} />
					</div>
				</div>
				<div className='border-t border-border grid grid-cols-2 divide-x divide-border'>
					<div className='p-3'>
						<InfoField
							label='Subject / Quotation Ref.'
							value={po.subject || '-'}
						/>
					</div>
					<div className='p-3'>
						<InfoField
							label='Document Ref. No.'
							value={po.isoDocumentRef || '-'}
						/>
					</div>
				</div>
			</div>

			{/* Parties */}
			<div className='rounded-xl border border-border grid grid-cols-2 divide-x divide-border'>
				<div className='p-4'>
					<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2'>
						Supplier
					</p>
					<p className='text-sm font-semibold'>{po.toSupplier ?? '-'}</p>
					{po.toSupplierAddress && (
						<p className='text-sm text-muted-foreground whitespace-pre-line mt-1'>
							{po.toSupplierAddress}
						</p>
					)}
				</div>
				<div className='p-4'>
					<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2'>
						Correspondence Address
					</p>
					{po.correspondenceOrgName && (
						<p className='text-sm font-semibold'>{po.correspondenceOrgName}</p>
					)}
					<p className='text-sm text-muted-foreground whitespace-pre-line mt-1'>
						{po.correspondenceAddress ?? '-'}
					</p>
				</div>
			</div>

			{/* Terms & Delivery */}
			<div className='rounded-xl border border-border grid grid-cols-2 divide-x divide-border'>
				<div className='p-4'>
					<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-3'>
						Terms &amp; Conditions
					</p>
					<div className='space-y-2 text-sm'>
						<TermRow label='Payment Terms' value={po.paymentTerms} />
						<TermRow label='Mode of Transport' value={transportLabel} />
						<TermRow label='Incoterms' value={po.deliveryTerms} />
						<TermRow label='Inspection' value={po.inspectionTerms} />
					</div>
				</div>
				<div className='p-4'>
					<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-3'>
						Delivery
					</p>
					<div className='space-y-2 text-sm'>
						<TermRow label='Deliver to' value={po.deliveryTo} />
						<TermRow
							label='Required by'
							value={formatDate(po.deliveryRequiredBy)}
						/>
					</div>
				</div>
			</div>

			<p className='text-sm text-muted-foreground'>
				Please arrange to supply the under-mentioned items as per the terms
				&amp; conditions of this order.
			</p>

			{/* Line items table */}
			<div className='rounded-xl border border-border overflow-hidden'>
				<table className='w-full text-sm'>
					<thead>
						<tr className='divide-x divide-border bg-muted/50 text-left text-[11px] uppercase tracking-wide text-muted-foreground'>
							<th className='px-3 py-2 font-medium w-14'>Sr.</th>
							<th className='px-3 py-2 font-medium'>Product Description</th>
							<th className='px-3 py-2 font-medium text-right w-28'>Qty</th>
							<th className='px-3 py-2 font-medium text-right w-32'>
								Unit Price
							</th>
							<th className='px-3 py-2 font-medium text-right w-32'>Amount</th>
						</tr>
					</thead>
					<tbody className='divide-y divide-border'>
						{po.polines.map((line) => {
							const uom = line.requisitionLine?.uom ?? '';
							return (
								<tr key={line.id} className='divide-x divide-border'>
									<td className='px-3 py-2 align-top text-center'>
										{line.srNo}
									</td>
									<td className='px-3 py-2 align-top'>
										<p className='font-medium'>{line.productName}</p>
									</td>
									<td className='px-3 py-2 text-right align-top tabular-nums'>
										{Number(line.quantity)}
										{uom && (
											<span className='text-muted-foreground ml-1'>{uom}</span>
										)}
									</td>
									<td className='px-3 py-2 text-right align-top tabular-nums'>
										{Number(line.unitRate).toFixed(3)}
									</td>
									<td className='px-3 py-2 text-right align-top tabular-nums'>
										{Number(line.lineTotal).toFixed(3)}
									</td>
								</tr>
							);
						})}
					</tbody>
					<tfoot className='divide-y divide-border border-t border-border'>
						{discountPct > 0 && (
							<tr className='divide-x divide-border'>
								<td
									colSpan={4}
									className='px-3 py-2 text-right text-muted-foreground'
								>
									Discount ({discountPct}%)
								</td>
								<td className='px-3 py-2 text-right tabular-nums text-muted-foreground'>
									-{discountAmount.toFixed(3)}
								</td>
							</tr>
						)}
						{additionalCharges.map((charge) => (
							<tr key={charge.id} className='divide-x divide-border'>
								<td
									colSpan={4}
									className='px-3 py-2 text-right text-muted-foreground'
								>
									{charge.label}
								</td>
								<td className='px-3 py-2 text-right tabular-nums text-muted-foreground'>
									{Number(charge.amount).toFixed(3)}
								</td>
							</tr>
						))}
						{vatAmount !== 0 && (
							<tr className='divide-x divide-border'>
								<td
									colSpan={4}
									className='px-3 py-2 text-right text-muted-foreground'
								>
									VAT
								</td>
								<td className='px-3 py-2 text-right tabular-nums text-muted-foreground'>
									{vatAmount.toFixed(3)}
								</td>
							</tr>
						)}
						<tr className='divide-x divide-border bg-muted/30'>
							<td colSpan={4} className='px-3 py-2 text-right font-bold'>
								Total ({currencyLabel})
								{po.totalAmountWords && (
									<span className='block text-xs font-normal text-muted-foreground'>
										{po.totalAmountWords}
									</span>
								)}
							</td>
							<td className='px-3 py-2 text-right font-bold tabular-nums'>
								{totalAmount.toFixed(3)}
							</td>
						</tr>
						{po.currency !== 'OMR' && po.rateToOmanRial && (
							<tr className='divide-x divide-border'>
								<td colSpan={4} className='px-3 py-2 text-right'>
									<span className='font-semibold'>Total (OMR)</span>
									<span className='block text-xs text-muted-foreground'>
										Rate: 1 {po.currency} = {Number(po.rateToOmanRial)} OMR
									</span>
								</td>
								<td className='px-3 py-2 text-right font-bold tabular-nums'>
									OMR {(totalAmount * Number(po.rateToOmanRial)).toFixed(3)}
								</td>
							</tr>
						)}
					</tfoot>
				</table>
			</div>

			{po.confirmationWriteup && (
				<div className='rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm'>
					{po.confirmationWriteup}
				</div>
			)}

			{po.documentsRequired.length > 0 && (
				<div className='text-sm'>
					<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2'>
						Documents Required
					</p>
					<ul className='space-y-0.5'>
						{po.documentsRequired.map((doc, i) => (
							<li key={`${doc}-${i}`} className='text-sm'>
								{i + 1}. {doc}
							</li>
						))}
					</ul>
				</div>
			)}

			{po.termsAndConditions.length > 0 && (
				<div className='text-sm'>
					<p className='text-[10px] uppercase tracking-wide text-muted-foreground font-medium mb-2'>
						Notes
					</p>
					<ul className='space-y-0.5'>
						{po.termsAndConditions.map((term, i) => (
							<li key={`${term}-${i}`} className='text-sm'>
								{i + 1}. {term}
							</li>
						))}
					</ul>
				</div>
			)}

			{/* Signature block */}
			<div className='text-sm space-y-1 pt-2'>
				<p>
					You are requested to confirm receipt and your acceptance to the above
					Purchase Order.
				</p>
				<p className='text-muted-foreground'>
					Thanking You &amp; Yours Faithfully,
				</p>
				<p className='font-semibold pt-2'>
					FOR {(letterhead?.name ?? '').toUpperCase()}
				</p>
				{stamp?.stampUrl && (
					<Image
						src={stamp.stampUrl}
						alt={stamp.name}
						width={100}
						height={100}
						className='w-24 h-24 object-contain mt-2'
						unoptimized
					/>
				)}
			</div>

			{/* Footer */}
			{footer?.footerUrl && (
				<div className='pt-2 border-t border-border'>
					<Image
						src={footer.footerUrl}
						alt={footer.name}
						width={800}
						height={150}
						className='w-full h-auto max-h-24 object-contain mx-auto'
						unoptimized
					/>
				</div>
			)}

			{/* Download */}
			<div className='flex justify-end pt-2'>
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

function TermRow({
	label,
	value,
}: {
	label: string;
	value: string | null | undefined;
}) {
	return (
		<div className='flex'>
			<span className='text-muted-foreground w-36 shrink-0'>{label}</span>
			<span>{value || '-'}</span>
		</div>
	);
}

'use client';

import { INCOTERM_OPTIONS } from '@repo/constants';
import { ModeOfTransportEnum } from '@repo/enums';
import type { FreightPoDetailType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { formatDate } from '@repo/utils';
import Image from 'next/image';
import type { UseFormReturn } from 'react-hook-form';
import { DatePicker } from '@/components/general/DatePicker';
import { DetailField } from '@/components/shared/detail-field';
import { MODE_SHORT_LABELS } from '@/components/shipments/listing/shipment-status-config';

interface FreightPoHeaderProps {
	po: FreightPoDetailType;
	form: UseFormReturn;
	readOnly: boolean;
}

export function FreightPoHeader({ po, form, readOnly }: FreightPoHeaderProps) {
	const fr = po.freightRequest;
	const goodsPo = fr.purchaseOrder;
	const org = goodsPo.letterheadOrganisation;
	const supplierName = po.freightSupplier?.supplier?.name ?? '—';
	const incoterm = po.freightSupplier?.incoterm ?? '—';
	const incotermLabel =
		INCOTERM_OPTIONS.find((o) => o.value === incoterm)?.label ?? incoterm;

	const isSea =
		fr.modeOfTransport === ModeOfTransportEnum.SEA ||
		fr.modeOfTransport === ModeOfTransportEnum.AIR;
	const origin = isSea ? fr.pol : fr.originCity;
	const destination = isSea ? fr.pod : fr.destinationCity;
	const route = origin && destination ? `${origin} → ${destination}` : '—';

	const modeLabel =
		MODE_SHORT_LABELS[fr.modeOfTransport as ModeOfTransportEnum] ??
		fr.modeOfTransport;

	return (
		<Card className='rounded-2xl shadow-none p-0 gap-0 overflow-hidden'>
			{org?.headerUrl && (
				<div className='flex justify-center py-6 border-b'>
					<Image
						src={org.headerUrl}
						alt={org.name}
						width={600}
						height={96}
						className='max-h-24 w-auto object-contain'
					/>
				</div>
			)}

			<div className='p-5 space-y-4'>
				<div className='grid grid-cols-6 gap-x-6 gap-y-4'>
					<DetailField uppercase label='Buyer' value={org?.name} />
					<DetailField
						uppercase
						label='Date'
						value={formatDate(po.createdAt)}
					/>
					<DetailField
						uppercase
						label='Requisition'
						value={fr.requisition.requisitionNumber}
					/>
					<DetailField uppercase label='Source PO' value={goodsPo.poNumber} />
					<DetailField uppercase label='Forwarder' value={supplierName} />
					<DetailField uppercase label='Route' value={route} />
				</div>

				<div className='grid grid-cols-6 gap-x-6 gap-y-4'>
					<DetailField uppercase label='Mode' value={modeLabel} />

					{readOnly ? (
						<DetailField
							uppercase
							label='ETD (Estimated Departure)'
							value={formatDate(po.etdDate)}
						/>
					) : (
						<div>
							<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
								ETD (Estimated Departure)
							</p>
							<DatePicker
								value={form.watch('etdDate') || undefined}
								onChange={(v) =>
									form.setValue('etdDate', v ?? '', {
										shouldDirty: true,
									})
								}
								placeholder='dd/mm/yyyy'
							/>
						</div>
					)}

					{readOnly ? (
						<DetailField
							uppercase
							label='ETA (Estimated Arrival)'
							value={formatDate(po.etaDate)}
						/>
					) : (
						<div>
							<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
								ETA (Estimated Arrival)
							</p>
							<DatePicker
								value={form.watch('etaDate') || undefined}
								onChange={(v) =>
									form.setValue('etaDate', v ?? '', {
										shouldDirty: true,
									})
								}
								placeholder='dd/mm/yyyy'
							/>
						</div>
					)}

					<DetailField uppercase label='Incoterm' value={incotermLabel} />

					{readOnly ? (
						<DetailField
							uppercase
							label='Document Ref'
							value={po.documentRef}
						/>
					) : (
						<div>
							<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
								Document Ref
							</p>
							<Input
								className='mt-0.5 h-8 text-sm'
								placeholder='ISO ref'
								{...form.register('documentRef')}
							/>
						</div>
					)}
				</div>

				<div>
					{readOnly ? (
						<DetailField uppercase label='Subject' value={po.subject} />
					) : (
						<div>
							<p className='text-[11px] uppercase tracking-wide text-muted-foreground'>
								Subject
							</p>
							<Input
								className='mt-0.5 h-8 text-sm'
								placeholder='Enter subject'
								{...form.register('subject')}
							/>
						</div>
					)}
				</div>
			</div>
		</Card>
	);
}

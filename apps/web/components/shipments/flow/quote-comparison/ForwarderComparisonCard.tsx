'use client';

import {
	COMPARISON_CONFIRM_HEIGHT,
	COMPARISON_HEADER_HEIGHT,
	COMPARISON_ROW_HEIGHT,
	DEFAULT_CURRENCY,
} from '@repo/constants';
import type { FreightQuoteComparisonSupplier } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { formatCurrency, formatDate } from '@repo/utils';
import { Check, Trophy } from 'lucide-react';

interface ForwarderComparisonCardProps {
	supplier: FreightQuoteComparisonSupplier;
	isConfirmed: boolean;
	isLowest: boolean;
	isBestFit: boolean;
	fitScore: number;
	onConfirm: () => void;
	isPending: boolean;
	isReadOnly: boolean;
}

export function ForwarderComparisonCard({
	supplier,
	isConfirmed,
	isLowest,
	isBestFit,
	fitScore,
	onConfirm,
	isPending,
	isReadOnly,
}: ForwarderComparisonCardProps) {
	return (
		<Card
			className={`w-52 shrink-0 rounded-2xl gap-0 py-0 shadow-none flex flex-col transition-all ${
				isConfirmed
					? 'border-green-500 border-2 bg-green-500/5'
					: 'border-border'
			}`}
		>
			<div
				className='px-3 pt-3 pb-2 border-b border-border/40'
				style={{ height: COMPARISON_HEADER_HEIGHT }}
			>
				<div className='flex items-start justify-between gap-2'>
					<p className='text-sm font-semibold leading-tight truncate'>
						{supplier.supplier.name}
					</p>
					{supplier.currency && (
						<span className='text-xs text-muted-foreground shrink-0'>
							{supplier.currency}
						</span>
					)}
				</div>
				<div className='flex items-center gap-1.5 mt-2 flex-wrap'>
					<span
						className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
							isConfirmed || isBestFit
								? 'bg-green-600 text-white'
								: 'bg-muted text-muted-foreground'
						}`}
					>
						{isConfirmed && <Check className='size-3' />}
						Fit {fitScore.toFixed(1)}
					</span>
					{isLowest && (
						<span className='inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold bg-muted text-foreground border border-border'>
							Lowest
						</span>
					)}
					{isConfirmed && (
						<span className='inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold bg-green-600 text-white'>
							<Trophy className='size-3' />
							Confirmed
						</span>
					)}
				</div>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-sm'>
					{supplier.transitDays != null ? `${supplier.transitDays}d` : '\u2014'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-xs text-muted-foreground truncate'>
					{supplier.rateValidUntil
						? formatDate(supplier.rateValidUntil)
						: '\u2014'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-xs text-muted-foreground truncate'>
					{supplier.paymentTerms ?? '\u2014'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				{supplier.certifications ? (
					<div className='flex items-center gap-1 flex-wrap overflow-hidden'>
						{supplier.certifications.map((cert: string) => (
							<span
								key={cert}
								className='inline-flex items-center rounded-full border border-border px-1.5 py-0 text-[10px]'
							>
								{cert}
							</span>
						))}
					</div>
				) : (
					<span className='text-xs text-muted-foreground'>{'\u2014'}</span>
				)}
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-sm tabular-nums'>
					{supplier.originSubtotal != null
						? formatCurrency(
								supplier.originSubtotal,
								supplier.currency ?? DEFAULT_CURRENCY
							)
						: '—'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-sm tabular-nums'>
					{supplier.freightSubtotal != null
						? formatCurrency(
								supplier.freightSubtotal,
								supplier.currency ?? DEFAULT_CURRENCY
							)
						: '—'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-sm tabular-nums'>
					{supplier.destinationSubtotal != null
						? formatCurrency(
								supplier.destinationSubtotal,
								supplier.currency ?? DEFAULT_CURRENCY
							)
						: '—'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 bg-muted/20'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span
					className={`text-sm font-bold tabular-nums ${isLowest ? 'text-green-600' : ''}`}
				>
					{supplier.quotedTotal != null
						? formatCurrency(
								Number(supplier.quotedTotal),
								supplier.currency ?? DEFAULT_CURRENCY
							)
						: '—'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-sm tabular-nums text-muted-foreground'>
					{supplier.destCustomsDuties != null
						? formatCurrency(
								Number(supplier.destCustomsDuties),
								supplier.currency ?? DEFAULT_CURRENCY
							)
						: '—'}
				</span>
			</div>

			<div
				className='px-3 flex items-center border-b border-border/40 overflow-hidden'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span
					className={`text-sm font-semibold ${isBestFit ? 'text-green-600' : ''}`}
				>
					{fitScore.toFixed(1)}
				</span>
			</div>

			<div
				className='px-3 flex items-center'
				style={{ height: COMPARISON_CONFIRM_HEIGHT }}
			>
				<Button
					size='sm'
					variant={isConfirmed ? 'default' : 'outline'}
					className={`w-full h-8 text-xs ${
						isConfirmed
							? 'bg-green-600 hover:bg-green-700 text-white border-green-600'
							: ''
					}`}
					onClick={onConfirm}
					disabled={isPending || isReadOnly}
					title={
						!isConfirmed
							? 'No quote submitted \u2014 cannot confirm'
							: undefined
					}
				>
					{isConfirmed ? (
						<>
							<Check className='size-3 mr-1' />
							Confirmed
						</>
					) : (
						'Confirm'
					)}
				</Button>
			</div>
		</Card>
	);
}

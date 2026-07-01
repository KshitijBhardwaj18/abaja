'use client';

import { PAYMENT_TERMS_OPTIONS } from '@repo/constants';
import { AwardedStatusEnum } from '@repo/enums';
import type {
	QuoteComparisonLineItemType,
	QuoteComparisonSupplierType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Check, ChevronDown, ChevronUp, Pencil, Trophy } from 'lucide-react';
import { useMemo } from 'react';

const PAYMENT_TERMS_MAP = Object.fromEntries(
	PAYMENT_TERMS_OPTIONS.map((o) => [o.value, o.label])
) as Record<string, string>;

const ROW_HEIGHT = 44;
const HEADER_HEIGHT = 96;
const CONFIRM_HEIGHT = 56;

const METRIC_ROWS = [
	{ key: 'price', label: 'Price / UOM' },
	{ key: 'subtotal', label: 'Line subtotal' },
	{ key: 'tax', label: 'Tax · VAT' },
	{ key: 'leadTime', label: 'Lead time' },
	{ key: 'total', label: '' },
	{ key: 'paymentTerms', label: 'Payment terms' },
	{ key: 'compliance', label: 'Compliance' },
] as const;

// Must match the total height of data rows + confirm button so "Not requested"
// cards align with supplier cards. Update if METRIC_ROWS or CONFIRM_HEIGHT changes.
const NOT_REQUESTED_HEIGHT = METRIC_ROWS.length * ROW_HEIGHT + CONFIRM_HEIGHT;

interface ItemComparisonSectionProps {
	item: QuoteComparisonLineItemType;
	itemIndex: number;
	suppliers: QuoteComparisonSupplierType[];
	fitScores: Map<string, number>;
	isCollapsed: boolean;
	onToggleCollapse: () => void;
	onConfirm: (lineItemId: string, rfqSupplierId: string | null) => void;
	onEditSupplier: (supplierId: string) => void;
	isPending: boolean;
	isReadOnly?: boolean;
}

export function ItemComparisonSection({
	item,
	itemIndex,
	suppliers,
	fitScores,
	isCollapsed,
	onToggleCollapse,
	onConfirm,
	onEditSupplier,
	isPending,
	isReadOnly = false,
}: ItemComparisonSectionProps) {
	const lowestSupplierId = useMemo(() => {
		const byCurrency = new Map<string, { id: string; price: number }>();
		for (const supplier of suppliers) {
			const si = item.supplierItems.find(
				(i) => i.rfqSupplierId === supplier.id
			);
			const price = si?.unitPrice;
			if (price == null || price <= 0) continue;
			const currency = supplier.currency ?? 'UNKNOWN';
			const existing = byCurrency.get(currency);
			if (!existing || price < existing.price) {
				byCurrency.set(currency, { id: supplier.id, price });
			}
		}
		if (byCurrency.size === 1) return [...byCurrency.values()][0]?.id ?? null;
		return null;
	}, [item, suppliers]);

	const bestFitSupplierId = useMemo(() => {
		let best: { id: string; score: number } | null = null;
		for (const supplier of suppliers) {
			const score = fitScores.get(supplier.id) ?? 0;
			if (!best || score > best.score) best = { id: supplier.id, score };
		}
		return best?.id ?? null;
	}, [suppliers, fitScores]);

	function getSupplierItem(supplierId: string) {
		return item.supplierItems.find((si) => si.rfqSupplierId === supplierId);
	}

	function fmtPrice(value: number | null | undefined, currency: string | null) {
		if (value == null) return '—';
		return `${currency ?? ''} ${Number(value).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}`;
	}

	const awardedStatus = item.awardedStatus;
	const isApproved = awardedStatus === AwardedStatusEnum.APPROVED;
	// Backend clears rewardedSupplierId + sets awardedStatus=PENDING on reject;
	// rejectionReason is the only signal that a rejection happened.
	const isRejected = !item.rewardedSupplierId && !!item.rejectionReason;
	const isPendingApproval =
		item.rewardedSupplierId !== null &&
		awardedStatus === AwardedStatusEnum.PENDING;

	const awardedSupplier = item.rewardedSupplierId
		? suppliers.find((s) => s.id === item.rewardedSupplierId)
		: null;

	return (
		<Card className='rounded-2xl shadow-none gap-0 py-0 overflow-hidden'>
			{/* Item header / collapse toggle */}
			<button
				type='button'
				className='flex items-center justify-between w-full px-4 py-3 hover:bg-secondary/30 transition-colors text-left'
				onClick={onToggleCollapse}
			>
				<div>
					<p className='text-[11px] font-medium text-muted-foreground uppercase tracking-wide'>
						Item {itemIndex + 1}
					</p>
					<p className='text-sm font-semibold mt-0.5'>{item.itemName}</p>
					<p className='text-xs text-muted-foreground mt-0.5'>
						{Number(item.quantity).toLocaleString()} {item.uom}
					</p>
					{isRejected && (
						<p className='mt-1 text-xs text-red-600 font-medium'>
							Sent back: {item.rejectionReason}
						</p>
					)}
				</div>
				<div className='flex items-center gap-2'>
					{/* Awarded supplier pill */}
					{awardedSupplier && !isRejected && (
						<span
							className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
								isApproved
									? 'bg-green-600 text-white'
									: 'bg-green-600 text-white'
							}`}
						>
							<Trophy className='size-3' />
							{awardedSupplier.supplierName}
						</span>
					)}
					{/* Approval status badge */}
					{isApproved && (
						<span className='inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold bg-green-100 text-green-700 border border-green-200'>
							<Check className='size-3' /> Approved
						</span>
					)}
					{isPendingApproval && (
						<span className='inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border border-amber-300 text-amber-700 bg-white'>
							Awaiting PH
						</span>
					)}
					{isCollapsed ? (
						<ChevronDown className='size-4 text-muted-foreground shrink-0' />
					) : (
						<ChevronUp className='size-4 text-muted-foreground shrink-0' />
					)}
				</div>
			</button>

			{/* Comparison body */}
			{!isCollapsed && item.supplierItems.length === 0 && (
				<div className='border-t border-border/60 px-4 py-8 text-center'>
					<p className='text-sm text-muted-foreground'>
						No suppliers were sent this item — go to Sourcing & RFQ to assign
						suppliers.
					</p>
				</div>
			)}
			{!isCollapsed && item.supplierItems.length > 0 && (
				<div className='border-t border-border/60 overflow-x-auto'>
					<div
						className='flex gap-3 p-4'
						style={{ minWidth: 160 + suppliers.length * 220 }}
					>
						{/* ── Label column ── */}
						<div className='w-40 shrink-0 sticky left-0 z-10 bg-card'>
							<div style={{ height: HEADER_HEIGHT }} />
							{METRIC_ROWS.map((row) => (
								<div
									key={row.key}
									className='flex items-center'
									style={{ height: ROW_HEIGHT }}
								>
									{row.key === 'total' ? (
										<span className='text-xs font-semibold'>
											Total cost ({suppliers[0]?.currency ?? '—'})
										</span>
									) : (
										<span className='text-xs text-muted-foreground'>
											{row.label}
										</span>
									)}
								</div>
							))}
							<div style={{ height: CONFIRM_HEIGHT }} />
						</div>

						{/* ── Supplier cards ── */}
						{suppliers.map((supplier) => {
							const si = getSupplierItem(supplier.id);
							const isNotRequested = si === undefined;

							if (isNotRequested) {
								return (
									<Card
										key={supplier.id}
										className='w-52 shrink-0 rounded-2xl gap-0 py-0 shadow-none flex flex-col border-border'
									>
										<div
											className='px-3 pt-3 pb-2 border-b border-border/40'
											style={{ height: HEADER_HEIGHT }}
										>
											<div className='flex items-start justify-between gap-2'>
												<p className='text-sm font-semibold leading-tight'>
													{supplier.supplierName}
												</p>
												{supplier.currency && (
													<span className='text-xs text-muted-foreground shrink-0'>
														{supplier.currency}
													</span>
												)}
											</div>
										</div>
										<div
											className='flex items-center justify-center px-3'
											style={{ height: NOT_REQUESTED_HEIGHT }}
										>
											<p className='text-xs text-muted-foreground text-center'>
												Not requested for this item
											</p>
										</div>
									</Card>
								);
							}

							const subtotal = si.unitPrice
								? Number(si.unitPrice) * Number(item.quantity)
								: null;
							const taxAmount =
								subtotal != null && si.taxPct
									? subtotal * (Number(si.taxPct) / 100)
									: null;
							const total =
								subtotal != null ? subtotal + (taxAmount ?? 0) : null;
							const isLowest = lowestSupplierId === supplier.id;
							const isBestFit = bestFitSupplierId === supplier.id;
							const isConfirmed = item.rewardedSupplierId === supplier.id;
							const hasQuote = si.unitPrice != null && Number(si.unitPrice) > 0;
							const fitScore = fitScores.get(supplier.id) ?? 0;
							const paymentTermsLabel = si.paymentTerms
								? (PAYMENT_TERMS_MAP[si.paymentTerms] ?? si.paymentTerms)
								: null;

							return (
								<Card
									key={supplier.id}
									className={`w-52 shrink-0 rounded-2xl gap-0 py-0 shadow-none flex flex-col transition-all ${
										isConfirmed
											? 'border-green-500 border-2 bg-green-500/5'
											: 'border-border'
									}`}
								>
									{/* Card header */}
									<div
										className='px-3 pt-3 pb-2 border-b border-border/40'
										style={{ height: HEADER_HEIGHT }}
									>
										<div className='flex items-start justify-between gap-2'>
											<p className='text-sm font-semibold leading-tight'>
												{supplier.supplierName}
											</p>
											<div className='flex items-center gap-1 shrink-0'>
												{supplier.currency && (
													<span className='text-xs text-muted-foreground'>
														{supplier.currency}
													</span>
												)}
												<button
													type='button'
													className='p-0.5 rounded transition-colors text-muted-foreground enabled:hover:bg-muted enabled:hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed'
													onClick={(e) => {
														e.stopPropagation();
														onEditSupplier(supplier.id);
													}}
													disabled={isApproved || isReadOnly}
													title={
														isReadOnly
															? 'Quote locked — order placed'
															: isApproved
																? 'Award approved — quote locked'
																: 'Edit quote'
													}
												>
													<Pencil className='size-3' />
												</button>
											</div>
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
										</div>
									</div>

									{/* Price / UOM */}
									<div
										className='px-3 flex items-center border-b border-border/40'
										style={{ height: ROW_HEIGHT }}
									>
										<span
											className={`text-sm font-medium tabular-nums ${isLowest ? 'text-green-600' : ''}`}
										>
											{si.unitPrice
												? Number(si.unitPrice).toLocaleString(undefined, {
														minimumFractionDigits: 3,
														maximumFractionDigits: 3,
													})
												: '—'}
										</span>
									</div>

									{/* Line subtotal */}
									<div
										className='px-3 flex items-center border-b border-border/40'
										style={{ height: ROW_HEIGHT }}
									>
										<span className='text-sm tabular-nums'>
											{fmtPrice(subtotal, supplier.currency)}
										</span>
									</div>

									{/* Tax · VAT */}
									<div
										className='px-3 flex items-center border-b border-border/40'
										style={{ height: ROW_HEIGHT }}
									>
										<span className='text-sm tabular-nums text-muted-foreground'>
											{fmtPrice(taxAmount, supplier.currency)}
										</span>
									</div>

									{/* Lead time */}
									<div
										className='px-3 flex items-center border-b border-border/40'
										style={{ height: ROW_HEIGHT }}
									>
										<span className='text-sm'>
											{si.leadTimeDays != null ? `${si.leadTimeDays}d` : '—'}
										</span>
									</div>

									{/* Total cost */}
									<div
										className='px-3 flex items-center border-b border-border/40 bg-muted/20'
										style={{ height: ROW_HEIGHT }}
									>
										<span
											className={`text-sm font-bold tabular-nums ${isLowest ? 'text-green-600' : ''}`}
										>
											{fmtPrice(total, supplier.currency)}
										</span>
									</div>

									{/* Payment terms */}
									<div
										className='px-3 flex items-center border-b border-border/40'
										style={{ height: ROW_HEIGHT }}
									>
										<span className='text-xs text-muted-foreground'>
											{paymentTermsLabel ?? '—'}
										</span>
									</div>

									{/* Compliance */}
									<div
										className='px-3 flex items-center gap-1 flex-wrap border-b border-border/40'
										style={{ height: ROW_HEIGHT }}
									>
										{supplier.qualifications.length > 0 ? (
											supplier.qualifications.map((q) => (
												<span
													key={q}
													className='text-[10px] bg-muted rounded px-1.5 py-0.5 font-medium'
												>
													{q}
												</span>
											))
										) : (
											<span className='text-xs text-muted-foreground'>—</span>
										)}
									</div>

									{/* Confirm button */}
									<div
										className='px-3 flex items-center'
										style={{ height: CONFIRM_HEIGHT }}
									>
										<Button
											size='sm'
											variant={isConfirmed ? 'default' : 'outline'}
											className={`w-full h-8 text-xs ${
												isConfirmed
													? 'bg-green-600 hover:bg-green-700 text-white border-green-600'
													: ''
											}`}
											onClick={() =>
												onConfirm(item.id, isConfirmed ? null : supplier.id)
											}
											disabled={
												isPending ||
												isApproved ||
												isReadOnly ||
												(!isConfirmed && !hasQuote)
											}
											title={
												!isConfirmed && !hasQuote
													? 'No quote submitted — cannot confirm'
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
						})}
					</div>
				</div>
			)}
		</Card>
	);
}

'use client';

import { PAYMENT_TERMS_OPTIONS } from '@repo/constants';
import type {
	LogQuoteFormValues,
	QuoteComparisonLineItemType,
	QuoteComparisonSupplierType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { FormControl, FormField, FormItem } from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { formatMoney } from '@repo/utils';
import {
	Check,
	GripVertical,
	Loader2,
	Pencil,
	Save,
	Trophy,
	X,
} from 'lucide-react';
import { memo, useCallback, useMemo } from 'react';
import type { Control, UseFormReturn } from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllPayTermsQuery, useCurrenciesQuery } from '@/queries';
import { ComparisonRow } from './ComparisonRow';

const PAYMENT_TERMS_MAP = Object.fromEntries(
	PAYMENT_TERMS_OPTIONS.map((o) => [o.value, o.label])
) as Record<string, string>;

export const REQUISITION_HEADER_HEIGHT = 96;
const CONFIRM_HEIGHT = 56;

interface SupplierComparisonCardProps {
	item: QuoteComparisonLineItemType;
	supplier: QuoteComparisonSupplierType;
	si: QuoteComparisonLineItemType['supplierItems'][number];
	isLowest: boolean;
	isBestFit: boolean;
	isConfirmed: boolean;
	isReadOnly: boolean;
	isPending: boolean;
	fitScore: number;
	isEditing: boolean;
	isEditingDisabled: boolean;
	editControl: Control<LogQuoteFormValues> | null;
	editForm: UseFormReturn<LogQuoteFormValues> | null;
	lineFormIndex: number | undefined;
	onEditToggle: () => void;
	onConfirm: (lineItemId: string, rfqSupplierId: string | null) => void;
	onSaveEdit: () => void;
	isSavingEdit: boolean;
	isDragging: boolean;
	onDragStart: () => void;
	onDragEnd: () => void;
	onDropOnto: () => void;
}

function SupplierComparisonCardImpl({
	item,
	supplier,
	si,
	isLowest,
	isBestFit,
	isConfirmed,
	isReadOnly,
	isPending,
	fitScore,
	isEditing,
	isEditingDisabled,
	editControl,
	editForm,
	lineFormIndex,
	onEditToggle,
	onConfirm,
	onSaveEdit,
	isSavingEdit,
	isDragging,
	onDragStart,
	onDragEnd,
	onDropOnto,
}: SupplierComparisonCardProps) {
	const { data: payTerms = [] } = useAllPayTermsQuery();
	const payTermOptions = useMemo(
		() =>
			payTerms.map((pt) => ({
				value: `${pt.code} - ${pt.description}`,
				label: `${pt.code} - ${pt.description}`,
			})),
		[payTerms]
	);

	const { data: currencies = [] } = useCurrenciesQuery();
	const currencyOptions = useMemo(
		() =>
			currencies.map((c) => ({
				value: c.isoCode,
				label: `${c.isoCode} - ${c.currencyName}`,
			})),
		[currencies]
	);

	// A supplier's edit mode is shared across every item they quoted on (one
	// form covers all their lines) - but a cancelled item's own card must
	// never become editable just because the same supplier is being edited
	// via a different, still-active item.
	const canEditThisLine =
		isEditing &&
		!isReadOnly &&
		editControl !== null &&
		lineFormIndex !== undefined;

	const watchedLines = useWatch({
		control: editControl ?? undefined,
		name: 'lines',
	});
	const watchedLine =
		canEditThisLine && lineFormIndex !== undefined
			? watchedLines?.[lineFormIndex]
			: undefined;

	const watchedCurrency = useWatch({
		control: editControl ?? undefined,
		name: 'currency',
	});
	const liveCurrency = canEditThisLine
		? (watchedCurrency ?? supplier.currency)
		: supplier.currency;

	const liveUnitPrice = canEditThisLine
		? (watchedLine?.unitPrice ?? 0)
		: (si.unitPrice ?? 0);
	const liveTaxPct = canEditThisLine
		? (watchedLine?.taxPct ?? 0)
		: (si.taxPct ?? 0);

	const setAmountFor = useCallback(
		(addedCostId: string, amount: number) => {
			if (!editForm || lineFormIndex === undefined) return;
			const current =
				editForm.getValues(`lines.${lineFormIndex}.addedCostAmounts`) ?? [];
			const idx = current.findIndex((a) => a.addedCostId === addedCostId);
			if (idx >= 0) {
				editForm.setValue(
					`lines.${lineFormIndex}.addedCostAmounts.${idx}.amount`,
					amount,
					{ shouldDirty: true }
				);
			} else {
				editForm.setValue(
					`lines.${lineFormIndex}.addedCostAmounts`,
					[...current, { addedCostId, amount }],
					{ shouldDirty: true }
				);
			}
		},
		[editForm, lineFormIndex]
	);

	const amountsForTotal = canEditThisLine
		? (watchedLine?.addedCostAmounts ?? [])
		: si.addedCostAmounts;

	const { subtotal, taxAmount, total, totalAddedCosts, landedCost } =
		useMemo(() => {
			const subtotal = liveUnitPrice
				? liveUnitPrice * Number(item.quantity)
				: null;
			const taxAmount =
				subtotal != null && liveTaxPct ? subtotal * (liveTaxPct / 100) : null;
			const total = subtotal != null ? subtotal + (taxAmount ?? 0) : null;
			const totalAddedCosts = amountsForTotal.reduce(
				(sum, a) => sum + (a.amount || 0),
				0
			);
			const landedCost = total != null ? total + totalAddedCosts : null;
			return { subtotal, taxAmount, total, totalAddedCosts, landedCost };
		}, [liveUnitPrice, liveTaxPct, item.quantity, amountsForTotal]);

	const hasQuote = si.unitPrice != null && Number(si.unitPrice) > 0;
	const paymentTermsLabel = si.paymentTerms
		? (PAYMENT_TERMS_MAP[si.paymentTerms] ?? si.paymentTerms)
		: null;

	return (
		<Card
			draggable={!isEditing && !isReadOnly}
			onDragStart={(e) => {
				e.dataTransfer.effectAllowed = 'move';
				onDragStart();
			}}
			onDragEnd={onDragEnd}
			onDragOver={(e) => e.preventDefault()}
			onDrop={(e) => {
				e.preventDefault();
				onDropOnto();
			}}
			className={`w-52 shrink-0 rounded-2xl gap-0 py-0 shadow-none flex flex-col transition-all ${
				isDragging ? 'opacity-40' : ''
			} ${
				isConfirmed
					? 'border-green-500 border-2 bg-green-500/5'
					: isEditing && !isReadOnly
						? 'border-primary border-2 bg-muted'
						: 'border-border'
			}`}
		>
			{/* Card header */}
			<div
				className='px-3 pt-3 pb-2 border-b border-border/40'
				style={{ height: REQUISITION_HEADER_HEIGHT }}
			>
				<div className='flex items-start justify-between gap-2'>
					<span className='flex items-start gap-1 min-w-0'>
						<GripVertical
							className='size-3.5 text-muted-foreground/50 shrink-0 mt-0.5 cursor-grab active:cursor-grabbing'
							aria-hidden
						/>
						<p
							className='text-sm font-semibold leading-tight line-clamp-2'
							title={supplier.supplierName}
						>
							{supplier.supplierName}
						</p>
					</span>
					<div className='flex items-center gap-1 shrink-0'>
						{(!isEditing || isReadOnly) && supplier.currency && (
							<span className='text-xs text-muted-foreground'>
								{supplier.currency}
							</span>
						)}
						{isEditing && !isReadOnly ? (
							<>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											type='button'
											variant='ghost'
											size='icon'
											className='size-7'
											onClick={(e) => {
												e.stopPropagation();
												onEditToggle();
											}}
											disabled={isSavingEdit}
										>
											<X className='size-3.5' />
										</Button>
									</TooltipTrigger>
									<TooltipContent>Cancel</TooltipContent>
								</Tooltip>
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											size='icon'
											className='size-7 text-white'
											onClick={(e) => {
												e.stopPropagation();
												onSaveEdit();
											}}
											disabled={isSavingEdit}
										>
											{isSavingEdit ? (
												<Loader2 className='size-3.5 animate-spin' />
											) : (
												<Save className='size-3.5' />
											)}
										</Button>
									</TooltipTrigger>
									<TooltipContent>Save</TooltipContent>
								</Tooltip>
							</>
						) : (
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										type='button'
										variant='outline'
										size='icon'
										className='size-7 shrink-0'
										onClick={(e) => {
											e.stopPropagation();
											onEditToggle();
										}}
										disabled={isReadOnly || isEditingDisabled}
									>
										<Pencil className='size-3' />
									</Button>
								</TooltipTrigger>
								<TooltipContent>
									{isReadOnly
										? 'Quote locked - order placed'
										: isEditingDisabled
											? 'Finish editing the other supplier first'
											: 'Edit quote'}
								</TooltipContent>
							</Tooltip>
						)}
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
						{!isConfirmed && isBestFit && <Trophy className='size-3' />}
						Fit {fitScore.toFixed(1)}
					</span>
					{isLowest && (
						<span className='inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold bg-muted text-foreground border border-border'>
							Lowest
						</span>
					)}
					{isEditing && !isReadOnly && (
						<span className='text-xs text-muted-foreground'>Editing</span>
					)}
				</div>
			</div>

			{/* Currency - one currency per supplier (not per line), so it edits
			via the top-level `currency` field. Switching this changes the
			currency the whole card's price/subtotal/tax/totals are labelled in. */}
			<ComparisonRow>
				{isEditing && !isReadOnly && editControl ? (
					<FormField
						control={editControl}
						name='currency'
						render={({ field }) => (
							<FormItem className='w-full space-y-0'>
								<FormControl>
									<SearchableSelect
										options={currencyOptions}
										value={field.value ?? ''}
										onChange={(v) => {
											field.onChange(v);
											// OMR is Oman Rial itself - there's nothing to
											// convert, so the rate is always exactly 1.
											if (v === 'OMR') {
												editForm?.setValue('rateToOmanRial', 1, {
													shouldDirty: true,
												});
											}
										}}
										placeholder='Select'
										searchPlaceholder='Search...'
										className='h-7 bg-transparent text-sm'
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				) : (
					<span className='text-sm text-muted-foreground'>
						{supplier.currency ?? '-'}
					</span>
				)}
			</ComparisonRow>

			{/* Exchange rate → RO - one rate per supplier (not per line), so it
			edits via the top-level `rateToOmanRial` field rather than a
			`lines.{index}` path. */}
			<ComparisonRow>
				{isEditing && !isReadOnly && editControl ? (
					<div className='flex flex-nowrap items-center gap-1.5 text-sm'>
						<span className='text-muted-foreground shrink-0'>1 =</span>
						<FormField
							control={editControl}
							name='rateToOmanRial'
							render={({ field }) => (
								<FormItem className='shrink-0 space-y-0'>
									<FormControl>
										<Input
											type='number'
											min={0}
											step='0.0001'
											className='[appearance:textfield] h-7 w-20 text-sm [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none disabled:opacity-100'
											value={liveCurrency === 'OMR' ? 1 : (field.value ?? '')}
											disabled={liveCurrency === 'OMR'}
											onFocus={(e) => e.currentTarget.select()}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
						<span className='text-muted-foreground shrink-0'>OMR</span>
					</div>
				) : (
					<span className='text-sm tabular-nums text-muted-foreground'>
						{supplier.rateToOmanRial != null
							? `1 = ${supplier.rateToOmanRial.toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 })} OMR`
							: '-'}
					</span>
				)}
			</ComparisonRow>

			{/* Price / UOM */}
			<ComparisonRow>
				{canEditThisLine && editControl ? (
					<FormField
						control={editControl}
						name={`lines.${lineFormIndex}.unitPrice`}
						render={({ field }) => (
							<FormItem className='w-full space-y-0'>
								<FormControl>
									<Input
										type='number'
										min={0}
										step='0.001'
										className='h-7 text-sm'
										value={field.value ?? ''}
										onFocus={(e) => e.currentTarget.select()}
										onChange={(e) =>
											field.onChange(Number(e.target.value) || 0)
										}
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				) : (
					<span
						className={`text-sm font-medium tabular-nums ${isLowest ? 'text-green-600' : ''}`}
					>
						{si.unitPrice
							? Number(si.unitPrice).toLocaleString(undefined, {
									minimumFractionDigits: 3,
									maximumFractionDigits: 3,
								})
							: '-'}
					</span>
				)}
			</ComparisonRow>

			{/* Line subtotal */}
			<ComparisonRow>
				<span className='text-sm tabular-nums'>
					{formatMoney(subtotal, liveCurrency)}
				</span>
			</ComparisonRow>

			{/* VAT */}
			<ComparisonRow>
				{canEditThisLine && editControl ? (
					<FormField
						control={editControl}
						name={`lines.${lineFormIndex}.taxPct`}
						render={({ field }) => (
							<FormItem className='w-full space-y-0'>
								<FormControl>
									<div className='relative'>
										<Input
											type='number'
											min={0}
											max={100}
											className='h-7 text-sm pr-6'
											value={field.value ?? ''}
											onFocus={(e) => e.currentTarget.select()}
											onChange={(e) =>
												field.onChange(
													e.target.value === ''
														? undefined
														: Number(e.target.value)
												)
											}
											placeholder='%'
										/>
										{field.value !== undefined && field.value !== null && (
											<span className='pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
												%
											</span>
										)}
									</div>
								</FormControl>
							</FormItem>
						)}
					/>
				) : (
					<span className='text-sm tabular-nums text-muted-foreground'>
						{formatMoney(taxAmount, liveCurrency)}
					</span>
				)}
			</ComparisonRow>

			{/* Lead time */}
			<ComparisonRow>
				{canEditThisLine && editControl ? (
					<FormField
						control={editControl}
						name={`lines.${lineFormIndex}.leadTimeDays`}
						render={({ field }) => (
							<FormItem className='w-full space-y-0'>
								<FormControl>
									<Input
										type='number'
										min={0}
										className='h-7 text-sm'
										value={field.value ?? ''}
										onFocus={(e) => e.currentTarget.select()}
										onChange={(e) =>
											field.onChange(
												e.target.value === ''
													? undefined
													: Number(e.target.value)
											)
										}
										placeholder='days'
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				) : (
					<span className='text-sm'>
						{si.leadTimeDays != null ? `${si.leadTimeDays}d` : '-'}
					</span>
				)}
			</ComparisonRow>

			{/* Total cost */}
			<ComparisonRow className='bg-muted/20'>
				<span
					className={`text-sm font-bold tabular-nums ${isLowest ? 'text-green-600' : ''}`}
				>
					{formatMoney(total, liveCurrency)}
				</span>
			</ComparisonRow>

			{/* Payment terms */}
			<ComparisonRow>
				{canEditThisLine && editControl ? (
					<FormField
						control={editControl}
						name={`lines.${lineFormIndex}.paymentTerms`}
						render={({ field }) => (
							<FormItem className='w-full space-y-0'>
								<FormControl>
									<SearchableSelect
										options={payTermOptions}
										value={field.value ?? ''}
										onChange={(v) => field.onChange(v || undefined)}
										placeholder='Select'
										searchPlaceholder='Search...'
										className='h-7 bg-transparent text-sm'
									/>
								</FormControl>
							</FormItem>
						)}
					/>
				) : (
					<span className='text-xs text-muted-foreground'>
						{paymentTermsLabel ?? '-'}
					</span>
				)}
			</ComparisonRow>

			{/* Compliance */}
			<ComparisonRow className='gap-1 flex-wrap'>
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
					<span className='text-xs text-muted-foreground'>-</span>
				)}
			</ComparisonRow>

			{/* Added cost amounts - one row per item-level cost name, in the
			same order as the sticky label column so they line up. */}
			{item.addedCosts.map((cost) => {
				const savedAmount =
					si.addedCostAmounts.find((a) => a.addedCostId === cost.id)?.amount ??
					null;
				const liveAmounts = watchedLine?.addedCostAmounts ?? [];
				const liveAmount = liveAmounts.find(
					(a) => a.addedCostId === cost.id
				)?.amount;

				return (
					<ComparisonRow key={cost.id}>
						{canEditThisLine ? (
							<Input
								type='number'
								min={0}
								className='h-7 text-sm'
								value={liveAmount ?? ''}
								onFocus={(e) => e.currentTarget.select()}
								onChange={(e) =>
									setAmountFor(cost.id, Number(e.target.value) || 0)
								}
							/>
						) : (
							<span className='text-sm tabular-nums text-muted-foreground'>
								{savedAmount != null
									? formatMoney(savedAmount, liveCurrency)
									: '-'}
							</span>
						)}
					</ComparisonRow>
				);
			})}

			{/* Total added costs */}
			<ComparisonRow>
				<span className='text-sm font-medium tabular-nums'>
					{formatMoney(totalAddedCosts, liveCurrency)}
				</span>
			</ComparisonRow>

			{/* Landed cost */}
			<ComparisonRow className='bg-green-500/5'>
				<span
					className={`text-sm font-bold tabular-nums ${isLowest ? 'text-green-600' : ''}`}
				>
					{formatMoney(landedCost, liveCurrency)}
				</span>
			</ComparisonRow>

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
					onClick={() => onConfirm(item.id, isConfirmed ? null : supplier.id)}
					disabled={
						isPending || isReadOnly || isEditing || (!isConfirmed && !hasQuote)
					}
					title={
						!isConfirmed && !hasQuote
							? 'No quote submitted - cannot confirm'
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

export const SupplierComparisonCard = memo(SupplierComparisonCardImpl);

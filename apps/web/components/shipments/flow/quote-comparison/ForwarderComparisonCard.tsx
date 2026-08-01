'use client';

import {
	COMPARISON_CONFIRM_HEIGHT,
	DEFAULT_CURRENCY,
	INCOTERM_OPTIONS,
} from '@repo/constants';
import type {
	FreightQuoteComparisonSupplier,
	FreightQuoteField,
	SupplierSaveData,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { formatCurrency, formatDate } from '@repo/utils';
import { Trophy } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllPayTermsQuery } from '@/queries';
import { ComparisonCardHeader } from './ComparisonCardHeader';
import { ComparisonRow } from './ComparisonRow';

interface ForwarderComparisonCardProps {
	supplier: FreightQuoteComparisonSupplier;
	quoteFields: FreightQuoteField[];
	isConfirmed: boolean;
	isLowest: boolean;
	isBestFit: boolean;
	fitScore: number;
	onConfirm: () => void;
	onSave: (data: SupplierSaveData, onDone: () => void) => void;
	isPending: boolean;
	isReadOnly: boolean;
}

export function ForwarderComparisonCard({
	supplier,
	quoteFields,
	isConfirmed,
	isLowest,
	isBestFit,
	fitScore,
	onConfirm,
	onSave,
	isPending,
	isReadOnly,
}: ForwarderComparisonCardProps) {
	const { data: allPayTerms = [] } = useAllPayTermsQuery();

	const payTermOptions = useMemo(
		() =>
			allPayTerms
				.filter((p) => p.isActive)
				.map((p) => ({
					value: p.code,
					label: `${p.code} — ${p.description}`,
				})),
		[allPayTerms]
	);

	const incotermOptions = useMemo(
		() => INCOTERM_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
		[]
	);

	const [isEditing, setIsEditing] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [incoterm, setIncoterm] = useState(supplier.incoterm ?? '');
	const [transitDays, setTransitDays] = useState(
		supplier.transitDays?.toString() ?? ''
	);
	const [paymentTerms, setPaymentTerms] = useState(supplier.paymentTerms ?? '');
	const [certifications, setCertifications] = useState(
		supplier.certifications?.join(', ') ?? ''
	);
	const [fieldDraft, setFieldDraft] = useState<Record<string, string>>({});

	const resetToSupplier = useCallback(() => {
		setIncoterm(supplier.incoterm ?? '');
		setTransitDays(supplier.transitDays?.toString() ?? '');
		setPaymentTerms(supplier.paymentTerms ?? '');
		setCertifications(supplier.certifications?.join(', ') ?? '');
		const draft: Record<string, string> = {};
		for (const f of quoteFields) {
			const val = supplier.fieldValues[f.id];
			draft[f.id] = val != null ? val.toString() : '';
		}
		setFieldDraft(draft);
	}, [supplier, quoteFields]);

	useEffect(() => {
		resetToSupplier();
	}, [resetToSupplier]);

	const handleCancel = useCallback(() => {
		resetToSupplier();
		setIsEditing(false);
	}, [resetToSupplier]);

	const handleSave = useCallback(() => {
		const values = quoteFields.map((f) => ({
			fieldId: f.id,
			numericValue: fieldDraft[f.id] ? Number(fieldDraft[f.id]) : null,
		}));
		setIsSaving(true);
		onSave(
			{
				incoterm: incoterm || null,
				transitDays: transitDays ? Number(transitDays) : null,
				paymentTerms: paymentTerms || null,
				certifications: certifications
					? certifications
							.split(',')
							.map((s) => s.trim())
							.filter(Boolean)
					: [],
				currency: supplier.currency,
				fieldValues: values,
			},
			() => {
				setIsSaving(false);
				setIsEditing(false);
			}
		);
	}, [
		quoteFields,
		fieldDraft,
		incoterm,
		transitDays,
		paymentTerms,
		certifications,
		supplier.currency,
		onSave,
	]);

	const currency = supplier.currency ?? DEFAULT_CURRENCY;
	const disabled = isSaving;

	const totalAddedCost = isEditing
		? quoteFields.reduce((sum, f) => {
				const v = fieldDraft[f.id];
				return sum + (v ? Number(v) || 0 : 0);
			}, 0)
		: supplier.totalAddedCost;

	return (
		<Card
			className={`w-60 shrink-0 rounded-2xl gap-0 py-0 shadow-none flex flex-col transition-all ${
				isConfirmed
					? 'border-green-500 border-2 bg-green-500/5'
					: 'border-border'
			} ${isEditing ? 'bg-muted/30' : ''}`}
		>
			<ComparisonCardHeader
				name={supplier.supplier.name}
				fitScore={fitScore}
				isConfirmed={isConfirmed}
				isBestFit={isBestFit}
				isLowest={isLowest}
				isEditing={isEditing}
				isSaving={isSaving}
				isReadOnly={isReadOnly}
				onEdit={() => setIsEditing(true)}
				onSave={handleSave}
				onCancel={handleCancel}
			/>

			{/* Incoterm */}
			<ComparisonRow>
				{isEditing ? (
					<SearchableSelect
						options={incotermOptions}
						value={incoterm || undefined}
						onChange={setIncoterm}
						placeholder='Select'
						searchPlaceholder='Search incoterm...'
						emptyMessage='No incoterm found.'
						size='sm'
						disabled={disabled}
					/>
				) : (
					<span className='text-sm'>{supplier.incoterm ?? '—'}</span>
				)}
			</ComparisonRow>

			{/* Transit days */}
			<ComparisonRow>
				{isEditing ? (
					<Input
						type='number'
						className='h-7 text-xs'
						placeholder='days'
						value={transitDays}
						onChange={(e) => setTransitDays(e.target.value)}
						disabled={disabled}
					/>
				) : (
					<span className='text-sm'>
						{supplier.transitDays != null ? `${supplier.transitDays}d` : '—'}
					</span>
				)}
			</ComparisonRow>

			{/* Rate validity */}
			<ComparisonRow>
				<span className='text-xs text-muted-foreground truncate'>
					{supplier.rateValidUntil ? formatDate(supplier.rateValidUntil) : '—'}
				</span>
			</ComparisonRow>

			{/* Payment terms */}
			<ComparisonRow className='overflow-hidden'>
				{isEditing ? (
					<SearchableSelect
						options={payTermOptions}
						value={paymentTerms || undefined}
						onChange={setPaymentTerms}
						placeholder='Select'
						searchPlaceholder='Search payment terms...'
						emptyMessage='No payment terms found.'
						size='sm'
						disabled={disabled}
					/>
				) : (
					<span className='text-xs text-muted-foreground truncate'>
						{supplier.paymentTerms ?? '—'}
					</span>
				)}
			</ComparisonRow>

			{/* Certifications */}
			<ComparisonRow>
				{isEditing ? (
					<Input
						className='h-7 text-xs'
						placeholder='ISO 9001, ...'
						value={certifications}
						onChange={(e) => setCertifications(e.target.value)}
						disabled={disabled}
					/>
				) : supplier.certifications?.length ? (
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
					<span className='text-xs text-muted-foreground'>{'—'}</span>
				)}
			</ComparisonRow>

			{/* Dynamic fields */}
			{quoteFields.map((field) => (
				<ComparisonRow key={field.id}>
					{isEditing ? (
						<Input
							type='number'
							className='h-7 text-xs'
							placeholder='0'
							value={fieldDraft[field.id] ?? ''}
							disabled={disabled}
							onChange={(e) =>
								setFieldDraft((prev) => ({
									...prev,
									[field.id]: e.target.value,
								}))
							}
						/>
					) : (
						<span className='text-sm tabular-nums'>
							{supplier.fieldValues[field.id] != null
								? formatCurrency(supplier.fieldValues[field.id] ?? 0, currency)
								: '—'}
						</span>
					)}
				</ComparisonRow>
			))}

			{/* Total added costs */}
			<ComparisonRow>
				<span className='text-sm font-semibold tabular-nums'>
					{totalAddedCost != null && totalAddedCost !== 0
						? formatCurrency(Number(totalAddedCost), currency)
						: '—'}
				</span>
			</ComparisonRow>

			{/* Landed cost */}
			<ComparisonRow className='bg-green-50 dark:bg-green-900/30'>
				<span
					className={`text-sm font-bold tabular-nums ${isLowest ? 'text-green-600 dark:text-green-400' : ''}`}
				>
					{supplier.landedCost != null
						? formatCurrency(Number(supplier.landedCost), currency)
						: '—'}
				</span>
			</ComparisonRow>

			{/* Confirm button */}
			<div
				className='px-3 flex items-center'
				style={{ height: COMPARISON_CONFIRM_HEIGHT }}
			>
				<Button
					size='sm'
					variant={isConfirmed ? 'default' : 'outline'}
					className={`w-full h-8 text-xs ${
						isConfirmed
							? 'bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-500 text-white border-green-600 dark:border-green-600'
							: ''
					}`}
					onClick={onConfirm}
					disabled={isPending || isReadOnly}
				>
					{isConfirmed ? (
						<>
							<Trophy className='size-3 mr-1' />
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

'use client';

import {
	COMPARISON_CONFIRM_HEIGHT,
	COMPARISON_ROW_HEIGHT,
} from '@repo/constants';
import type { QuoteComparisonLineItemType } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { useEffect, useState } from 'react';

const METRIC_ROWS = [
	{
		key: 'currency',
		label: 'Currency',
		hint: "The currency this supplier's quote is entered in",
	},
	{
		key: 'exchangeRate',
		label: 'Exchange rate → OMR',
		hint: "1 unit of this supplier's quoted currency, converted to Oman Rial",
	},
	{
		key: 'price',
		label: 'Price / UOM',
		hint: 'Unit price quoted by the supplier',
	},
	{
		key: 'subtotal',
		label: 'Line subtotal',
		hint: 'Unit price × quantity, before tax',
	},
	{ key: 'tax', label: 'VAT', hint: 'Tax/VAT amount on the subtotal' },
	{
		key: 'leadTime',
		label: 'Lead time',
		hint: 'Delivery lead time quoted, in days',
	},
	{
		key: 'total',
		label: '',
		hint: 'Line subtotal + tax',
	},
	{
		key: 'paymentTerms',
		label: 'Payment terms',
		hint: 'Payment terms quoted by the supplier',
	},
	{
		key: 'compliance',
		label: 'Compliance',
		hint: 'Certifications/qualifications this supplier holds',
	},
] as const;

const TOTAL_ADDED_COSTS_HINT =
	'Sum of all named cost rows below (freight, packing, etc.)';
const LANDED_COST_HINT = 'Line subtotal + tax + total added costs';

interface ComparisonLabelColumnProps {
	item: QuoteComparisonLineItemType;
	headerHeight: number;
	currency: string | null | undefined;
	onRenameCost: (addedCostId: string, label: string) => void;
	onDeleteCost: (addedCostId: string) => void;
	onAddCost: () => void;
	isAddingCost: boolean;
	canAddAnotherCost: boolean;
}

export function ComparisonLabelColumn({
	item,
	headerHeight,
	currency,
	onRenameCost,
	onDeleteCost,
	onAddCost,
	isAddingCost,
	canAddAnotherCost,
}: ComparisonLabelColumnProps) {
	return (
		<div className='w-40 shrink-0 bg-card z-10 py-4 pl-4'>
			<div style={{ height: headerHeight }} />
			{METRIC_ROWS.map((row) => (
				<div
					key={row.key}
					className='flex items-center'
					style={{ height: COMPARISON_ROW_HEIGHT }}
				>
					{row.key === 'total' ? (
						<span className='text-xs font-semibold' title={row.hint}>
							Total cost ({currency ?? '-'})
						</span>
					) : (
						<span className='text-xs text-muted-foreground' title={row.hint}>
							{row.label}
						</span>
					)}
				</div>
			))}

			{/* Cost row names - entered here once, shared by every
			supplier card to the right. No "Edit" click needed. */}
			{item.addedCosts.map((cost) => (
				<AddedCostLabelRow
					key={cost.id}
					label={cost.label}
					onRename={(label) => onRenameCost(cost.id, label)}
					onDelete={() => onDeleteCost(cost.id)}
				/>
			))}
			<div
				className='flex items-center'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-xs font-semibold' title={TOTAL_ADDED_COSTS_HINT}>
					Total added costs
				</span>
			</div>
			<div
				className='flex items-center'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-xs font-semibold' title={LANDED_COST_HINT}>
					Landed cost
				</span>
			</div>
			<div
				className='flex items-center pr-3'
				style={{ height: COMPARISON_CONFIRM_HEIGHT }}
			>
				<Button
					type='button'
					variant='outline'
					size='sm'
					className='h-7 gap-1 text-xs w-full'
					onClick={onAddCost}
					disabled={isAddingCost || !canAddAnotherCost}
					title={
						canAddAnotherCost
							? undefined
							: 'Name the last added cost before adding another'
					}
				>
					<Plus className='size-3' />
					Add cost
				</Button>
			</div>
		</div>
	);
}

function AddedCostLabelRow({
	label,
	onRename,
	onDelete,
}: {
	label: string;
	onRename: (label: string) => void;
	onDelete: () => void;
}) {
	const [isEditing, setIsEditing] = useState(false);
	const [value, setValue] = useState(label);
	useEffect(() => {
		setValue(label);
		setIsEditing(false);
	}, [label]);

	const handleSave = () => {
		const trimmed = value.trim();
		if (trimmed && trimmed !== label) {
			onRename(trimmed);
		}
		setIsEditing(false);
	};

	const handleKeyDown = (e: KeyboardEvent) => {
		if (e.key === 'Enter') handleSave();
		if (e.key === 'Escape') {
			setValue(label);
			setIsEditing(false);
		}
	};

	return (
		<div
			className='group flex items-center gap-1 pr-2'
			style={{ height: COMPARISON_ROW_HEIGHT }}
		>
			{isEditing ? (
				<>
					<Input
						value={value}
						onChange={(e) => setValue(e.target.value)}
						onKeyDown={handleKeyDown}
						onBlur={handleSave}
						autoFocus
						placeholder='Name this cost...'
						className='h-7 min-w-0 flex-1 text-xs'
					/>
					<button
						type='button'
						onClick={handleSave}
						className='shrink-0 text-green-600 hover:text-green-700 transition-colors'
					>
						<Check className='size-3.5' />
					</button>
				</>
			) : (
				<>
					<span
						className='text-xs text-muted-foreground truncate flex-1'
						title={label}
					>
						{label || 'Name this cost...'}
					</span>
					<button
						type='button'
						onClick={() => setIsEditing(true)}
						className='shrink-0 text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100'
					>
						<Pencil className='size-3' />
					</button>
					<button
						type='button'
						onClick={onDelete}
						className='shrink-0 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100'
					>
						<Trash2 className='size-3.5' />
					</button>
				</>
			)}
		</div>
	);
}

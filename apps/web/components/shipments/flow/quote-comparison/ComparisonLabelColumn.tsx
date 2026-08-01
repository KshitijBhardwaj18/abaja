'use client';

import {
	COMPARISON_CONFIRM_HEIGHT,
	COMPARISON_HEADER_HEIGHT,
	COMPARISON_PREDEFINED_ROWS,
	COMPARISON_ROW_HEIGHT,
} from '@repo/constants';
import type { FreightQuoteField } from '@repo/types';
import { Plus } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import { QuoteFieldLabel } from './QuoteFieldLabel';

interface ComparisonLabelColumnProps {
	quoteFields: FreightQuoteField[];
	onAddCost: () => void;
	isAddingCost: boolean;
	onRenameField: (fieldId: string, name: string) => void;
	onDeleteField: (fieldId: string) => void;
	renamingFieldId: string | null;
	isReadOnly: boolean;
}

export function ComparisonLabelColumn({
	quoteFields,
	onAddCost,
	isAddingCost,
	onRenameField,
	onDeleteField,
	renamingFieldId,
	isReadOnly,
}: ComparisonLabelColumnProps) {
	return (
		<div className='w-44 shrink-0'>
			<div
				className='flex items-end'
				style={{ height: COMPARISON_HEADER_HEIGHT }}
			>
				<span className='text-xs text-muted-foreground pb-2'>Metric</span>
			</div>

			{COMPARISON_PREDEFINED_ROWS.map((row) => (
				<div
					key={row.key}
					className='flex items-center'
					style={{ height: COMPARISON_ROW_HEIGHT }}
				>
					<span className='text-xs text-muted-foreground'>{row.label}</span>
				</div>
			))}

			{quoteFields.map((field) =>
				isReadOnly ? (
					<div
						key={field.id}
						className='flex items-center'
						style={{ height: COMPARISON_ROW_HEIGHT }}
					>
						<span className='text-xs text-muted-foreground'>{field.name}</span>
					</div>
				) : (
					<div key={field.id} className='group'>
						<QuoteFieldLabel
							name={field.name}
							onRename={(name) => onRenameField(field.id, name)}
							onDelete={() => onDeleteField(field.id)}
							isRenaming={renamingFieldId === field.id}
						/>
					</div>
				)
			)}

			<div
				className='flex items-center'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-xs font-semibold'>Total added costs</span>
			</div>

			<div
				className='flex items-center'
				style={{ height: COMPARISON_ROW_HEIGHT }}
			>
				<span className='text-xs font-bold'>Landed cost</span>
			</div>

			<div
				className='flex items-center'
				style={{ height: COMPARISON_CONFIRM_HEIGHT }}
			>
				{!isReadOnly && (
					<LoadingButton
						variant='outline'
						size='sm'
						className='w-full h-8 text-xs'
						onClick={onAddCost}
						isLoading={isAddingCost}
					>
						{!isAddingCost && <Plus className='size-3 mr-1' />}
						Add cost
					</LoadingButton>
				)}
			</div>
		</div>
	);
}

'use client';

import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';
import { Plus, Trash2 } from 'lucide-react';

export interface AddedCostLine {
	srNo: number;
	label: string;
	amount: number;
}

interface AddedCostsEditorProps {
	title?: string;
	addButtonLabel?: string;
	fields: { id: string }[];
	values: AddedCostLine[];
	onAdd: () => void;
	onRemove: (index: number) => void;
	onChangeLabel: (index: number, value: string) => void;
	onChangeAmount: (index: number, value: number) => void;
}

export function AddedCostsEditor({
	title = 'Additional charges',
	addButtonLabel = 'Add charge',
	fields,
	values,
	onAdd,
	onRemove,
	onChangeLabel,
	onChangeAmount,
}: AddedCostsEditorProps) {
	return (
		<div className='space-y-2'>
			<div className='flex items-center justify-between'>
				<span className='text-sm text-muted-foreground'>{title}</span>
				<Button
					type='button'
					variant='outline'
					size='sm'
					className='h-7 gap-1 text-xs'
					onClick={onAdd}
				>
					<Plus className='size-3' />
					{addButtonLabel}
				</Button>
			</div>

			{fields.map((field, index) => (
				<div key={field.id} className='flex items-center gap-2'>
					<Input
						value={values[index]?.label ?? ''}
						onChange={(e) => onChangeLabel(index, e.target.value)}
						placeholder='Charge name'
						className='h-8 min-w-0 flex-1 text-sm'
					/>
					<Input
						type='number'
						min={0}
						value={values[index]?.amount ?? 0}
						onChange={(e) =>
							onChangeAmount(index, Number.parseFloat(e.target.value) || 0)
						}
						className='h-8 w-28 text-right'
					/>
					<Button
						type='button'
						variant='ghost'
						size='icon'
						className='size-8 shrink-0 text-muted-foreground hover:text-destructive'
						onClick={() => onRemove(index)}
					>
						<Trash2 className='size-3.5' />
					</Button>
				</div>
			))}
		</div>
	);
}

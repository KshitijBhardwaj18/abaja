'use client';

import { Input } from '@repo/ui/components/input';
import SearchableSelect from '@/components/general/SearchableSelect';

interface UomOption {
	label: string;
	value: string;
}

interface QuantityInputProps {
	value: number | string;
	onValueChange: (value: number) => void;
	uom: string;
	onUomChange: (value: string) => void;
	uomOptions: UomOption[];
	placeholder?: string;
	disabled?: boolean;
}

export function QuantityInput({
	value,
	onValueChange,
	uom,
	onUomChange,
	uomOptions,
	placeholder = '0',
	disabled,
}: QuantityInputProps) {
	return (
		<div className='flex'>
			<Input
				type='number'
				min={0}
				value={value}
				onChange={(e) => onValueChange(Number(e.target.value))}
				placeholder={placeholder}
				disabled={disabled}
				className='rounded-r-none border-r-0 text-right'
			/>
			<div className='w-28 shrink-0'>
				<SearchableSelect
					options={uomOptions}
					value={uom}
					onChange={onUomChange}
					placeholder='UoM'
					searchPlaceholder='Search UoM...'
					disabled={disabled}
					className='rounded-l-none h-9'
				/>
			</div>
		</div>
	);
}

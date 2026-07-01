'use client';
import type { AddressesFormValues } from '@repo/schemas';
import { Button } from '@repo/ui/components/button';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import { Star, Trash2 } from 'lucide-react';
import type { Control } from 'react-hook-form';

type AddressCardProps = {
	control: Control<AddressesFormValues>;
	index: number;
	isDefault: boolean;
	readOnly?: boolean;
	canRemove: boolean;
	onSetDefault: () => void;
	onRemove: () => void;
};

export default function AddressCard({
	control,
	index,
	isDefault,
	readOnly = false,
	canRemove,
	onSetDefault,
	onRemove,
}: AddressCardProps) {
	return (
		<div className='rounded-lg border p-4'>
			<div className='mb-4 flex items-center justify-between'>
				<span className='text-sm font-medium'>Address {index + 1}</span>
				<div className='flex items-center gap-2'>
					<Button
						type='button'
						variant={isDefault ? 'default' : 'outline'}
						size='sm'
						onClick={onSetDefault}
						disabled={readOnly}
					>
						<Star
							className={cn('mr-1 size-3.5', isDefault && 'fill-current')}
						/>
						{isDefault ? 'Default' : 'Set default'}
					</Button>
					{canRemove && !readOnly && (
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className='text-destructive hover:text-destructive'
							onClick={onRemove}
							aria-label='Remove address'
						>
							<Trash2 className='size-4' />
						</Button>
					)}
				</div>
			</div>

			<div className='grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2'>
				<FormField
					control={control}
					name={`addresses.${index}.addressLine1`}
					render={({ field: f }) => (
						<FormItem className='md:col-span-2'>
							<FormLabel>Address Line 1 *</FormLabel>
							<FormControl>
								<Input
									placeholder='Rusayl Industrial Estate'
									disabled={readOnly}
									{...f}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`addresses.${index}.addressLine2`}
					render={({ field: f }) => (
						<FormItem className='md:col-span-2'>
							<FormLabel>Address Line 2</FormLabel>
							<FormControl>
								<Input disabled={readOnly} {...f} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`addresses.${index}.city`}
					render={({ field: f }) => (
						<FormItem>
							<FormLabel>City *</FormLabel>
							<FormControl>
								<Input placeholder='Muscat' disabled={readOnly} {...f} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`addresses.${index}.state`}
					render={({ field: f }) => (
						<FormItem>
							<FormLabel>State *</FormLabel>
							<FormControl>
								<Input disabled={readOnly} {...f} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`addresses.${index}.postalCode`}
					render={({ field: f }) => (
						<FormItem>
							<FormLabel>Postal Code *</FormLabel>
							<FormControl>
								<Input disabled={readOnly} {...f} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`addresses.${index}.country`}
					render={({ field: f }) => (
						<FormItem>
							<FormLabel>Country *</FormLabel>
							<FormControl>
								<Input placeholder='Oman' disabled={readOnly} {...f} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
		</div>
	);
}

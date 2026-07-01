'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { AddressesFormSchema, type AddressesFormValues } from '@repo/schemas';
import type { AddressData, SaveAddressesPayload } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Form } from '@repo/ui/components/form';
import AddressCard from '@repo/ui/onboarding/addresses/AddressCard';
import {
	emptyAddress,
	toFormValues,
	toPayload,
} from '@repo/ui/onboarding/addresses/addresses.config';
import { Plus } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';

type Props = {
	data: AddressData[];
	defaultCountry: string;
	formId: string;
	onSave: (payload: SaveAddressesPayload) => Promise<void>;
	readOnly?: boolean;
};

export default function AddressesSection({
	data,
	defaultCountry,
	formId,
	onSave,
	readOnly = false,
}: Props) {
	const form = useForm<AddressesFormValues>({
		resolver: zodResolver(AddressesFormSchema),
		defaultValues: toFormValues(data, defaultCountry),
	});
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'addresses',
	});

	const addresses = form.watch('addresses');

	const setDefault = (index: number) => {
		fields.forEach((_, i) => {
			form.setValue(`addresses.${i}.isDefault`, i === index, {
				shouldDirty: true,
			});
		});
	};

	const onSubmit = (values: AddressesFormValues) => onSave(toPayload(values));

	return (
		<div>
			<div className='mb-6'>
				<h2 className='text-xl font-semibold'>Addresses</h2>
				<p className='text-muted-foreground text-sm'>Supplier locations.</p>
			</div>

			<Form {...form}>
				<form
					id={formId}
					onSubmit={form.handleSubmit(onSubmit)}
					className='space-y-5'
				>
					{fields.map((field, index) => (
						<AddressCard
							key={field.id}
							control={form.control}
							index={index}
							isDefault={addresses?.[index]?.isDefault ?? false}
							readOnly={readOnly}
							canRemove={fields.length > 1}
							onSetDefault={() => setDefault(index)}
							onRemove={() => remove(index)}
						/>
					))}

					{!readOnly && (
						<Button
							type='button'
							variant='outline'
							onClick={() => append(emptyAddress(false, defaultCountry))}
						>
							<Plus className='mr-1 size-4' />
							Add address
						</Button>
					)}
				</form>
			</Form>
		</div>
	);
}

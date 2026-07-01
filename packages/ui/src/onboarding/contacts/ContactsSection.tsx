'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { ContactsFormSchema, type ContactsFormValues } from '@repo/schemas';
import type { ContactData, SaveContactsPayload } from '@repo/types';
import { Form } from '@repo/ui/components/form';
import ContactBlock from '@repo/ui/onboarding/contacts/ContactBlock';
import {
	toFormValues,
	toPayload,
} from '@repo/ui/onboarding/contacts/contacts.config';
import { useForm } from 'react-hook-form';

type Props = {
	data: ContactData[];
	formId: string;
	onSave: (payload: SaveContactsPayload) => Promise<void>;
	readOnly?: boolean;
};

export default function ContactsSection({
	data,
	formId,
	onSave,
	readOnly = false,
}: Props) {
	const form = useForm<ContactsFormValues>({
		resolver: zodResolver(ContactsFormSchema),
		defaultValues: toFormValues(data),
	});

	const onSubmit = (values: ContactsFormValues) => onSave(toPayload(values));

	return (
		<div>
			<div className='mb-6'>
				<h2 className='text-xl font-semibold'>Contacts</h2>
				<p className='text-muted-foreground text-sm'>Key business contacts.</p>
			</div>

			<Form {...form}>
				<form
					id={formId}
					onSubmit={form.handleSubmit(onSubmit)}
					className='space-y-8'
				>
					<ContactBlock
						prefix='primary'
						title='Primary Contact'
						required
						withDesignation
						readOnly={readOnly}
					/>
					<ContactBlock
						prefix='sales'
						title='Sales Contact'
						readOnly={readOnly}
					/>
					<ContactBlock
						prefix='finance'
						title='Finance Contact'
						readOnly={readOnly}
					/>
					<ContactBlock
						prefix='compliance'
						title='Compliance Contact'
						readOnly={readOnly}
					/>
				</form>
			</Form>
		</div>
	);
}

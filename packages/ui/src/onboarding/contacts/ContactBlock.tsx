'use client';
import type { ContactsFormValues } from '@repo/schemas';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { PhoneInput } from '@repo/ui/components/phone-input';
import type { Prefix } from '@repo/ui/onboarding/contacts/contacts.config';
import { useFormContext } from 'react-hook-form';

type ContactBlockProps = {
	prefix: Prefix;
	title: string;
	required?: boolean;
	withDesignation?: boolean;
	readOnly?: boolean;
};

export default function ContactBlock({
	prefix,
	title,
	required,
	withDesignation,
	readOnly,
}: ContactBlockProps) {
	const form = useFormContext<ContactsFormValues>();
	const mark = required ? ' *' : '';
	return (
		<div className='space-y-4'>
			<p className='text-muted-foreground text-xs font-semibold uppercase tracking-wide'>
				{title}
			</p>
			<div className='grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2'>
				<FormField
					control={form.control}
					name={`${prefix}.name`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Name{mark}</FormLabel>
							<FormControl>
								<Input
									placeholder='Khalid Al Balushi'
									disabled={readOnly}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name={`${prefix}.email`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Email{mark}</FormLabel>
							<FormControl>
								<Input
									type='email'
									placeholder='sales@supplier.com'
									disabled={readOnly}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name={`${prefix}.phone`}
					render={({ field }) => (
						<FormItem>
							<FormLabel>Phone{mark}</FormLabel>
							<FormControl>
								<PhoneInput
									placeholder='+968 2644 0500'
									disabled={readOnly}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				{withDesignation && (
					<FormField
						control={form.control}
						name={`${prefix}.designation`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>Designation</FormLabel>
								<FormControl>
									<Input
										placeholder='Sales Manager'
										disabled={readOnly}
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				)}
			</div>
		</div>
	);
}

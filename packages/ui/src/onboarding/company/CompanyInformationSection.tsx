'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
	type CompanyInformationFormValues,
	CompanyInformationSchema,
} from '@repo/schemas';
import type { SaveCompanyPayload, SupplierProfileData } from '@repo/types';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';
import {
	toFormValues,
	toPayload,
} from '@repo/ui/onboarding/company/company.config';
import { useForm } from 'react-hook-form';

type Props = {
	data: SupplierProfileData;
	formId: string;
	onSave: (payload: SaveCompanyPayload) => Promise<void>;
	readOnly?: boolean;
};

export default function CompanyInformationSection({
	data,
	formId,
	onSave,
	readOnly = false,
}: Props) {
	const form = useForm<CompanyInformationFormValues>({
		resolver: zodResolver(CompanyInformationSchema),
		defaultValues: toFormValues(data),
	});

	const onSubmit = (values: CompanyInformationFormValues) =>
		onSave(toPayload(values));

	return (
		<div>
			<div className='mb-6'>
				<h2 className='text-xl font-semibold'>Company Information</h2>
				<p className='text-muted-foreground text-sm'>Legal company details.</p>
			</div>

			<Form {...form}>
				<form
					id={formId}
					onSubmit={form.handleSubmit(onSubmit)}
					className='space-y-6'
				>
					<div className='grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2'>
						<FormField
							control={form.control}
							name='legalEntityName'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Legal Entity Name *</FormLabel>
									<FormControl>
										<Input
											placeholder='Acme Industries SAOG'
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
							name='registrationNumber'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Registration Number *</FormLabel>
									<FormControl>
										<Input
											placeholder='OM-1037645'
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
							name='website'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Website</FormLabel>
									<FormControl>
										<Input
											placeholder='https://acme.com'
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
							name='yearEstablished'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Year Established</FormLabel>
									<FormControl>
										<Input
											type='number'
											placeholder='1998'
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
							name='employeeCount'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Number of Employees</FormLabel>
									<FormControl>
										<Input
											type='number'
											placeholder='450'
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
							name='annualRevenue'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Annual Revenue</FormLabel>
									<FormControl>
										<Input
											type='number'
											placeholder='5000000'
											disabled={readOnly}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={form.control}
						name='businessDescription'
						render={({ field }) => (
							<FormItem>
								<FormLabel>Business Description</FormLabel>
								<FormControl>
									<Textarea
										rows={3}
										placeholder='Manufacturer of glass containers and bottles…'
										disabled={readOnly}
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</form>
			</Form>
		</div>
	);
}

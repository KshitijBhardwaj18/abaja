'use client';
import type {
	AddressData,
	ContactData,
	SupplierProfileData,
} from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import {
	CONTACT_LABEL,
	formatAddress,
	show,
} from '@repo/ui/onboarding/review/review.config';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';

const Field = ({
	label,
	value,
	wide,
}: {
	label: string;
	value: string;
	wide?: boolean;
}) => (
	<div className={wide ? 'sm:col-span-2 lg:col-span-3' : undefined}>
		<p className='text-muted-foreground text-xs uppercase tracking-wide'>
			{label}
		</p>
		<p className='mt-0.5 text-sm font-medium wrap-break-word'>{value}</p>
	</div>
);

export const SummaryCard = ({
	title,
	complete,
	meta,
	children,
}: {
	title: string;
	complete: boolean;
	meta: string;
	children: ReactNode;
}) => (
	<div className='rounded-xl border'>
		<div className='flex items-center justify-between border-b px-4 py-3'>
			<span className='flex items-center gap-2 text-sm font-semibold'>
				{complete ? (
					<CheckCircle2 className='size-4 text-emerald-600' />
				) : (
					<XCircle className='text-muted-foreground size-4' />
				)}
				{title}
			</span>
			<span className='text-muted-foreground text-xs'>{meta}</span>
		</div>
		<div className='p-4'>{children}</div>
	</div>
);

export const CompanySummary = ({ data }: { data: SupplierProfileData }) => {
	if (!data) {
		return (
			<p className='text-muted-foreground text-sm'>Nothing entered yet.</p>
		);
	}
	return (
		<div className='grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3'>
			<Field label='Legal entity name' value={show(data.legalEntityName)} />
			<Field
				label='Registration number'
				value={show(data.registrationNumber)}
			/>
			<Field label='Website' value={show(data.website)} />
			<Field label='Year established' value={show(data.yearEstablished)} />
			<Field label='Employees' value={show(data.employeeCount)} />
			<Field label='Annual revenue' value={show(data.annualRevenue)} />
			<Field
				label='Business description'
				value={show(data.businessDescription)}
				wide
			/>
		</div>
	);
};

export const ContactsSummary = ({ data }: { data: ContactData[] }) => {
	if (!data.length) {
		return <p className='text-muted-foreground text-sm'>No contacts added.</p>;
	}
	return (
		<div className='space-y-4'>
			{data.map((contact, index) => (
				<div
					key={contact.id}
					className={index > 0 ? 'border-t pt-4' : undefined}
				>
					<p className='text-xs font-semibold'>
						{CONTACT_LABEL[contact.type] ?? contact.type}
					</p>
					<div className='mt-2 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4'>
						<Field label='Name' value={show(contact.name)} />
						<Field label='Designation' value={show(contact.designation)} />
						<Field label='Email' value={show(contact.email)} />
						<Field label='Phone' value={show(contact.phone)} />
					</div>
				</div>
			))}
		</div>
	);
};

export const AddressesSummary = ({ data }: { data: AddressData[] }) => {
	if (!data.length) {
		return <p className='text-muted-foreground text-sm'>No addresses added.</p>;
	}
	return (
		<div className='space-y-3'>
			{data.map((address, index) => (
				<div
					key={address.id}
					className='flex items-start justify-between gap-4 rounded-lg border px-4 py-3'
				>
					<div>
						<p className='text-xs font-semibold'>Address {index + 1}</p>
						<p className='mt-1 text-sm'>{show(formatAddress(address))}</p>
					</div>
					{address.isDefault && <Badge variant='secondary'>Default</Badge>}
				</div>
			))}
		</div>
	);
};

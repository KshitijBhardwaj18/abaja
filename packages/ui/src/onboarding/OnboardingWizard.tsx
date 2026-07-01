'use client';
import {
	SUPPLIER_ONBOARDING_STATUS_META,
	SUPPLIER_TYPE_OPTIONS,
} from '@repo/constants';
import type {
	OnboardingResponse,
	ReviewOnboardingPayload,
	SaveAddressesPayload,
	SaveCompanyPayload,
	SaveContactsPayload,
} from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Progress } from '@repo/ui/components/progress';
import { cn } from '@repo/ui/lib/utils';
import AddressesSection from '@repo/ui/onboarding/addresses/AddressesSection';
import CompanyInformationSection from '@repo/ui/onboarding/company/CompanyInformationSection';
import ContactsSection from '@repo/ui/onboarding/contacts/ContactsSection';
import ReviewSubmitSection from '@repo/ui/onboarding/review/ReviewSubmitSection';
import { formatDateTime } from '@repo/utils';
import { AlertCircle, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';

type SectionKey = 'company' | 'contacts' | 'addresses' | 'review';

const SECTION_FORM_ID = 'onboarding-section-form';

const TYPE_LABEL = new Map<string, string>(
	SUPPLIER_TYPE_OPTIONS.map((type) => [type.value, type.label])
);

const formatTypes = (types: string[]) =>
	types.map((type) => TYPE_LABEL.get(type) ?? type).join(', ') || '—';

const SECTIONS: { key: SectionKey; label: string }[] = [
	{ key: 'company', label: 'Company Information' },
	{ key: 'contacts', label: 'Contacts' },
	{ key: 'addresses', label: 'Addresses' },
	{ key: 'review', label: 'Review & Submit' },
];

const formatCreated = (iso: string) => formatDateTime(iso) ?? '—';

const sectionProgress = (data: OnboardingResponse, key: SectionKey) => {
	if (key === 'review') return null;
	const s = data.sections[key];
	return { filled: s.filled, required: s.required, complete: s.complete };
};

const ProgressIcon = ({
	state,
}: {
	state: { filled: number; required: number; complete: boolean } | null;
}) => {
	if (!state) return <Circle className='size-4 text-muted-foreground' />;
	if (state.complete) return <CheckCircle2 className='size-4 text-green-600' />;
	if (state.filled > 0)
		return <AlertCircle className='size-4 text-amber-500' />;
	return <Circle className='size-4 text-muted-foreground' />;
};

type SaveFn<P> = (payload: P) => Promise<unknown>;

type OnboardingWizardProps = {
	data: OnboardingResponse;
	onSaveCompany: SaveFn<SaveCompanyPayload>;
	onSaveContacts: SaveFn<SaveContactsPayload>;
	onSaveAddresses: SaveFn<SaveAddressesPayload>;
	onSubmitForReview?: () => Promise<unknown>;
	onReview?: (input: ReviewOnboardingPayload) => Promise<unknown>;
	isSaving: boolean;
	readOnly?: boolean;
	auditTrail?: ReactNode;
};

export function OnboardingWizard({
	data,
	onSaveCompany,
	onSaveContacts,
	onSaveAddresses,
	onSubmitForReview,
	onReview,
	isSaving,
	readOnly = false,
	auditTrail,
}: OnboardingWizardProps) {
	const [active, setActive] = useState<SectionKey>('company');

	const { supplier, completion } = data;
	const activeIndex = SECTIONS.findIndex((s) => s.key === active);
	const isFirst = activeIndex <= 0;
	const locked = readOnly || supplier.onboardingStatus === 'UNDER_REVIEW';

	const goNext = () => {
		const next = SECTIONS[activeIndex + 1];
		if (next) setActive(next.key);
	};
	const goBack = () => {
		const prev = SECTIONS[activeIndex - 1];
		if (prev) setActive(prev.key);
	};

	const save = async <P,>(fn: SaveFn<P>, payload: P) => {
		try {
			await fn(payload);
			goNext();
		} catch {
			// ignore
		}
	};

	return (
		<div className='space-y-6'>
			<div className='rounded-xl border p-5'>
				<div className='flex items-start justify-between gap-4'>
					<div>
						<div className='flex items-center gap-2.5'>
							<h1 className='text-xl font-semibold'>{supplier.name}</h1>
							<span className='flex items-center gap-1.5 text-sm font-medium'>
								<span
									className={cn(
										'size-2 rounded-full',
										SUPPLIER_ONBOARDING_STATUS_META[supplier.onboardingStatus]
											.dot
									)}
								/>
								{
									SUPPLIER_ONBOARDING_STATUS_META[supplier.onboardingStatus]
										.label
								}
							</span>
						</div>
						<div className='mt-1.5 flex items-center gap-2'>
							<span className='text-muted-foreground text-xs font-medium'>
								{supplier.code}
							</span>
							<Badge variant='secondary'>{completion.percent}% complete</Badge>
						</div>
						{supplier.lastEditedBy && supplier.lastEditedAt && (
							<p className='text-muted-foreground mt-1.5 text-xs'>
								Last edited by {supplier.lastEditedBy.name} ·{' '}
								{formatCreated(supplier.lastEditedAt)}
							</p>
						)}
					</div>
					{auditTrail}
				</div>
				<div className='mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 lg:grid-cols-5'>
					<Meta label='Email' value={supplier.email} />
					<Meta label='Country' value={supplier.country} />
					<Meta label='Type' value={formatTypes(supplier.types)} />
					<Meta
						label='Categories'
						value={supplier.categories.join(', ') || '—'}
					/>
					<Meta label='Created' value={formatCreated(supplier.createdAt)} />
				</div>
			</div>

			<div className='grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]'>
				<aside className='space-y-4'>
					<div className='rounded-xl border p-4'>
						<div className='flex items-center justify-between'>
							<span className='text-sm font-medium'>Completion</span>
							<span className='text-sm font-semibold'>
								{completion.percent}%
							</span>
						</div>
						<Progress value={completion.percent} className='mt-2' />
						<p className='text-muted-foreground mt-2 text-xs'>
							{completion.filled} of {completion.required} required items
						</p>
					</div>

					<nav className='rounded-xl border p-2'>
						{SECTIONS.map((section) => {
							const state = sectionProgress(data, section.key);
							return (
								<button
									key={section.key}
									type='button'
									onClick={() => setActive(section.key)}
									className={cn(
										'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm',
										active === section.key
											? 'bg-muted font-medium'
											: 'hover:bg-muted/60'
									)}
								>
									<span className='flex items-center gap-2'>
										<ProgressIcon state={state} />
										{section.label}
									</span>
									{state && (
										<span className='text-muted-foreground text-xs'>
											{state.filled}/{state.required}
										</span>
									)}
								</button>
							);
						})}
					</nav>
				</aside>

				<section className='rounded-xl border p-6'>
					{active === 'company' && (
						<CompanyInformationSection
							data={data.sections.company.data}
							formId={SECTION_FORM_ID}
							onSave={(payload) => save(onSaveCompany, payload)}
							readOnly={locked}
						/>
					)}
					{active === 'contacts' && (
						<ContactsSection
							data={data.sections.contacts.data}
							formId={SECTION_FORM_ID}
							onSave={(payload) => save(onSaveContacts, payload)}
							readOnly={locked}
						/>
					)}
					{active === 'addresses' && (
						<AddressesSection
							data={data.sections.addresses.data}
							defaultCountry={supplier.country}
							formId={SECTION_FORM_ID}
							onSave={(payload) => save(onSaveAddresses, payload)}
							readOnly={locked}
						/>
					)}
					{active === 'review' && (
						<ReviewSubmitSection
							data={data}
							onSubmitForReview={onSubmitForReview}
							onReview={onReview}
							isBusy={isSaving}
						/>
					)}

					{active !== 'review' && (
						<div className='mt-4 flex items-center justify-between'>
							{isFirst ? (
								<span />
							) : (
								<Button
									type='button'
									variant='ghost'
									onClick={goBack}
									disabled={isSaving}
								>
									Back
								</Button>
							)}
							{locked ? (
								<Button type='button' onClick={goNext}>
									Next
								</Button>
							) : (
								<Button
									type='submit'
									form={SECTION_FORM_ID}
									disabled={isSaving}
								>
									{isSaving && <Loader2 className='mr-2 size-4 animate-spin' />}
									Save &amp; Next
								</Button>
							)}
						</div>
					)}
				</section>
			</div>
		</div>
	);
}

const Meta = ({ label, value }: { label: string; value: string }) => (
	<div>
		<p className='text-muted-foreground text-xs uppercase tracking-wide'>
			{label}
		</p>
		<p className='font-medium'>{value}</p>
	</div>
);

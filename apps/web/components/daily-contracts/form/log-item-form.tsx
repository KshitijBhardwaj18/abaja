'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { LogDailyContractItemSchema } from '@repo/schemas';
import type { LogDailyContractItemInput } from '@repo/types';
import { Form } from '@repo/ui/components/form';
import { useEffect } from 'react';
import { type UseFormReturn, useForm } from 'react-hook-form';
import type { SearchableSelectOption } from '@/components/general/SearchableSelect';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { LogItemContractSection } from './LogItemContractSection';
import { LogItemDetailsSection } from './LogItemDetailsSection';
import { LogItemPricingSection } from './LogItemPricingSection';
import { LogItemVehiclesSection } from './LogItemVehiclesSection';

export type LogItemFormInstance = UseFormReturn<LogDailyContractItemInput>;

interface LogItemFormProps {
	formId: string;
	contractOptions: SearchableSelectOption[];
	dailyContractId: string;
	onContractChange: (value: string) => void;
	itemOptions: SearchableSelectOption[];
	allItems: Array<{
		id: string;
		code: string;
		name: string;
		hsCode?: string | null;
	}>;
	uomOptions: SearchableSelectOption[];
	onSubmit: (data: LogDailyContractItemInput) => void;
	onDirtyChange?: (isDirty: boolean) => void;
}

export function LogItemForm({
	formId,
	contractOptions,
	dailyContractId,
	onContractChange,
	itemOptions,
	allItems,
	uomOptions,
	onSubmit,
	onDirtyChange,
}: LogItemFormProps) {
	const form = useForm({
		resolver: zodResolver(LogDailyContractItemSchema),
		defaultValues: {
			itemId: '',
			purchaseType: '',
			quantity: 0,
			uom: '',
			unitPrice: 0,
			vat: 0,
			totalPrice: 0,
			currency: undefined as string | undefined,
			exchangeRate: undefined as number | undefined,
			vehicles: [] as Array<{
				vehicleType: string;
				vehicleNumber: string;
				tripNumber?: string;
				quantity: number;
				uom: string;
				rate: number;
				amount: number;
			}>,
		},
	});

	const typedForm = form as unknown as LogItemFormInstance;

	useEffect(() => {
		onDirtyChange?.(form.formState.isDirty);
	}, [form.formState.isDirty, onDirtyChange]);

	const handleSubmit = useSubmitWithErrorFocus(form, (data) =>
		onSubmit(data as LogDailyContractItemInput)
	);

	return (
		<Form {...form}>
			<UnsavedChangesGuard when={form.formState.isDirty} />
			<form id={formId} onSubmit={handleSubmit} className='space-y-6'>
				<LogItemContractSection
					contractOptions={contractOptions}
					dailyContractId={dailyContractId}
					onContractChange={onContractChange}
				/>
				<LogItemDetailsSection
					form={typedForm}
					itemOptions={itemOptions}
					allItems={allItems}
				/>
				<LogItemPricingSection form={typedForm} uomOptions={uomOptions} />
				<LogItemVehiclesSection form={typedForm} uomOptions={uomOptions} />
			</form>
		</Form>
	);
}

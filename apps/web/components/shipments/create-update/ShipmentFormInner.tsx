'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateFreightRequestSchema } from '@repo/schemas';
import type {
	CreateFreightRequestInput,
	FreightRequestType,
	ShipmentWithRelations,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Form } from '@repo/ui/components/form';
import { Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { FormPageHeader } from '@/components/shared/form-page-header';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useCreateShipmentMutation,
	useUpdateShipmentMutation,
} from '@/queries';
import { getShipmentFormDefaults } from '../shipment-form-defaults';
import { AddressesSection } from './sections/AddressesSection';
import { CargoSection } from './sections/CargoSection';
import { LinkPoSection } from './sections/LinkPoSection';
import { ModeCommoditySection } from './sections/ModeCommoditySection';
import { RouteScheduleSection } from './sections/RouteScheduleSection';
import { SpecialRequirementsSection } from './sections/SpecialRequirementsSection';

interface ShipmentFormInnerProps {
	mode: 'create' | 'edit';
	shipment?: FreightRequestType | null;
	onCancel: () => void;
}

export function ShipmentFormInner({
	mode,
	shipment,
	onCancel,
}: ShipmentFormInnerProps) {
	const router = useRouter();
	const isEditMode = mode === 'edit';
	const createMutation = useCreateShipmentMutation();
	const updateMutation = useUpdateShipmentMutation();

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const [isDirty, setIsDirty] = useState(false);

	const castShipment = shipment as ShipmentWithRelations | null | undefined;

	const form = useForm<CreateFreightRequestInput>({
		resolver: zodResolver(CreateFreightRequestSchema),
		defaultValues: getShipmentFormDefaults(castShipment),
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateFreightRequestInput) => {
		const redirect = () => {
			allowNextNavigation();
			router.push('/shipments');
		};

		if (isEditMode && shipment) {
			updateMutation.mutate({ id: shipment.id, data }, { onSuccess: redirect });
		} else {
			createMutation.mutate(data, { onSuccess: redirect });
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('shipment-form') as HTMLFormElement
		)?.requestSubmit();
	};

	return (
		<>
			<UnsavedChangesGuard when={isDirty} />
			<div className='sticky top-0 z-10 bg-background border-b border-border px-6 pt-4 pb-2'>
				<FormPageHeader
					title={mode === 'create' ? 'New shipment' : 'Edit shipment'}
					subtitle={
						mode === 'create'
							? 'Create a new freight request.'
							: 'Update freight request details.'
					}
					isDirty={isDirty}
					actions={
						<div className='flex items-center gap-2'>
							<Button variant='outline' onClick={onCancel}>
								Cancel
							</Button>
							<LoadingButton
								onClick={triggerSubmit}
								isLoading={isSaving}
								disabled={(isEditMode && !isDirty) || isSaving}
								className='text-white'
							>
								{!isSaving && <Check className='size-4 mr-1.5' />}
								{isEditMode ? 'Save changes' : 'Submit request'}
							</LoadingButton>
						</div>
					}
				/>
			</div>

			<div className='p-6 space-y-6'>
				<Form {...form}>
					<form
						id='shipment-form'
						onSubmit={handleSubmit}
						className='space-y-6'
					>
						<LinkPoSection
							form={form}
							isEditMode={isEditMode}
							poNumber={castShipment?.purchaseOrder?.poNumber}
						/>
						<ModeCommoditySection form={form} />
						<RouteScheduleSection form={form} />
						<AddressesSection form={form} />
						<CargoSection form={form} />
						<SpecialRequirementsSection form={form} />
					</form>
				</Form>
			</div>
		</>
	);
}

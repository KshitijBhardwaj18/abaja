'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CreateFreightRequestSchema } from '@repo/schemas';
import type {
	CreateFreightRequestInput,
	FreightRequestType,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Form } from '@repo/ui/components/form';
import { ClipboardList, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import LoadingButton from '@/components/general/LoadingButton';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { useUpdateShipmentMutation } from '@/queries';
import { AddressesSection } from '../../create-update/sections/AddressesSection';
import { CargoSection } from '../../create-update/sections/CargoSection';
import { ModeCommoditySection } from '../../create-update/sections/ModeCommoditySection';
import { RouteScheduleSection } from '../../create-update/sections/RouteScheduleSection';
import { SpecialRequirementsSection } from '../../create-update/sections/SpecialRequirementsSection';
import { getShipmentFormDefaults } from '../../shipment-form-defaults';

interface ShipmentRequestFormProps {
	shipment: FreightRequestType;
	onDone?: () => void;
}

export function ShipmentRequestForm({
	shipment,
	onDone,
}: ShipmentRequestFormProps) {
	const updateMutation = useUpdateShipmentMutation();
	const [isDirty, setIsDirty] = useState(false);

	const form = useForm<CreateFreightRequestInput>({
		resolver: zodResolver(CreateFreightRequestSchema),
		defaultValues: getShipmentFormDefaults(shipment),
	});

	useEffect(() => {
		setIsDirty(form.formState.isDirty);
	}, [form.formState.isDirty]);

	const onSubmit = (data: CreateFreightRequestInput) => {
		updateMutation.mutate(
			{ id: shipment.id, data },
			{
				onSuccess: () => {
					form.reset(data);
					onDone?.();
				},
			}
		);
	};

	const handleSubmit = useSubmitWithErrorFocus(form, onSubmit);

	const triggerSubmit = () => {
		(
			document.getElementById('shipment-request-form') as HTMLFormElement
		)?.requestSubmit();
	};

	return (
		<div className='space-y-4 pt-4'>
			<UnsavedChangesGuard when={isDirty} />
			<Card className='flex-row items-center justify-between shadow-none p-4'>
				<div className='flex items-center gap-2'>
					<ClipboardList className='size-5 text-muted-foreground' />
					<span className='text-sm font-semibold'>Edit request</span>
				</div>
				<div className='flex items-center gap-2'>
					{onDone && (
						<Button variant='ghost' size='sm' onClick={onDone}>
							<X className='size-4 mr-1.5' />
							Done
						</Button>
					)}
					<LoadingButton
						onClick={triggerSubmit}
						isLoading={updateMutation.isPending}
						disabled={!isDirty || updateMutation.isPending}
						className='text-white'
					>
						{!updateMutation.isPending && <Save className='size-4 mr-1' />}
						Save
					</LoadingButton>
				</div>
			</Card>

			<Form {...form}>
				<form
					id='shipment-request-form'
					onSubmit={handleSubmit}
					className='space-y-4'
				>
					<ModeCommoditySection form={form} />
					<RouteScheduleSection form={form} />
					<AddressesSection form={form} />
					<CargoSection form={form} />
					<SpecialRequirementsSection form={form} />
				</form>
			</Form>
		</div>
	);
}

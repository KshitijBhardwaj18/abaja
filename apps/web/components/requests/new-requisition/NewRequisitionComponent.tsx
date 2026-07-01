'use client';

import { PERMISSIONS } from '@repo/constants';
import { useRequisitionForm } from './hooks/useRequisitionForm';
import { RequisitionFormContent } from './RequisitionFormContent';

export function NewRequisitionComponent() {
	const formState = useRequisitionForm();

	return (
		<RequisitionFormContent
			{...formState}
			requiredPermission={PERMISSIONS.REQUESTS_CREATE.value}
		/>
	);
}

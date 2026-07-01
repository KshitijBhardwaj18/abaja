'use client';

import { PERMISSIONS } from '@repo/constants';
import { useParams } from 'next/navigation';
import GlobalLoading from '@/app/loading';
import NotFoundPage from '@/app/not-found';
import { useRequisitionByIdQuery } from '@/queries';
import { useRequisitionForm } from './hooks/useRequisitionForm';
import { RequisitionFormContent } from './RequisitionFormContent';

function EditRequestForm({
	requisition,
}: {
	requisition: NonNullable<ReturnType<typeof useRequisitionByIdQuery>['data']>;
}) {
	const formState = useRequisitionForm({ requisition });

	return (
		<RequisitionFormContent
			{...formState}
			isEditMode={true}
			requiredPermission={PERMISSIONS.REQUESTS_EDIT.value}
		/>
	);
}

export function EditRequestComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: requisition, isPending } = useRequisitionByIdQuery(id);

	if (isPending) {
		return <GlobalLoading />;
	}

	if (!requisition) {
		return <NotFoundPage />;
	}

	return <EditRequestForm requisition={requisition} />;
}

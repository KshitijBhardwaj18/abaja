'use client';

import type { DocumentTypeType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleDocumentTypeActiveMutation } from '@/queries';

export function DocumentTypeStatusCell({
	documentType,
}: {
	documentType: DocumentTypeType;
}) {
	const mutation = useToggleDocumentTypeActiveMutation();
	return (
		<StatusToggleCell
			id={documentType.id}
			isActive={documentType.isActive}
			mutation={mutation}
		/>
	);
}

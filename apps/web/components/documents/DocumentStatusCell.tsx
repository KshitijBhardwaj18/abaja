'use client';

import type { DocumentTypeType } from '@repo/types';
import { StatusToggleCell } from '@/components/shared/StatusToggleCell';
import { useToggleDocumentActiveMutation } from '@/queries';

export function DocumentStatusCell({
	document,
}: {
	document: DocumentTypeType;
}) {
	const mutation = useToggleDocumentActiveMutation();
	return (
		<StatusToggleCell
			id={document.id}
			isActive={document.isActive}
			mutation={mutation}
		/>
	);
}

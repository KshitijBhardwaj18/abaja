'use client';

import { useParams } from 'next/navigation';
import { useDocumentTypeQuery } from '@/queries';
import { DocumentTypeFormPage } from './form/DocumentTypeFormPage';

export function EditDocumentTypeComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: documentType, isLoading } = useDocumentTypeQuery(id);

	return (
		<DocumentTypeFormPage
			mode='edit'
			documentType={documentType}
			isLoading={isLoading}
		/>
	);
}

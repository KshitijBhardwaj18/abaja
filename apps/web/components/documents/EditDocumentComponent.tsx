'use client';

import { useParams } from 'next/navigation';
import { useDocumentQuery } from '@/queries';
import { DocumentFormPage } from './form/DocumentFormPage';

export function EditDocumentComponent() {
	const { id } = useParams<{ id: string }>();
	const { data: documentType, isLoading } = useDocumentQuery(id);

	return (
		<DocumentFormPage
			mode='edit'
			documentType={documentType}
			isLoading={isLoading}
		/>
	);
}

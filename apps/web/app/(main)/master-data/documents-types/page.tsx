import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { DocumentTypeComponent } from '@/components/documents-types';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Documents Types - Al Bahja',
	description: 'Documents Types - Al Bahja',
};

const DocumentsTypesPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DOCUMENT_TYPES_VIEW.value]}
			showUnauthorized
		>
			<DocumentTypeComponent />
		</RoleWrapper>
	);
};

export default DocumentsTypesPage;

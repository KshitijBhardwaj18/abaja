import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateDocumentTypeComponent } from '@/components/documents-types';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Create Documents Types - Al Bahja',
	description: 'Create Documents Types - Al Bahja',
};

const CreateDocumentsTypesPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DOCUMENT_TYPES_CREATE.value]}
			showUnauthorized
		>
			<CreateDocumentTypeComponent />
		</RoleWrapper>
	);
};

export default CreateDocumentsTypesPage;

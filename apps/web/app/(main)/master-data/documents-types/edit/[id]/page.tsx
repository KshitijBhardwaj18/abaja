import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditDocumentTypeComponent } from '@/components/documents-types';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Document - Al Bahja',
	description: 'Edit Document - Al Bahja',
};

const EditDocumentPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DOCUMENT_TYPES_UPDATE.value]}
			showUnauthorized
		>
			<EditDocumentTypeComponent />
		</RoleWrapper>
	);
};

export default EditDocumentPage;

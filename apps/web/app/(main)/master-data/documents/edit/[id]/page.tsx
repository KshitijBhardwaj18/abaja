import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditDocumentComponent } from '@/components/documents';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Document - Al Bahja',
	description: 'Edit Document - Al Bahja',
};

const EditDocumentPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.DOCUMENT_TYPES_UPDATE.value]}>
			<EditDocumentComponent />
		</RoleWrapper>
	);
};

export default EditDocumentPage;

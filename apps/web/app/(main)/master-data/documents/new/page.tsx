import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateDocumentComponent } from '@/components/documents';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Create Document - Al Bahja',
	description: 'Create Document - Al Bahja',
};

const CreateDocumentPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.DOCUMENT_TYPES_CREATE.value]}>
			<CreateDocumentComponent />
		</RoleWrapper>
	);
};

export default CreateDocumentPage;

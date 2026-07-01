import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { DocumentComponent } from '@/components/documents';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Documents - Al Bahja',
	description: 'Documents - Al Bahja',
};

const DocumentsPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.DOCUMENT_TYPES_VIEW.value]}>
			<DocumentComponent />
		</RoleWrapper>
	);
};

export default DocumentsPage;

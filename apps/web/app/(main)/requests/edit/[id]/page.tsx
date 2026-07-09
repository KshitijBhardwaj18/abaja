import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import RoleWrapper from '@/components/RoleWrapper';
import { EditRequestComponent } from '@/components/requests/new-requisition';

export const metadata: Metadata = {
	title: 'Edit Request - Al Bahja',
	description: 'Edit Request - Al Bahja',
};

const EditRequestPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.REQUESTS_EDIT.value]}
			showUnauthorized
		>
			<EditRequestComponent />
		</RoleWrapper>
	);
};

export default EditRequestPage;

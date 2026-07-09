import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditServiceComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Service - Al Bahja',
	description: 'Edit Service - Al Bahja',
};

const EditServicePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ITEMS_UPDATE.value]}
			showUnauthorized
		>
			<EditServiceComponent />
		</RoleWrapper>
	);
};

export default EditServicePage;

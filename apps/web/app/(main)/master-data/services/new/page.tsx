import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateServiceComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Service - Al Bahja',
	description: 'New Service - Al Bahja',
};

const NewServicePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ITEMS_CREATE.value]}
			showUnauthorized
		>
			<CreateServiceComponent />
		</RoleWrapper>
	);
};

export default NewServicePage;

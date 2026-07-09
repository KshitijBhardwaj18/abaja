import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ServicesComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Services - Al Bahja',
	description: 'Services - Al Bahja',
};

const ServicesPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.ITEMS_VIEW.value]} showUnauthorized>
			<ServicesComponent />
		</RoleWrapper>
	);
};

export default ServicesPage;

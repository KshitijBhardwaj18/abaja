import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ViewServiceComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'View Service - Al Bahja',
	description: 'View Service - Al Bahja',
};

const ViewServicePage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.ITEMS_VIEW.value]} showUnauthorized>
			<ViewServiceComponent />
		</RoleWrapper>
	);
};

export default ViewServicePage;

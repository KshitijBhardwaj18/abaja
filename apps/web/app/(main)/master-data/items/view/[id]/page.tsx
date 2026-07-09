import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ViewItemComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'View Item - Al Bahja',
	description: 'View Item - Al Bahja',
};

const ViewItemPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.ITEMS_VIEW.value]} showUnauthorized>
			<ViewItemComponent />
		</RoleWrapper>
	);
};

export default ViewItemPage;

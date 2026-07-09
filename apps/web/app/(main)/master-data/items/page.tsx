import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ItemsComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Items - Al Bahja',
	description: 'Items - Al Bahja',
};

const ItemsPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.ITEMS_VIEW.value]} showUnauthorized>
			<ItemsComponent />
		</RoleWrapper>
	);
};

export default ItemsPage;

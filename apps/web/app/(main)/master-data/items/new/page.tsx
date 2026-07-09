import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateItemComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Item - Al Bahja',
	description: 'New Item - Al Bahja',
};

const NewItemPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ITEMS_CREATE.value]}
			showUnauthorized
		>
			<CreateItemComponent />
		</RoleWrapper>
	);
};

export default NewItemPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditItemComponent } from '@/components/items-service';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Item - Al Bahja',
	description: 'Edit Item - Al Bahja',
};

const EditItemPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ITEMS_UPDATE.value]}
			showUnauthorized
		>
			<EditItemComponent />
		</RoleWrapper>
	);
};

export default EditItemPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditCategoryComponent } from '@/components/categories';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Category - Al Bahja',
	description: 'Edit Category - Al Bahja',
};

const EditCategoryPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CATEGORIES_UPDATE.value]}
			showUnauthorized
		>
			<EditCategoryComponent />
		</RoleWrapper>
	);
};

export default EditCategoryPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateCategoryComponent } from '@/components/categories';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Category - Al Bahja',
	description: 'New Category - Al Bahja',
};

const NewCategoryPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CATEGORIES_CREATE.value]}
			showUnauthorized
		>
			<CreateCategoryComponent />
		</RoleWrapper>
	);
};

export default NewCategoryPage;

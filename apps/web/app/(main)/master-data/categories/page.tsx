import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CategoriesComponent } from '@/components/categories';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Categories - Al Bahja',
	description: 'Categories - Al Bahja',
};

const CategoriesPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CATEGORIES_VIEW.value]}
			showUnauthorized
		>
			<CategoriesComponent />
		</RoleWrapper>
	);
};

export default CategoriesPage;

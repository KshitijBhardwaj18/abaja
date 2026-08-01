import { PERMISSIONS } from '@repo/constants';
import { CategoryViewPage } from '@/components/categories/CategoryViewPage';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata = {
	title: 'View Category - Al Bahja',
};

const ViewCategoryPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CATEGORIES_VIEW.value]}
			showUnauthorized
		>
			<CategoryViewPage />
		</RoleWrapper>
	);
};

export default ViewCategoryPage;

import { PERMISSIONS } from '@repo/constants';
import { SiteViewPage } from '@/components/organisations/site/SiteViewPage';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata = {
	title: 'View Site - Al Bahja',
};

const ViewSitePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ORGANISATIONS_VIEW.value]}
			showUnauthorized
		>
			<SiteViewPage />
		</RoleWrapper>
	);
};

export default ViewSitePage;

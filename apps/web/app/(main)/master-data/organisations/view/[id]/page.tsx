import { PERMISSIONS } from '@repo/constants';
import { OrganisationViewPage } from '@/components/organisations/OrganisationViewPage';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata = {
	title: 'View Organisation - Al Bahja',
};

const ViewOrganisationPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ORGANISATIONS_VIEW.value]}
			showUnauthorized
		>
			<OrganisationViewPage />
		</RoleWrapper>
	);
};

export default ViewOrganisationPage;

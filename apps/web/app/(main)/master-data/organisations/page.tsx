import { PERMISSIONS } from '@repo/constants';
import { OrganisationsAndSiteComponent } from '@/components/organisations';
import RoleWrapper from '@/components/RoleWrapper';

const OrganisationsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ORGANISATIONS_VIEW.value]}
			showUnauthorized
		>
			<OrganisationsAndSiteComponent />
		</RoleWrapper>
	);
};

export default OrganisationsPage;

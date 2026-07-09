import { PERMISSIONS } from '@repo/constants';
import { UpdateSiteComponent } from '@/components/organisations/site';
import RoleWrapper from '@/components/RoleWrapper';

const SitesEditPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ORGANISATIONS_UPDATE.value]}
			showUnauthorized
		>
			<UpdateSiteComponent />
		</RoleWrapper>
	);
};

export default SitesEditPage;

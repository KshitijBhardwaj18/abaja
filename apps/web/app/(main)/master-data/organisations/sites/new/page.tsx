import { PERMISSIONS } from '@repo/constants';
import { CreateSiteComponent } from '@/components/organisations/site';
import RoleWrapper from '@/components/RoleWrapper';

const SitesNewPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ORGANISATIONS_CREATE.value]}
			showUnauthorized
		>
			<CreateSiteComponent />
		</RoleWrapper>
	);
};

export default SitesNewPage;

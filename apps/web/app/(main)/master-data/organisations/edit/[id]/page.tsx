import { PERMISSIONS } from '@repo/constants';
import { UpdateOrganisationComponent } from '@/components/organisations';
import RoleWrapper from '@/components/RoleWrapper';

const OrganisationsEditPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.ORGANISATIONS_UPDATE.value]}
			showUnauthorized
		>
			<UpdateOrganisationComponent />
		</RoleWrapper>
	);
};

export default OrganisationsEditPage;

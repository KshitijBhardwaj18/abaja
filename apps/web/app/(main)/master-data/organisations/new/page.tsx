import { PERMISSIONS } from '@repo/constants';
import { CreateOrganisationComponent } from '@/components/organisations';
import RoleWrapper from '@/components/RoleWrapper';

const OrganisationsNewPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.ORGANISATIONS_CREATE.value]}>
			<CreateOrganisationComponent />
		</RoleWrapper>
	);
};

export default OrganisationsNewPage;

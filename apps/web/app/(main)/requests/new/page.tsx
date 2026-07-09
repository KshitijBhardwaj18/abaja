import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { NewRequisitionComponent } from '@/components/requests/new-requisition';

const NewRequestPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.REQUESTS_CREATE.value]}
			showUnauthorized
		>
			<NewRequisitionComponent />
		</RoleWrapper>
	);
};

export default NewRequestPage;

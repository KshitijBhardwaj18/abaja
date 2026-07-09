import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { RequestsComponent } from '@/components/requests';

const RequestsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.REQUESTS_VIEW.value]}
			showUnauthorized
		>
			<RequestsComponent />
		</RoleWrapper>
	);
};

export default RequestsPage;

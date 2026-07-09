import { PERMISSIONS } from '@repo/constants/dist';
import { Metadata } from 'next';
import RoleWrapper from '@/components/RoleWrapper';
import { ViewRequestComponent } from '@/components/requests/view-requisition';

export const metadata: Metadata = {
	title: 'View Request - Al Bahja',
	description: 'View Request - Al Bahja',
};

const ViewRequestPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.REQUESTS_VIEW.value]}
			showUnauthorized
		>
			<ViewRequestComponent />
		</RoleWrapper>
	);
};

export default ViewRequestPage;

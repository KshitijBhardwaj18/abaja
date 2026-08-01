import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { TrackingComponent } from '@/components/tracking';

const TrackingPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.TRACKING_VIEW.value]}
			showUnauthorized
		>
			<TrackingComponent />
		</RoleWrapper>
	);
};

export default TrackingPage;

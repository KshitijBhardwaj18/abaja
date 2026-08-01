import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { TrackingDetailsComponent } from '@/components/tracking';

const TrackingDetailPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.TRACKING_VIEW.value]}
			showUnauthorized
		>
			<TrackingDetailsComponent />
		</RoleWrapper>
	);
};

export default TrackingDetailPage;

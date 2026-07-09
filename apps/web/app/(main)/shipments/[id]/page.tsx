import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { ViewShipmentComponent } from '@/components/shipments';

const ViewShipmentPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SHIPMENTS_VIEW.value]}
			showUnauthorized
		>
			<ViewShipmentComponent />
		</RoleWrapper>
	);
};

export default ViewShipmentPage;

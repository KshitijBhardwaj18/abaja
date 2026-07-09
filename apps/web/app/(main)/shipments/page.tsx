import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { ShipmentComponent } from '@/components/shipments';

const ShipmentsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SHIPMENTS_VIEW.value]}
			showUnauthorized
		>
			<ShipmentComponent />
		</RoleWrapper>
	);
};

export default ShipmentsPage;

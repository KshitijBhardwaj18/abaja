import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { CreateShipmentComponent } from '@/components/shipments';

const NewShipmentPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SHIPMENTS_CREATE.value]}
			showUnauthorized
		>
			<CreateShipmentComponent />
		</RoleWrapper>
	);
};

export default NewShipmentPage;

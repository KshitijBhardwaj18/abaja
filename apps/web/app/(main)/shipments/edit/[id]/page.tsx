import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { UpdateShipmentComponent } from '@/components/shipments';

const EditShipmentPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SHIPMENTS_UPDATE.value]}
			showUnauthorized
		>
			<UpdateShipmentComponent />
		</RoleWrapper>
	);
};

export default EditShipmentPage;

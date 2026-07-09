import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import RoleWrapper from '@/components/RoleWrapper';
import { EditUomComponent } from '@/components/uom';

export const metadata: Metadata = {
	title: 'Edit UOM - Al Bahja',
	description: 'Edit UOM - Al Bahja',
};

const EditUomPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.UOM_UPDATE.value]} showUnauthorized>
			<EditUomComponent />
		</RoleWrapper>
	);
};

export default EditUomPage;

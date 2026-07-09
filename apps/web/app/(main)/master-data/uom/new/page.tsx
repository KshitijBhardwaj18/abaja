import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import RoleWrapper from '@/components/RoleWrapper';
import { CreateUomComponent } from '@/components/uom';

export const metadata: Metadata = {
	title: 'New UOM - Al Bahja',
	description: 'New UOM - Al Bahja',
};

const NewUomPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.UOM_CREATE.value]} showUnauthorized>
			<CreateUomComponent />
		</RoleWrapper>
	);
};

export default NewUomPage;

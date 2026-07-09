import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import RoleWrapper from '@/components/RoleWrapper';
import { UomComponent } from '@/components/uom';

export const metadata: Metadata = {
	title: 'UOM - Al Bahja',
	description: 'Unit of Measure - Al Bahja',
};

const UomPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.UOM_VIEW.value]} showUnauthorized>
			<UomComponent />
		</RoleWrapper>
	);
};

export default UomPage;

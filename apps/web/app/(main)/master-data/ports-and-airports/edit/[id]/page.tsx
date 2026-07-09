import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditPortsAndAirportsComponent } from '@/components/ports-and-airports';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Ports and Airports - Al Bahja',
	description: 'Edit Ports and Airports - Al Bahja',
};

const EditPortsAndAirportsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PORTS_AND_AIRPORTS_UPDATE.value]}
			showUnauthorized
		>
			<EditPortsAndAirportsComponent />
		</RoleWrapper>
	);
};

export default EditPortsAndAirportsPage;

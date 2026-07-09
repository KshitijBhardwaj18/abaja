import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreatePortsAndAirportsComponent } from '@/components/ports-and-airports';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Create Ports and Airports - Al Bahja',
	description: 'Create Ports and Airports - Al Bahja',
};

const CreatePortsAndAirportsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PORTS_AND_AIRPORTS_CREATE.value]}
			showUnauthorized
		>
			<CreatePortsAndAirportsComponent />
		</RoleWrapper>
	);
};

export default CreatePortsAndAirportsPage;

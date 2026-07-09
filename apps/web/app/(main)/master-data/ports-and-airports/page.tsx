import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { PortsAndAirportsComponent } from '@/components/ports-and-airports';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Ports and Airports - Al Bahja',
	description: 'Ports and Airports - Al Bahja',
};

const PortsAndAirportsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PORTS_AND_AIRPORTS_VIEW.value]}
			showUnauthorized
		>
			<PortsAndAirportsComponent />
		</RoleWrapper>
	);
};

export default PortsAndAirportsPage;

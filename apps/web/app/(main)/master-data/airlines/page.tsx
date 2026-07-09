import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { AirlineComponent } from '@/components/airlines';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Airline - Al Bahja',
	description: 'Airline - Al Bahja',
};

const AirlinePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.AIRLINES_VIEW.value]}
			showUnauthorized
		>
			<AirlineComponent />
		</RoleWrapper>
	);
};

export default AirlinePage;

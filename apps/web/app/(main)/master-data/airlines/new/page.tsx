import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateAirlineComponent } from '@/components/airlines';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Create Airline - Al Bahja',
	description: 'Create Airline - Al Bahja',
};

const CreateAirlinePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.AIRLINES_CREATE.value]}
			showUnauthorized
		>
			<CreateAirlineComponent />
		</RoleWrapper>
	);
};

export default CreateAirlinePage;

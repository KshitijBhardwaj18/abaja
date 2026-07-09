import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditAirlineComponent } from '@/components/airlines';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Airline - Al Bahja',
	description: 'Edit Airline - Al Bahja',
};

const EditAirlinePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.AIRLINES_UPDATE.value]}
			showUnauthorized
		>
			<EditAirlineComponent />
		</RoleWrapper>
	);
};

export default EditAirlinePage;

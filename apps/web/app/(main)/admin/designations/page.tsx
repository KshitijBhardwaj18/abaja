import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { DesignationsComponent } from '@/components/admin/designations';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Designations - Al Bahja',
	description: 'Designations - Al Bahja',
};

const DesignationsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DESIGNATIONS_VIEW.value]}
			showUnauthorized
		>
			<DesignationsComponent />
		</RoleWrapper>
	);
};

export default DesignationsPage;

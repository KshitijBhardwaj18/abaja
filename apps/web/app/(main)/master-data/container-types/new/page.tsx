import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateContainerTypeComponent } from '@/components/container-types';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Create Container Type - Al Bahja',
	description: 'Create Container Type - Al Bahja',
};

const CreateContainerTypePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CONTAINER_TYPES_CREATE.value]}
			showUnauthorized
		>
			<CreateContainerTypeComponent />
		</RoleWrapper>
	);
};

export default CreateContainerTypePage;

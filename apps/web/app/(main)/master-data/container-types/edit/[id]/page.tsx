import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditContainerTypeComponent } from '@/components/container-types';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Container Type - Al Bahja',
	description: 'Edit Container Type - Al Bahja',
};

const EditContainerTypePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CONTAINER_TYPES_UPDATE.value]}
			showUnauthorized
		>
			<EditContainerTypeComponent />
		</RoleWrapper>
	);
};

export default EditContainerTypePage;

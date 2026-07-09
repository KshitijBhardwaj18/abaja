import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ContainerTypeComponent } from '@/components/container-types';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Container Type - Al Bahja',
	description: 'Container Type - Al Bahja',
};

const ContainerTypePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CONTAINER_TYPES_VIEW.value]}
			showUnauthorized
		>
			<ContainerTypeComponent />
		</RoleWrapper>
	);
};

export default ContainerTypePage;

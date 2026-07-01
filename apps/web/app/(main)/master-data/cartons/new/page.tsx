import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { AddCartonComponent } from '@/components/cartons/AddCartonComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Add Carton - Al Bahja',
	description: 'Register a new carton specification',
};

export default function AddCartonPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CARTONS_CREATE.value]}
			showUnauthorized
		>
			<AddCartonComponent />
		</RoleWrapper>
	);
}

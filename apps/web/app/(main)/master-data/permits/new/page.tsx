import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { AddPermitComponent } from '@/components/permits/AddPermitComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Add Permit - Al Bahja',
	description: 'Register a new import permit or exemption',
};

export default function AddPermitPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PERMITS_CREATE.value]}
			showUnauthorized
		>
			<AddPermitComponent />
		</RoleWrapper>
	);
}

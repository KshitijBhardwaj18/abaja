import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { AddExemptionComponent } from '@/components/exemptions/AddExemptionComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Add Exemption - Al Bahja',
	description: 'Register a new customs duty exemption',
};

export default function AddExemptionPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.EXEMPTIONS_CREATE.value]}
			showUnauthorized
		>
			<AddExemptionComponent />
		</RoleWrapper>
	);
}

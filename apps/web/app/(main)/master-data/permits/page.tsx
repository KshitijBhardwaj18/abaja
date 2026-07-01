import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { PermitsComponent } from '@/components/permits';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Permits - Al Bahja',
	description: 'Import permits per importer and HS code',
};

export default function PermitsPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PERMITS_VIEW.value]}
			showUnauthorized
		>
			<PermitsComponent />
		</RoleWrapper>
	);
}

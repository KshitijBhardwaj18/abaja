import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { ExemptionsComponent } from '@/components/exemptions';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Exemptions - Al Bahja',
	description: 'Customs duty exemptions per trader and HS code',
};

export default function ExemptionsPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.EXEMPTIONS_VIEW.value]}
			showUnauthorized
		>
			<ExemptionsComponent />
		</RoleWrapper>
	);
}

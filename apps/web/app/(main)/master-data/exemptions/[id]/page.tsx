import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { EditExemptionComponent } from '@/components/exemptions/EditExemptionComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Exemption - Al Bahja',
};

export default async function EditExemptionPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.EXEMPTIONS_UPDATE.value]}
			showUnauthorized
		>
			<EditExemptionComponent id={id} />
		</RoleWrapper>
	);
}

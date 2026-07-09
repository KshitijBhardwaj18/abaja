import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { EditPermitComponent } from '@/components/permits/EditPermitComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Permit - Al Bahja',
};

export default async function EditPermitPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PERMITS_UPDATE.value]}
			showUnauthorized
		>
			<EditPermitComponent id={id} />
		</RoleWrapper>
	);
}

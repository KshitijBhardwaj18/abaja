import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { EditBoxLabelComponent } from '@/components/box-labels/EditBoxLabelComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Box/Label - Al Bahja',
};

export default async function EditBoxLabelPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BOX_LABELS_UPDATE.value]}
			showUnauthorized
		>
			<EditBoxLabelComponent id={id} />
		</RoleWrapper>
	);
}

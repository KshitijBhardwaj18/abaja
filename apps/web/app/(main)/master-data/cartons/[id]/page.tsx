import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { EditCartonComponent } from '@/components/cartons/EditCartonComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Carton - Al Bahja',
};

export default async function EditCartonPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CARTONS_UPDATE.value]}
			showUnauthorized
		>
			<EditCartonComponent id={id} />
		</RoleWrapper>
	);
}

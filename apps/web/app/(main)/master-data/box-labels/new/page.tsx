import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { AddBoxLabelComponent } from '@/components/box-labels/AddBoxLabelComponent';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Add Box/Label - Al Bahja',
	description: 'Register a new box/label specification',
};

export default function AddBoxLabelPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BOX_LABELS_CREATE.value]}
			showUnauthorized
		>
			<AddBoxLabelComponent />
		</RoleWrapper>
	);
}

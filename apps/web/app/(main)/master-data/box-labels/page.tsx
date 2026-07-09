import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { BoxLabelsComponent } from '@/components/box-labels';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Box / Labels - Al Bahja',
	description: 'Box and label specifications — dimensions, colour and board.',
};

export default function BoxLabelsPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BOX_LABELS_VIEW.value]}
			showUnauthorized
		>
			<BoxLabelsComponent />
		</RoleWrapper>
	);
}

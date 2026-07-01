import { PERMISSIONS } from '@repo/constants';
import type { Metadata } from 'next';
import { CartonsComponent } from '@/components/cartons';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Carton - Al Bahja',
	description:
		'Corrugated carton specifications — board, flute, print and dimensions.',
};

export default function CartonsPage() {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CARTONS_VIEW.value]}
			showUnauthorized
		>
			<CartonsComponent />
		</RoleWrapper>
	);
}

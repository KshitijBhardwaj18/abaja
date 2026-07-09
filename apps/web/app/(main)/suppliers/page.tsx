import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { SuppliersComponent } from '@/components/suppliers';

const SuppliersPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SUPPLIERS_VIEW.value]}
			showUnauthorized
		>
			<SuppliersComponent />
		</RoleWrapper>
	);
};

export default SuppliersPage;

import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { SupplierFormPage } from '@/components/suppliers';

const NewSupplierPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SUPPLIERS_CREATE.value]}
			showUnauthorized
		>
			<SupplierFormPage />
		</RoleWrapper>
	);
};

export default NewSupplierPage;

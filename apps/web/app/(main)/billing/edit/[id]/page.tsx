import { PERMISSIONS } from '@repo/constants';
import { UpdateInvoiceComponent } from '@/components/billing';
import RoleWrapper from '@/components/RoleWrapper';

const EditInvoicePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BILLING_UPDATE.value]}
			showUnauthorized
		>
			<UpdateInvoiceComponent />
		</RoleWrapper>
	);
};

export default EditInvoicePage;

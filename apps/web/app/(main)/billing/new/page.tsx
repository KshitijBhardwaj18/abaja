import { PERMISSIONS } from '@repo/constants';
import { CreateInvoiceComponent } from '@/components/billing';
import RoleWrapper from '@/components/RoleWrapper';

const NewInvoicePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BILLING_CREATE.value]}
			showUnauthorized
		>
			<CreateInvoiceComponent />
		</RoleWrapper>
	);
};

export default NewInvoicePage;

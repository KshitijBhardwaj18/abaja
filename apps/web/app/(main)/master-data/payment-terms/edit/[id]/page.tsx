import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditPaymentTermsComponent } from '@/components/payment-terms';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Payment Terms - Al Bahja',
	description: 'Edit Payment Terms - Al Bahja',
};

const EditPaymentTermsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PAY_TERMS_UPDATE.value]}
			showUnauthorized
		>
			<EditPaymentTermsComponent />
		</RoleWrapper>
	);
};

export default EditPaymentTermsPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreatePaymentTermsComponent } from '@/components/payment-terms';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Payment Terms - Al Bahja',
	description: 'New Payment Terms - Al Bahja',
};

const NewPaymentTermsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PAY_TERMS_CREATE.value]}
			showUnauthorized
		>
			<CreatePaymentTermsComponent />
		</RoleWrapper>
	);
};

export default NewPaymentTermsPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { PaymentTermsComponent } from '@/components/payment-terms';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Payment Terms - Al Bahja',
	description: 'Payment Terms - Al Bahja',
};

const PaymentTermsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.PAY_TERMS_VIEW.value]}
			showUnauthorized
		>
			<PaymentTermsComponent />
		</RoleWrapper>
	);
};

export default PaymentTermsPage;

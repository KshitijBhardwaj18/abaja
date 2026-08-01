import { PERMISSIONS } from '@repo/constants';
import { BillingComponent } from '@/components/billing';
import RoleWrapper from '@/components/RoleWrapper';

const BillingPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BILLING_VIEW.value]}
			showUnauthorized
		>
			<BillingComponent />
		</RoleWrapper>
	);
};

export default BillingPage;

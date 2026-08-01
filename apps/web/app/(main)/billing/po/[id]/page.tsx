import { PERMISSIONS } from '@repo/constants';
import { PoBillingDetailComponent } from '@/components/billing';
import RoleWrapper from '@/components/RoleWrapper';

const PoBillingDetailPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.BILLING_VIEW.value]}
			showUnauthorized
		>
			<PoBillingDetailComponent />
		</RoleWrapper>
	);
};

export default PoBillingDetailPage;

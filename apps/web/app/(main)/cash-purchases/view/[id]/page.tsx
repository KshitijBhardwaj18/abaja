import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ViewCashPurchaseComponent } from '@/components/cash-purchases';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'View Cash Purchase - Al Bahja',
	description: 'View Cash Purchase - Al Bahja',
};

const ViewCashPurchasePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CASH_PURCHASES_VIEW.value]}
			showUnauthorized
		>
			<ViewCashPurchaseComponent />
		</RoleWrapper>
	);
};

export default ViewCashPurchasePage;

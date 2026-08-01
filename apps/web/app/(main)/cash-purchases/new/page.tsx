import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateCashPurchaseComponent } from '@/components/cash-purchases';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Cash Purchase - Al Bahja',
	description: 'New Cash Purchase - Al Bahja',
};

const NewCashPurchasePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CASH_PURCHASES_CREATE.value]}
			showUnauthorized
		>
			<CreateCashPurchaseComponent />
		</RoleWrapper>
	);
};

export default NewCashPurchasePage;

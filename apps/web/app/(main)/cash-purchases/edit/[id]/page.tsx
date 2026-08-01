import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditCashPurchaseComponent } from '@/components/cash-purchases';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Cash Purchase - Al Bahja',
	description: 'Edit Cash Purchase - Al Bahja',
};

const EditCashPurchasePage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CASH_PURCHASES_UPDATE.value]}
			showUnauthorized
		>
			<EditCashPurchaseComponent />
		</RoleWrapper>
	);
};

export default EditCashPurchasePage;

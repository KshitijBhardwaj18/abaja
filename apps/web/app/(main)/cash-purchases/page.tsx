import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CashPurchasesComponent } from '@/components/cash-purchases';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Cash Purchases - Al Bahja',
	description: 'Cash Purchases - Al Bahja',
};

const CashPurchasesPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CASH_PURCHASES_VIEW.value]}
			showUnauthorized
		>
			<CashPurchasesComponent />
		</RoleWrapper>
	);
};

export default CashPurchasesPage;

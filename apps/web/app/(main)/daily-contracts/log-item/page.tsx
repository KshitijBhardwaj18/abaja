import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { LogDailyContractItemComponent } from '@/components/daily-contracts';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Log Order Item - Al Bahja',
	description: 'Log Order Item - Al Bahja',
};

const LogDailyContractItemPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DAILY_CONTRACTS_CREATE.value]}
			showUnauthorized
		>
			<LogDailyContractItemComponent />
		</RoleWrapper>
	);
};

export default LogDailyContractItemPage;

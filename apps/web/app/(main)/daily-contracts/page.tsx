import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { DailyContractsComponent } from '@/components/daily-contracts';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Daily Contracts - Al Bahja',
	description: 'Daily Contracts - Al Bahja',
};

const DailyContractsPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DAILY_CONTRACTS_VIEW.value]}
			showUnauthorized
		>
			<DailyContractsComponent />
		</RoleWrapper>
	);
};

export default DailyContractsPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { ViewDailyContractComponent } from '@/components/daily-contracts';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'View Daily Contract - Al Bahja',
	description: 'View Daily Contract - Al Bahja',
};

const ViewDailyContractPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DAILY_CONTRACTS_VIEW.value]}
			showUnauthorized
		>
			<ViewDailyContractComponent />
		</RoleWrapper>
	);
};

export default ViewDailyContractPage;

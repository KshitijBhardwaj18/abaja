import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateDailyContractComponent } from '@/components/daily-contracts';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Daily Contract - Al Bahja',
	description: 'New Daily Contract - Al Bahja',
};

const NewDailyContractPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DAILY_CONTRACTS_CREATE.value]}
			showUnauthorized
		>
			<CreateDailyContractComponent />
		</RoleWrapper>
	);
};

export default NewDailyContractPage;

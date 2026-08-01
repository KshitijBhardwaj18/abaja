import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditDailyContractComponent } from '@/components/daily-contracts';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Daily Contract - Al Bahja',
	description: 'Edit Daily Contract - Al Bahja',
};

const EditDailyContractPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.DAILY_CONTRACTS_UPDATE.value]}
			showUnauthorized
		>
			<EditDailyContractComponent />
		</RoleWrapper>
	);
};

export default EditDailyContractPage;

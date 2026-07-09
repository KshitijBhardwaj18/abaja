import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CreateCurrencyComponent } from '@/components/currency';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'New Currency - Al Bahja',
	description: 'New Currency - Al Bahja',
};

const NewCurrencyPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CURRENCY_CREATE.value]}
			showUnauthorized
		>
			<CreateCurrencyComponent />
		</RoleWrapper>
	);
};

export default NewCurrencyPage;

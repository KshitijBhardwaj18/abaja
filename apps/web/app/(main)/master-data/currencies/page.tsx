import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { CurrencyComponent } from '@/components/currency';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Currencies - Al Bahja',
	description: 'Currencies - Al Bahja',
};

const CurrenciesPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CURRENCY_VIEW.value]}
			showUnauthorized
		>
			<CurrencyComponent />
		</RoleWrapper>
	);
};

export default CurrenciesPage;

import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { EditCurrencyComponent } from '@/components/currency';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Edit Currency - Al Bahja',
	description: 'Edit Currency - Al Bahja',
};

const EditCurrencyPage = () => {
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.CURRENCY_UPDATE.value]}
			showUnauthorized
		>
			<EditCurrencyComponent />
		</RoleWrapper>
	);
};

export default EditCurrencyPage;

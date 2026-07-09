import { PERMISSIONS } from '@repo/constants';
import RoleWrapper from '@/components/RoleWrapper';
import { SupplierOnboardingDetail } from '@/components/suppliers';

const SupplierOnboardingPage = async ({
	params,
}: {
	params: Promise<{ id: string }>;
}) => {
	const { id } = await params;
	return (
		<RoleWrapper
			permissions={[PERMISSIONS.SUPPLIERS_VIEW.value]}
			showUnauthorized
		>
			<SupplierOnboardingDetail supplierId={id} />
		</RoleWrapper>
	);
};

export default SupplierOnboardingPage;

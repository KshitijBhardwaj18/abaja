import { PERMISSIONS } from '@repo/constants';
import { Metadata } from 'next';
import { UserComponent } from '@/components/admin/users';
import RoleWrapper from '@/components/RoleWrapper';

export const metadata: Metadata = {
	title: 'Users - Al Bahja',
	description: 'Users - Al Bahja',
};

const UsersPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.USERS_VIEW.value]} showUnauthorized>
			<UserComponent />
		</RoleWrapper>
	);
};

export default UsersPage;

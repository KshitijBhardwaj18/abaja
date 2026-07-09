import { PERMISSIONS } from '@repo/constants';
import { InboxComponent } from '@/components/inbox';
import RoleWrapper from '@/components/RoleWrapper';

const InboxPage = () => {
	return (
		<RoleWrapper permissions={[PERMISSIONS.INBOX_VIEW.value]}>
			<InboxComponent />
		</RoleWrapper>
	);
};

export default InboxPage;

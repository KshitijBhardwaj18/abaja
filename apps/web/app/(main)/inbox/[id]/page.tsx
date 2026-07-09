import { PERMISSIONS } from '@repo/constants';
import { EmailDetail, SentDetail } from '@/components/inbox';
import RoleWrapper from '@/components/RoleWrapper';

const InboxDetailPage = async ({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ box?: string }>;
}) => {
	const { id } = await params;
	const { box } = await searchParams;

	return (
		<RoleWrapper permissions={[PERMISSIONS.INBOX_VIEW.value]}>
			{box === 'sent' ? <SentDetail id={id} /> : <EmailDetail id={id} />}
		</RoleWrapper>
	);
};

export default InboxDetailPage;

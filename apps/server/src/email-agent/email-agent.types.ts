import type { InboundEmail } from '@repo/db';

export type InboundQueueMessage = {
	inboundEmailId: InboundEmail['id'];
};

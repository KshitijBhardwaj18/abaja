import type { RfqSupplierStatus } from '@repo/types';

interface StatusConfig {
	label: string;
	color: string;
}

export const RFQ_STATUS_CONFIG = {
	DRAFT: { label: 'Draft', color: 'bg-muted-foreground/40' },
	SENT: { label: 'Sent to suppliers', color: 'bg-blue-500' },
} as const;

export const RFQ_SUPPLIER_STATUS_CONFIG: Record<
	RfqSupplierStatus,
	StatusConfig
> = {
	DRAFT: { label: 'Draft', color: 'bg-muted-foreground/20' },
	INVITED: { label: 'Invited', color: 'bg-muted-foreground/40' },
	QUOTE_DRAFTED: { label: 'Quote drafted', color: 'bg-purple-500' },
	RESPONDED: { label: 'Quote in', color: 'bg-green-500' },
	DECLINED: { label: 'Declined', color: 'bg-red-500' },
	LOCKED: { label: 'Locked', color: 'bg-amber-500' },
};

import type { AuditLogCategory, UserType } from '@repo/db';

export type { AuditLogCategory } from '@repo/db';

export type AuditValue =
	| string
	| number
	| boolean
	| null
	| AuditValue[]
	| { [key: string]: AuditValue };

export type AuditFieldChange = {
	field: string;
	from: AuditValue;
	to: AuditValue;
};

export type AuditLogEvent = {
	activity: string;
	entity: AuditLogCategory;
	requestId?: string;
	supplierId?: string;
	freightRequestId?: string;
	cashPurchaseId?: string;
	dailyContractId?: string;
	billingInvoiceId?: string;
	performedByUserId: string;
	description?: string | null;
	meta?: AuditFieldChange[] | Record<string, unknown>;
};

export type AuditActor = {
	id: string;
	name: string;
	userType: UserType;
};

export type AuditLogEntry = {
	id: string;
	activity: string;
	description: string | null;
	metadata: AuditFieldChange[] | null;
	createdAt: string;
	user: AuditActor | null;
};

export type AuditLogPage = {
	items: AuditLogEntry[];
	nextCursor: string | null;
};

export type AuditLogQueryResult = {
	entries: AuditLogEntry[];
	isLoading: boolean;
	hasMore: boolean;
	isFetchingMore: boolean;
	loadMore: () => void;
};

export type UseAuditLog = (
	category: AuditLogCategory,
	id: string,
	enabled: boolean
) => AuditLogQueryResult;

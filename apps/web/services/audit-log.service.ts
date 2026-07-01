import type { AuditLogCategory, AuditLogPage } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

const auditLogEndpoint = (category: AuditLogCategory, id: string) => {
	switch (category) {
		case 'SUPPLIER':
			return `/api/suppliers/${id}/onboarding/audit-log`;
		case 'REQUEST':
			return `/api/requisitions/${id}/audit-log`;
		default:
			throw new Error(`Audit log is not supported for category ${category}`);
	}
};

export class AuditLogService {
	static getAuditLog(
		category: AuditLogCategory,
		id: string,
		params?: { cursor?: string; limit?: number }
	) {
		return ApiClient.get<AuditLogPage>(auditLogEndpoint(category, id), params);
	}
}

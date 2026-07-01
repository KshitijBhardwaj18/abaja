import type { AuditLogCategory, AuditLogPage } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

const auditLogEndpoint = (category: AuditLogCategory) => {
	switch (category) {
		case 'SUPPLIER':
			return '/api/supplier-portal/onboarding/audit-log';
		default:
			throw new Error(`Audit log is not supported for category ${category}`);
	}
};

export class AuditLogService {
	static getAuditLog(
		category: AuditLogCategory,
		_id: string,
		params?: { cursor?: string; limit?: number }
	) {
		return ApiClient.get<AuditLogPage>(auditLogEndpoint(category), params);
	}
}

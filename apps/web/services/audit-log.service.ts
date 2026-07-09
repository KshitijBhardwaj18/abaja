import type { AuditLogCategory, AuditLogPage } from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class AuditLogService {
	static getAuditLog(
		category: AuditLogCategory,
		id: string,
		params?: { cursor?: string; limit?: number }
	) {
		return ApiClient.get<AuditLogPage>(
			`/api/audit-logs/${category}/${id}`,
			params
		);
	}
}

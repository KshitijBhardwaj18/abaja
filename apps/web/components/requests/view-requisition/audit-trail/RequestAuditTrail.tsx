'use client';
import { AuditTrail } from '@repo/ui/audit/AuditTrail';
import { requestAuditConfig } from '@repo/ui/audit/configs/request.audit.config';
import { useAuditLog } from '@/queries/audit-log.query';

type RequestAuditTrailProps = {
	id: string;
	code: string;
};

export function RequestAuditTrail({ id, code }: RequestAuditTrailProps) {
	return (
		<AuditTrail
			category='REQUEST'
			id={id}
			code={code}
			config={requestAuditConfig}
			useAuditLog={useAuditLog}
		/>
	);
}

export default RequestAuditTrail;

'use client';

import { AuditTrail } from '@repo/ui/audit/AuditTrail';
import { dailyContractAuditConfig } from '@repo/ui/audit/configs/daily-contract.audit.config';
import { useAuditLog } from '@/queries/audit-log.query';

interface DailyContractAuditTrailProps {
	id: string;
	dcNumber: string;
}

export function DailyContractAuditTrail({
	id,
	dcNumber,
}: DailyContractAuditTrailProps) {
	return (
		<AuditTrail
			category='DAILY_CONTRACT'
			id={id}
			code={dcNumber}
			config={dailyContractAuditConfig}
			useAuditLog={useAuditLog}
		/>
	);
}

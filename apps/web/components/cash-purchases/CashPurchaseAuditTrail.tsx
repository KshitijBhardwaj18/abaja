'use client';

import { AuditTrail } from '@repo/ui/audit/AuditTrail';
import { cashPurchaseAuditConfig } from '@repo/ui/audit/configs/cash-purchase.audit.config';
import { useAuditLog } from '@/queries/audit-log.query';

interface CashPurchaseAuditTrailProps {
	id: string;
	cpNumber: string;
}

export function CashPurchaseAuditTrail({
	id,
	cpNumber,
}: CashPurchaseAuditTrailProps) {
	return (
		<AuditTrail
			category='CASH_PURCHASE'
			id={id}
			code={cpNumber}
			config={cashPurchaseAuditConfig}
			useAuditLog={useAuditLog}
		/>
	);
}

'use client';

import { AuditTrail } from '@repo/ui/audit/AuditTrail';
import { billingAuditConfig } from '@repo/ui/audit/configs/billing.audit.config';
import { useAuditLog } from '@/queries/audit-log.query';

interface BillingAuditTrailProps {
	id: string;
	invoiceNumber: string;
}

export function BillingAuditTrail({
	id,
	invoiceNumber,
}: BillingAuditTrailProps) {
	return (
		<AuditTrail
			category='BILLING'
			id={id}
			code={invoiceNumber}
			config={billingAuditConfig}
			useAuditLog={useAuditLog}
		/>
	);
}

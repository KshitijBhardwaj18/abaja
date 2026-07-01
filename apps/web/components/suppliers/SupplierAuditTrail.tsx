'use client';
import { AuditTrail } from '@repo/ui/audit/AuditTrail';
import { supplierAuditConfig } from '@repo/ui/audit/configs/supplier.audit.config';
import { useAuditLog } from '@/queries/audit-log.query';

type SupplierAuditTrailProps = {
	id: string;
	code: string;
};

export function SupplierAuditTrail({ id, code }: SupplierAuditTrailProps) {
	return (
		<AuditTrail
			category='SUPPLIER'
			id={id}
			code={code}
			config={supplierAuditConfig}
			useAuditLog={useAuditLog}
		/>
	);
}

export default SupplierAuditTrail;

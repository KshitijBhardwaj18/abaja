'use client';
import { AuditTrail } from '@repo/ui/audit/AuditTrail';
import { shipmentAuditConfig } from '@repo/ui/audit/configs/shipment.audit.config';
import { useAuditLog } from '@/queries/audit-log.query';

type ShipmentAuditTrailProps = {
	id: string;
	code: string;
};

export function ShipmentAuditTrail({ id, code }: ShipmentAuditTrailProps) {
	return (
		<AuditTrail
			category='FREIGHT_REQUEST'
			id={id}
			code={code}
			config={shipmentAuditConfig}
			useAuditLog={useAuditLog}
		/>
	);
}

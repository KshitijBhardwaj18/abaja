import type { FreightRequestStatusEnum } from '@repo/enums';
import { Badge } from '@repo/ui/components/badge';
import { SHIPMENT_STATUS_CONFIG } from './listing/shipment-status-config';

interface ShipmentStatusChipProps {
	status: FreightRequestStatusEnum | string;
}

export function ShipmentStatusChip({ status }: ShipmentStatusChipProps) {
	const cfg =
		SHIPMENT_STATUS_CONFIG[status as FreightRequestStatusEnum] ?? null;
	if (!cfg) return null;

	return (
		<Badge
			variant='outline'
			className={`gap-1.5 rounded-full px-3 text-[13px] font-medium ${cfg.bg} ${cfg.border}`}
		>
			<span className={`inline-block size-2 rounded-full ${cfg.dot}`} />
			{cfg.label}
		</Badge>
	);
}

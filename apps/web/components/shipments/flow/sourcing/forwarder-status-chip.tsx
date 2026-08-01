import { FREIGHT_SUPPLIER_STATUS_CONFIG } from '@repo/constants';
import { Badge } from '@repo/ui/components/badge';

interface ForwarderStatusChipProps {
	status: string;
	isAwarded?: boolean;
}

export function ForwarderStatusChip({
	status,
	isAwarded,
}: ForwarderStatusChipProps) {
	const key = isAwarded ? 'AWARDED' : status;
	const cfg = FREIGHT_SUPPLIER_STATUS_CONFIG[key] ??
		FREIGHT_SUPPLIER_STATUS_CONFIG.DRAFT ?? {
			label: 'Unknown',
			dot: 'bg-gray-400',
			bg: 'bg-gray-100 dark:bg-gray-800',
			border: 'border-gray-300 dark:border-gray-600',
		};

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

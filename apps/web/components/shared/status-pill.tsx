import { Badge } from '@repo/ui/components/badge';

interface StatusPillProps {
	label: string;
	dot: string;
	bg: string;
	border: string;
	className?: string;
}

// Mirrors the shipments ShipmentStatusChip look - a filled, bordered pill
// with a status dot - so every status indicator in the app reads the same.
export function StatusPill({
	label,
	dot,
	bg,
	border,
	className,
}: StatusPillProps) {
	return (
		<Badge
			variant='outline'
			className={`gap-1.5 rounded-full px-3 text-[13px] font-medium ${bg} ${border} ${className ?? ''}`}
		>
			<span className={`inline-block size-2 rounded-full ${dot}`} />
			{label}
		</Badge>
	);
}

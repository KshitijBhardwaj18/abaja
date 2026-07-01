import type { AuditFieldChange, AuditLogEntry } from '@repo/types';
import type { AuditConfig } from '@repo/ui/audit/audit.config';
import { displayValue } from '@repo/ui/audit/audit.utils';

type AuditChangeLinesProps = {
	entry: AuditLogEntry;
	config: AuditConfig;
};

export function AuditChangeLines({ entry, config }: AuditChangeLinesProps) {
	if (!entry.metadata || entry.metadata.length === 0) return null;
	return (
		<div className='mt-0.5 space-y-0.5'>
			{entry.metadata.map((change: AuditFieldChange, index: number) => {
				const from = displayValue(change.from);
				const to = displayValue(change.to);
				const isFirstEntry = from === '—';
				return (
					<p
						key={`${change.field}-${index}`}
						className='text-muted-foreground text-xs'
					>
						<span className='font-medium'>
							{config.prettyField(entry.activity, change.field)}:
						</span>{' '}
						{isFirstEntry ? to : `${from} → ${to}`}
					</p>
				);
			})}
		</div>
	);
}

export default AuditChangeLines;

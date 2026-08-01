import type { AuditLogEntry } from '@repo/types';
import { AuditChangeLines } from '@repo/ui/audit/AuditChangeLines';
import {
	type AuditConfig,
	FALLBACK_ACTIVITY_META,
} from '@repo/ui/audit/audit.config';
import { Badge } from '@repo/ui/components/badge';
import { cn } from '@repo/ui/lib/utils';
import { formatDateTime } from '@repo/utils';

type AuditEntryProps = {
	entry: AuditLogEntry;
	config: AuditConfig;
};

export function AuditEntry({ entry, config }: AuditEntryProps) {
	const meta = config.activityMeta[entry.activity] ?? {
		...FALLBACK_ACTIVITY_META,
		title: entry.activity,
	};
	return (
		<li className='flex gap-3'>
			<span className={cn('mt-1.5 size-2 shrink-0 rounded-full', meta.dot)} />
			<div className='min-w-0 flex-1'>
				<div className='flex items-center gap-2'>
					<span className='text-sm font-semibold'>{meta.title}</span>
					<Badge variant='secondary' className='text-[10px]'>
						{meta.tag}
					</Badge>
				</div>
				{entry.description && (
					<p className='text-muted-foreground mt-0.5 text-xs'>
						{entry.description}
					</p>
				)}
				<AuditChangeLines entry={entry} config={config} />
				<p className='text-foreground/60 mt-1 text-xs font-medium'>
					{entry.user?.name ?? 'System'} ·{' '}
					{formatDateTime(entry.createdAt) ?? '-'}
				</p>
			</div>
		</li>
	);
}

export default AuditEntry;

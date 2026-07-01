'use client';
import type { AuditLogCategory, UseAuditLog } from '@repo/types';
import { AuditEntry } from '@repo/ui/audit/AuditEntry';
import type { AuditConfig } from '@repo/ui/audit/audit.config';
import { Button } from '@repo/ui/components/button';
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '@repo/ui/components/sheet';
import { Skeleton } from '@repo/ui/components/skeleton';
import { ScrollText } from 'lucide-react';
import { useState } from 'react';

type AuditTrailProps = {
	code: string;
	category: AuditLogCategory;
	id: string;
	config: AuditConfig;
	useAuditLog: UseAuditLog;
};

export function AuditTrail({
	code,
	category,
	id,
	config,
	useAuditLog,
}: AuditTrailProps) {
	const [open, setOpen] = useState(false);
	const { entries, isLoading, hasMore, isFetchingMore, loadMore } = useAuditLog(
		category,
		id,
		open
	);

	const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
		if (!hasMore || isFetchingMore) return;
		const el = event.currentTarget;
		if (el.scrollHeight - el.scrollTop - el.clientHeight < 80) {
			loadMore();
		}
	};

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>
				<Button variant='outline' size='sm'>
					<ScrollText className='mr-1.5 size-4' />
					Audit trail
				</Button>
			</SheetTrigger>
			<SheetContent side='right' className='w-full p-0 sm:max-w-md'>
				<SheetHeader className='border-b'>
					<SheetTitle>Audit trail</SheetTitle>
					<p className='text-muted-foreground text-xs font-medium'>{code}</p>
				</SheetHeader>

				<div
					className='flex-1 overflow-y-auto px-4 pb-4 pt-0'
					onScroll={handleScroll}
				>
					{isLoading && (
						<div className='space-y-4'>
							<Skeleton className='h-14 w-full' />
							<Skeleton className='h-14 w-full' />
							<Skeleton className='h-14 w-full' />
						</div>
					)}

					{!isLoading && entries.length === 0 && (
						<p className='text-muted-foreground text-sm'>No activity yet.</p>
					)}

					{!isLoading && entries.length > 0 && (
						<>
							<ol className='space-y-5'>
								{entries.map((entry) => (
									<AuditEntry key={entry.id} entry={entry} config={config} />
								))}
							</ol>
							{isFetchingMore && (
								<div className='mt-4 space-y-4'>
									<Skeleton className='h-14 w-full' />
									<Skeleton className='h-14 w-full' />
								</div>
							)}
						</>
					)}
				</div>
			</SheetContent>
		</Sheet>
	);
}

export default AuditTrail;

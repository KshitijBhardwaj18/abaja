'use client';

import type { SiteType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { DetailField } from '@/components/shared/detail-field';
import { StatusBadge } from '@/components/shared/status-badge';

interface SiteDetailsProps {
	site: SiteType;
}

export function SiteDetails({ site }: SiteDetailsProps) {
	const organisations = site.organisations ?? [];

	return (
		<>
			<Card className='rounded-2xl p-4 gap-0 shadow-none'>
				<div className='mb-4'>
					<h2 className='text-base font-semibold'>Site details</h2>
					<p className='text-sm text-muted-foreground'>
						Master fields for this site.
					</p>
				</div>

				<div className='border-t border-border/60 pt-5 space-y-5'>
					<div className='grid grid-cols-3 gap-6'>
						<DetailField
							label='Code'
							value={<span className='font-mono'>{site.code}</span>}
						/>
						<DetailField label='Name' value={site.name} />
						<DetailField
							label='Status'
							value={<StatusBadge active={site.isActive} />}
						/>
					</div>
				</div>
			</Card>

			<Card className='rounded-2xl p-4 gap-0 shadow-none'>
				<h2 className='text-base font-semibold mb-3'>
					Organisations ({organisations.length})
				</h2>
				<div className='border-t border-border/60 pt-3'>
					<div className='flex flex-wrap gap-2'>
						{organisations.map((o) => (
							<span
								key={o.id}
								className='rounded-md border border-border px-2.5 py-1 text-sm'
							>
								{o.organisation.name}{' '}
								<span className='text-muted-foreground font-mono text-xs'>
									({o.organisation.code})
								</span>
							</span>
						))}
					</div>
				</div>
			</Card>
		</>
	);
}

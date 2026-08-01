'use client';

import type { OrganisationType } from '@repo/types';
import { Card } from '@repo/ui/components/card';
import { DetailField } from '@/components/shared/detail-field';
import { ImagePreview } from '@/components/shared/image-preview';
import { StatusBadge } from '@/components/shared/status-badge';

interface OrganisationDetailsProps {
	org: OrganisationType;
}

export function OrganisationDetails({ org }: OrganisationDetailsProps) {
	const categories = org.categories ?? [];
	const sites = (org.siteLinks ?? []).map((link) => link.site);

	return (
		<>
			<Card className='rounded-2xl p-4 gap-0 shadow-none'>
				<div className='mb-4'>
					<h2 className='text-base font-semibold'>Organisation details</h2>
					<p className='text-sm text-muted-foreground'>
						Master fields for this organisation.
					</p>
				</div>

				<div className='border-t border-border/60 pt-5 space-y-5'>
					<div className='grid grid-cols-3 gap-6'>
						<DetailField
							label='Code'
							value={<span className='font-mono'>{org.code}</span>}
						/>
						<DetailField label='Name' value={org.name} />
						<DetailField label='ISO Form' value={org.isoFormNumber} />
					</div>

					<DetailField label='Address' value={org.address} />

					<div className='grid grid-cols-3 gap-6'>
						<DetailField
							label='FM Approval'
							value={org.isFMApprovalRequired ? 'Required' : 'Not required'}
						/>
						<DetailField
							label='Factory Manager'
							value={org.factoryManager?.name}
						/>
						<DetailField
							label='Status'
							value={<StatusBadge active={org.isActive} />}
						/>
					</div>

					<div className='grid grid-cols-3 gap-6'>
						<DetailField label='VAT Number' value={org.vatNumber} />
						<DetailField label='Tax Number' value={org.taxNumber} />
						<DetailField
							label='VAT Suspension No'
							value={org.vatSuspensionNo}
						/>
					</div>

					<div className='grid grid-cols-3 gap-6'>
						<DetailField label='Phone' value={org.phone} />
						<DetailField label='Email' value={org.email} />
						<DetailField label='Website' value={org.website} />
					</div>

					<DetailField label='Customs Code' value={org.customsCode} />
				</div>
			</Card>

			{categories.length > 0 && (
				<Card className='rounded-2xl p-4 gap-0 shadow-none'>
					<h2 className='text-base font-semibold mb-3'>
						Categories ({categories.length})
					</h2>
					<div className='border-t border-border/60 pt-3'>
						<div className='flex flex-wrap gap-2'>
							{categories.map((c) => (
								<span
									key={c.categoryId}
									className='rounded-md border border-border px-2.5 py-1 text-sm'
								>
									{c.category.name}
								</span>
							))}
						</div>
					</div>
				</Card>
			)}

			{sites.length > 0 && (
				<Card className='rounded-2xl p-4 gap-0 shadow-none'>
					<h2 className='text-base font-semibold mb-3'>
						Sites ({sites.length})
					</h2>
					<div className='border-t border-border/60 pt-3'>
						<div className='flex flex-wrap gap-2'>
							{sites.map((s) => (
								<span
									key={s.id}
									className='rounded-md border border-border px-2.5 py-1 text-sm'
								>
									{s.name}{' '}
									<span className='text-muted-foreground font-mono text-xs'>
										({s.code})
									</span>
								</span>
							))}
						</div>
					</div>
				</Card>
			)}

			<Card className='rounded-2xl p-4 gap-0 shadow-none'>
				<div className='mb-4'>
					<h2 className='text-base font-semibold'>
						Header, Footer &amp; Stamp
					</h2>
					<p className='text-sm text-muted-foreground'>
						These images are used in purchase orders and other documents.
					</p>
				</div>

				<div className='border-t border-border/60 pt-5 space-y-5'>
					<div className='grid grid-cols-2 gap-6'>
						<ImagePreview
							label='Header'
							url={org.headerUrl}
							width={800}
							height={120}
							className='h-[120px]'
						/>
						<ImagePreview
							label='Footer'
							url={org.footerUrl}
							width={800}
							height={120}
							className='h-[120px]'
						/>
					</div>
					<ImagePreview
						label='Stamp'
						url={org.stampUrl}
						width={160}
						height={160}
						className='h-[160px] w-[160px]'
					/>
				</div>
			</Card>
		</>
	);
}

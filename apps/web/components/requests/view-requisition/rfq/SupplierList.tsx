'use client';

import { COUNTRIES, SUPPLIER_TYPE_OPTIONS } from '@repo/constants';
import type { SupplierType } from '@repo/types';
import { Badge } from '@repo/ui/components/badge';
import { Checkbox } from '@repo/ui/components/checkbox';
import { ScrollArea } from '@repo/ui/components/scroll-area';
import { Check, Loader2 } from 'lucide-react';

interface SupplierListProps {
	suppliers: SupplierType[];
	isLoading: boolean;
	existingIds: Set<string>;
	selected: Set<string>;
	onToggle: (id: string) => void;
}

export function SupplierList({
	suppliers,
	isLoading,
	existingIds,
	selected,
	onToggle,
}: SupplierListProps) {
	return (
		<ScrollArea className='mx-6 mb-3 rounded-lg border border-border/60 h-64'>
			{isLoading ? (
				<div className='flex items-center justify-center h-full py-10'>
					<Loader2 className='size-5 animate-spin text-muted-foreground' />
				</div>
			) : suppliers.length === 0 ? (
				<div className='flex items-center justify-center h-full py-10 text-sm text-muted-foreground'>
					No suppliers found.
				</div>
			) : (
				<div className='divide-y divide-border/60'>
					{suppliers.map((s) => {
						const alreadyAdded = existingIds.has(s.id);
						const isSelected = selected.has(s.id);
						return (
							<div
								key={s.id}
								className={`flex items-center gap-3 px-4 py-3 transition-colors ${
									alreadyAdded
										? 'opacity-50 cursor-not-allowed'
										: 'cursor-pointer hover:bg-muted/50'
								}`}
								onClick={() => !alreadyAdded && onToggle(s.id)}
							>
								<Checkbox
									checked={alreadyAdded || isSelected}
									disabled={alreadyAdded}
									className='pointer-events-none shrink-0'
								/>
								<div className='flex-1 min-w-0'>
									<div className='flex items-center gap-2 flex-wrap'>
										<span className='text-sm font-semibold'>{s.name}</span>
										<span className='text-xs text-muted-foreground font-mono'>
											{s.code}
										</span>
										{s.onboardingStatus === 'APPROVED' && (
											<Badge variant='secondary' className='text-[11px] py-0'>
												Qualified
											</Badge>
										)}
									</div>
									<p className='text-xs text-muted-foreground mt-0.5'>
										{s.types
											.map(
												(t) =>
													SUPPLIER_TYPE_OPTIONS.find((o) => o.value === t)
														?.label ?? t
											)
											.join(', ')}
										{s.country && (
											<>
												{' · '}
												{COUNTRIES.find((c) => c.code === s.country)?.name ??
													s.country}
											</>
										)}
									</p>
								</div>
								{alreadyAdded && (
									<span className='text-xs text-muted-foreground flex items-center gap-1 shrink-0'>
										<Check className='size-3.5' />
										Added
									</span>
								)}
							</div>
						);
					})}
				</div>
			)}
		</ScrollArea>
	);
}

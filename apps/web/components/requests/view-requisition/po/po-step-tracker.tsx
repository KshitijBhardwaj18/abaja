'use client';

import type { POStatusEnum } from '@repo/enums';
import { Badge } from '@repo/ui/components/badge';
import { ArrowRight } from 'lucide-react';
import { FLOW_STEPS, getActiveStepIndex } from './po-status-config';

interface PoStepTrackerProps {
	status: POStatusEnum;
}

export function PoStepTracker({ status }: PoStepTrackerProps) {
	const activeIndex = getActiveStepIndex(status);

	return (
		<div className='flex items-center gap-1.5'>
			{FLOW_STEPS.map((step, i) => {
				const isCompleted = i < activeIndex;
				const isCurrent = i === activeIndex;

				return (
					<div key={step.key} className='flex items-center gap-1.5'>
						{i > 0 && (
							<ArrowRight
								className={`size-3 ${
									isCompleted ? 'text-green-600' : 'text-muted-foreground/40'
								}`}
							/>
						)}
						<Badge
							variant={isCurrent ? 'outline' : 'secondary'}
							className={
								isCompleted
									? 'border-transparent bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
									: isCurrent
										? 'font-semibold'
										: 'border-transparent bg-transparent text-muted-foreground'
							}
						>
							{step.label}
						</Badge>
					</div>
				);
			})}
		</div>
	);
}

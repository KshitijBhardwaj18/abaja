import { Badge } from '@repo/ui/components/badge';
import { cn } from '@repo/ui/lib/utils';
import { enumToText } from '@repo/utils';
import { ChevronDown } from 'lucide-react';
import React from 'react';

type Statuses = string;

interface EnumBadgeProps {
	value: Statuses | string;
	icon?: React.ReactNode;
	iconPosition?: 'left' | 'right';
	showChevron?: boolean;
	className?: string;
	allCaps?: boolean;
}

export const EnumBadge = ({
	value,
	icon,
	iconPosition = 'left',
	showChevron = false,
	className,
	allCaps = true,
}: EnumBadgeProps) => {
	const statusClasses: Record<Statuses, string> = {
		// User Status
		ACTIVE:
			'bg-green-500/10 dark:text-green-400 text-green-800 hover:bg-green-600/40 hover:bg-green-500/20 border-green-500/40 border',
		INACTIVE:
			'bg-red-500/10 dark:text-red-400 text-red-800 hover:bg-red-600/40 hover:bg-red-500/20 border-red-500/40 border',
		// Field Scope
		TICKET_LEVEL:
			'bg-cyan-500/10 dark:text-cyan-400 text-cyan-800 hover:bg-cyan-600/40 hover:bg-cyan-500/20 border-cyan-500/40 border',
		ITEM_LEVEL:
			'bg-indigo-500/10 dark:text-indigo-400 text-indigo-800 hover:bg-indigo-600/40 hover:bg-indigo-500/20 border-indigo-500/40 border',
		PARTIAL_DELIVERY:
			'bg-yellow-500/10 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-600/40 hover:bg-yellow-500/20 border-yellow-500/40 border',
		POST_DELIVERY:
			'bg-purple-500/10 dark:text-purple-400 text-purple-800 hover:bg-purple-600/40 hover:bg-purple-500/20 border-purple-500/40 border',
		ORDERED:
			'bg-blue-500/10 dark:text-blue-400 text-blue-800 hover:bg-blue-600/40 hover:bg-blue-500/20 border-blue-500/40 border',
		INITIATION:
			'bg-orange-500/10 dark:text-orange-400 text-orange-800 hover:bg-orange-600/40 hover:bg-orange-500/20 border-orange-500/40 border',
		// Urgency
		ASAP: 'bg-red-500/10 dark:text-red-400 text-red-800 hover:bg-red-600/40 hover:bg-red-500/20 border-red-500/40 border',
		SAME_DAY:
			'bg-yellow-500/10 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-600/40 hover:bg-yellow-500/20 border-yellow-500/40 border',
		WITHIN_ONE_WEEK:
			'bg-green-500/10 dark:text-green-400 text-green-800 hover:bg-green-600/40 hover:bg-green-500/20 border-green-500/40 border',
		WITHIN_TWO_DAYS:
			'bg-blue-500/10 dark:text-blue-400 text-blue-800 hover:bg-blue-600/40 hover:bg-blue-500/20 border-blue-500/40 border',
		// Supplier Item Status
		PENDING_ONBOARDING:
			'bg-yellow-500/10 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-600/40 hover:bg-yellow-500/20 border-yellow-500/40 border',
		ONBOARDED:
			'bg-green-500/10 dark:text-green-400 text-green-800 hover:bg-green-600/40 hover:bg-green-500/20 border-green-500/40 border',
		OFFBOARDED:
			'bg-red-500/10 dark:text-red-400 text-red-800 hover:bg-red-600/40 hover:bg-red-500/20 border-red-500/40 border',
		PENDING_APPROVAL:
			'bg-purple-500/10 dark:text-purple-400 text-purple-800 hover:bg-purple-600/40 hover:bg-purple-500/20 border-purple-500/40 border',
		// Supplier Level
		IMPORT:
			'bg-blue-500/10 dark:text-blue-400 text-blue-800 hover:bg-blue-600/40 hover:bg-blue-500/20 border-blue-500/40 border',
		LOCAL:
			'bg-orange-500/10 dark:text-orange-400 text-orange-800 hover:bg-orange-600/40 hover:bg-orange-500/20 border-orange-500/40 border',
		// Ticket Status
		IN_PROGRESS:
			'bg-blue-500/10 dark:text-blue-400 text-blue-800 hover:bg-blue-600/40 hover:bg-blue-500/20 border-blue-500/40 border',
		COMPLETED:
			'bg-green-500/10 dark:text-green-400 text-green-800 hover:bg-green-600/40 hover:bg-green-500/20 border-green-500/40 border',
		CANCELLED:
			'bg-red-500/10 dark:text-red-400 text-red-800 hover:bg-red-600/40 hover:bg-red-500/20 border-red-500/40 border',
		ON_HOLD:
			'bg-yellow-500/10 dark:text-yellow-400 text-yellow-800 hover:bg-yellow-600/40 hover:bg-yellow-500/20 border-yellow-500/40 border',
	};

	const fallbackStatusClasses =
		'bg-blue-500/10 dark:text-blue-400 text-blue-800 hover:bg-blue-600/40 hover:bg-blue-500/20';
	return (
		<Badge
			className={cn(
				statusClasses[value as Statuses] || fallbackStatusClasses,
				'flex min-w-20 items-center gap-1.5 rounded-md px-4 py-1 text-xs font-semibold',
				className
			)}
		>
			{icon && iconPosition === 'left' && icon}
			{enumToText(value, allCaps)}
			{icon && iconPosition === 'right' && icon}
			{showChevron && <ChevronDown className='shrink-0' />}
		</Badge>
	);
};

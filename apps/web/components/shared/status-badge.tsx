interface StatusBadgeProps {
	active: boolean;
	activeLabel?: string;
	inactiveLabel?: string;
}

export function StatusBadge({
	active,
	activeLabel = 'Active',
	inactiveLabel = 'Inactive',
}: StatusBadgeProps) {
	return (
		<span
			className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] ${
				active
					? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
					: 'bg-muted text-muted-foreground'
			}`}
		>
			<span
				className={`inline-block size-1.5 rounded-full ${
					active ? 'bg-emerald-500' : 'bg-muted-foreground/40'
				}`}
			/>
			{active ? activeLabel : inactiveLabel}
		</span>
	);
}

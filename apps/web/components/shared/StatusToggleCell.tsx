'use client';

import { Switch } from '@repo/ui/components/switch';
import type { UseMutationResult } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface StatusToggleCellProps {
	id: string;
	isActive: boolean;
	mutation: UseMutationResult<
		{ message: string; isActive: boolean },
		Error,
		string
	>;
}

export function StatusToggleCell({
	id,
	isActive,
	mutation,
}: StatusToggleCellProps) {
	const [localChecked, setLocalChecked] = useState(isActive);
	const isToggling = mutation.isPending;
	const lastServerValue = useRef(isActive);

	useEffect(() => {
		if (isActive !== lastServerValue.current) {
			lastServerValue.current = isActive;
			setLocalChecked(isActive);
		}
	}, [isActive]);

	const handleToggle = () => {
		if (isToggling) return;
		const prev = localChecked;
		setLocalChecked(!prev);
		mutation.mutate(id, {
			onError: () => {
				setLocalChecked(prev);
			},
		});
	};

	return (
		<div className='relative inline-flex items-center justify-center'>
			<Switch
				checked={localChecked}
				disabled={isToggling}
				className={isToggling ? 'opacity-60' : undefined}
				onClick={(e) => e.stopPropagation()}
				onCheckedChange={handleToggle}
			/>
			{isToggling && (
				<Loader2 className='pointer-events-none absolute h-4 w-4 animate-spin text-muted-foreground' />
			)}
		</div>
	);
}

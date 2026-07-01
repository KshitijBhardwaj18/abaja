'use client';

import { Button } from '@repo/ui/components/button';
import { Plus } from 'lucide-react';

interface DesignationsHeaderProps {
	onAdd: () => void;
}

export function DesignationsHeader({ onAdd }: DesignationsHeaderProps) {
	return (
		<div className='flex items-start justify-between'>
			<div>
				<h1 className='text-2xl font-semibold tracking-tight'>Designations</h1>
				<p className='text-sm text-muted-foreground mt-1'>
					Manage designations, levels and their permissions.
				</p>
			</div>
			<Button onClick={onAdd} className='text-white'>
				<Plus className='size-4 mr-1.5' />
				Add Designation
			</Button>
		</div>
	);
}

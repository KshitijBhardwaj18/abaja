'use client';

import { Button } from '@repo/ui/components/button';
import { Plus } from 'lucide-react';

interface UsersHeaderProps {
	onAddUser: () => void;
}

export function UsersHeader({ onAddUser }: UsersHeaderProps) {
	return (
		<div className='flex items-start justify-between'>
			<div>
				<h1 className='text-2xl font-bold tracking-tight'>Users</h1>
				<p className='text-sm text-muted-foreground mt-1'>
					Manage users, their designations and roles.
				</p>
			</div>
			<Button onClick={onAddUser} className='text-white'>
				<Plus className='size-4 mr-1.5' />
				Add User
			</Button>
		</div>
	);
}

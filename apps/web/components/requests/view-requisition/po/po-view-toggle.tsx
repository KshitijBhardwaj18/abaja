'use client';

import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Eye, Pencil } from 'lucide-react';

interface PoViewToggleProps {
	view: 'edit' | 'view';
	setView: (view: 'edit' | 'view') => void;
}

export function PoViewToggle({ view, setView }: PoViewToggleProps) {
	return (
		<div className='flex items-center justify-between bg-background py-3'>
			<p className='text-muted-foreground text-xs'>
				Editable until the supplier acknowledges.
			</p>
			<div className='flex items-center gap-2'>
				<Card className='inline-flex rounded-xl flex-row items-center p-1 gap-0 shadow-none'>
					<Button
						size='sm'
						variant={view === 'edit' ? 'default' : 'ghost'}
						className={`rounded-lg gap-1.5 ${view === 'edit' ? 'text-white' : 'text-muted-foreground hover:bg-transparent'}`}
						onClick={() => setView('edit')}
					>
						<Pencil className='size-3.5' />
						Edit
					</Button>
					<Button
						size='sm'
						variant={view === 'view' ? 'default' : 'ghost'}
						className={`rounded-lg gap-1.5 ${view === 'view' ? 'text-white' : 'text-muted-foreground hover:bg-transparent'}`}
						onClick={() => setView('view')}
					>
						<Eye className='size-3.5' />
						Preview
					</Button>
				</Card>
			</div>
		</div>
	);
}

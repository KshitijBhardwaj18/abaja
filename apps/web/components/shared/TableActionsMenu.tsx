'use client';

import { Button } from '@repo/ui/components/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu';
import { Eye, MoreVertical, Pencil, Trash2 } from 'lucide-react';

interface TableActionsMenuProps {
	onView?: () => void;
	onEdit?: () => void;
	onDelete?: () => void;
	canView?: boolean;
	canEdit?: boolean;
	canDelete?: boolean;
}

export function TableActionsMenu({
	onView,
	onEdit,
	onDelete,
	canView = true,
	canEdit = true,
	canDelete = true,
}: TableActionsMenuProps) {
	const hasView = canView && onView;
	const hasEdit = canEdit && onEdit;
	const hasDelete = canDelete && onDelete;

	if (!hasView && !hasEdit && !hasDelete) return null;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant='ghost' size='icon' className='size-8'>
					<MoreVertical className='size-4' />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align='end'>
				{hasView && (
					<DropdownMenuItem onClick={onView}>
						<Eye className='mr-2 size-4' />
						View
					</DropdownMenuItem>
				)}
				{hasEdit && (
					<DropdownMenuItem onClick={onEdit}>
						<Pencil className='mr-2 size-4' />
						Edit
					</DropdownMenuItem>
				)}
				{hasDelete && (
					<DropdownMenuItem
						onClick={onDelete}
						className='text-destructive focus:text-destructive'
					>
						<Trash2 className='mr-2 size-4 text-destructive' />
						Delete
					</DropdownMenuItem>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

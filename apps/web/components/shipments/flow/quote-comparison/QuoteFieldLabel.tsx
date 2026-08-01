'use client';

import { COMPARISON_ROW_HEIGHT } from '@repo/constants';
import { Input } from '@repo/ui/components/input';
import { Check, Loader2, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface QuoteFieldLabelProps {
	name: string;
	onRename: (name: string) => void;
	onDelete: () => void;
	isRenaming: boolean;
}

export function QuoteFieldLabel({
	name,
	onRename,
	onDelete,
	isRenaming,
}: QuoteFieldLabelProps) {
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState(name);

	// Close edit mode when rename completes (name prop updates)
	useEffect(() => {
		setDraft(name);
		if (!isRenaming) {
			setIsEditing(false);
		}
	}, [name, isRenaming]);

	const handleSave = () => {
		const trimmed = draft.trim();
		if (trimmed && trimmed !== name) {
			onRename(trimmed);
			// Stay in edit mode — will close when isRenaming goes false
		} else {
			setIsEditing(false);
		}
	};

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter') handleSave();
		if (e.key === 'Escape') {
			setDraft(name);
			setIsEditing(false);
		}
	};

	return (
		<div
			className='flex items-center gap-1'
			style={{ height: COMPARISON_ROW_HEIGHT }}
		>
			{isEditing || isRenaming ? (
				<>
					<Input
						className='h-7 text-xs flex-1'
						value={draft}
						onChange={(e) => setDraft(e.target.value)}
						onKeyDown={handleKeyDown}
						onBlur={isRenaming ? undefined : handleSave}
						autoFocus={!isRenaming}
						disabled={isRenaming}
					/>
					{isRenaming ? (
						<Loader2 className='size-3.5 animate-spin text-muted-foreground shrink-0' />
					) : (
						<button
							type='button'
							className='text-green-600 hover:text-green-700 transition-colors shrink-0'
							onClick={handleSave}
						>
							<Check className='size-3.5' />
						</button>
					)}
				</>
			) : (
				<>
					<span className='text-xs text-muted-foreground truncate flex-1'>
						{name}
					</span>
					<button
						type='button'
						className='text-muted-foreground hover:text-foreground transition-colors shrink-0 opacity-0 group-hover:opacity-100'
						onClick={() => {
							setDraft(name);
							setIsEditing(true);
						}}
					>
						<Pencil className='size-3' />
					</button>
					<button
						type='button'
						className='text-muted-foreground hover:text-destructive transition-colors shrink-0 opacity-0 group-hover:opacity-100'
						onClick={onDelete}
					>
						<Trash2 className='size-3' />
					</button>
				</>
			)}
		</div>
	);
}

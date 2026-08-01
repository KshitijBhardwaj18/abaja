'use client';

import { COMPARISON_HEADER_HEIGHT } from '@repo/constants';
import { Button } from '@repo/ui/components/button';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { Check, Loader2, Pencil, Save, X } from 'lucide-react';

interface ComparisonCardHeaderProps {
	name: string;
	fitScore: number;
	isConfirmed: boolean;
	isBestFit: boolean;
	isLowest: boolean;
	isEditing: boolean;
	isSaving: boolean;
	isReadOnly: boolean;
	onEdit: () => void;
	onSave: () => void;
	onCancel: () => void;
}

export function ComparisonCardHeader({
	name,
	fitScore,
	isConfirmed,
	isBestFit,
	isLowest,
	isEditing,
	isSaving,
	isReadOnly,
	onEdit,
	onSave,
	onCancel,
}: ComparisonCardHeaderProps) {
	return (
		<div
			className='px-3 pt-3 pb-2 border-b border-border/40'
			style={{ height: COMPARISON_HEADER_HEIGHT }}
		>
			<div className='flex items-start justify-between gap-1'>
				<p className='text-sm font-semibold leading-tight truncate flex-1'>
					{name}
				</p>
				{!isReadOnly &&
					(isEditing ? (
						<div className='flex items-center gap-1 shrink-0'>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										variant='ghost'
										size='icon'
										className='size-7'
										onClick={onCancel}
										disabled={isSaving}
									>
										<X className='size-3.5' />
									</Button>
								</TooltipTrigger>
								<TooltipContent>Cancel</TooltipContent>
							</Tooltip>
							<Tooltip>
								<TooltipTrigger asChild>
									<Button
										size='icon'
										className='size-7 text-white'
										onClick={onSave}
										disabled={isSaving}
									>
										{isSaving ? (
											<Loader2 className='size-3.5 animate-spin' />
										) : (
											<Save className='size-3.5' />
										)}
									</Button>
								</TooltipTrigger>
								<TooltipContent>Save</TooltipContent>
							</Tooltip>
						</div>
					) : (
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									variant='outline'
									size='icon'
									className='size-7 shrink-0'
									onClick={onEdit}
								>
									<Pencil className='size-3' />
								</Button>
							</TooltipTrigger>
							<TooltipContent>Edit</TooltipContent>
						</Tooltip>
					))}
			</div>
			<div className='flex items-center gap-1.5 mt-1.5 flex-wrap'>
				<span
					className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
						isConfirmed || isBestFit
							? 'bg-green-600 text-white'
							: 'bg-muted text-muted-foreground'
					}`}
				>
					{isConfirmed && <Check className='size-3' />}
					Fit {fitScore.toFixed(1)}
				</span>
				{isLowest && (
					<span className='inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold bg-muted text-foreground border border-border'>
						Lowest
					</span>
				)}
			</div>
		</div>
	);
}

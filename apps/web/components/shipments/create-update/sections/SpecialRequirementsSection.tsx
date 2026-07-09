'use client';

import type { CreateFreightRequestInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card, CardContent, CardTitle } from '@repo/ui/components/card';
import { Textarea } from '@repo/ui/components/textarea';
import { Plus, Trash2 } from 'lucide-react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';

interface SpecialRequirementsSectionProps {
	form: UseFormReturn<CreateFreightRequestInput>;
}

export function SpecialRequirementsSection({
	form,
}: SpecialRequirementsSectionProps) {
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'specialRequirements' as never,
	});

	return (
		<Card className='shadow-none p-4'>
			<CardContent className='space-y-4 p-0'>
				<CardTitle className='text-base'>Special requirements</CardTitle>
				<div className='space-y-3'>
					{fields.length === 0 && (
						<p className='text-sm text-muted-foreground'>
							None yet — add the first one below.
						</p>
					)}
					{fields.map((item, index) => (
						<div
							key={item.id}
							className='flex items-start gap-3 rounded-lg border border-border p-3'
						>
							<span className='flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground'>
								{index + 1}
							</span>
							<Textarea
								{...form.register(`specialRequirements.${index}` as const)}
								placeholder='Type a special requirement...'
								rows={1}
								className='flex-1 min-h-[36px] resize-y'
							/>
							<Button
								type='button'
								variant='ghost'
								size='icon'
								className='size-8 shrink-0 text-muted-foreground hover:text-destructive'
								onClick={() => remove(index)}
							>
								<Trash2 className='size-4' />
							</Button>
						</div>
					))}
					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={() => append('' as never)}
					>
						<Plus className='size-4 mr-1.5' />
						Add requirement
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}

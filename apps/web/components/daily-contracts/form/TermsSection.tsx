'use client';

import type { CreateDailyContractInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import { Textarea } from '@repo/ui/components/textarea';
import { ClipboardList, Plus, Trash2 } from 'lucide-react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';

interface TermsSectionProps {
	form: UseFormReturn<CreateDailyContractInput>;
}

export function TermsSection({ form }: TermsSectionProps) {
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'termsAndConditions' as never,
	});

	const terms: string[] = form.watch('termsAndConditions') ?? [];

	return (
		<Card className='overflow-hidden shadow-none px-0 py-0 gap-0'>
			<CardHeader className='border-b border-border bg-muted px-5 py-3!'>
				<div className='flex items-center justify-between'>
					<CardTitle className='flex items-center gap-2 text-base'>
						<ClipboardList className='size-5 text-primary' />
						PO terms & conditions
					</CardTitle>
					<span className='text-xs text-muted-foreground'>
						{terms.length} lines
					</span>
				</div>
				<p className='text-sm text-muted-foreground'>
					Clauses printed on the PO.
				</p>
			</CardHeader>
			<CardContent className='p-5'>
				<div className='space-y-2'>
					{fields.map((field, index) => (
						<div key={field.id} className='flex items-start gap-2'>
							<span className='size-6 mt-2 shrink-0 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground'>
								{index + 1}
							</span>
							<Textarea
								className='flex-1 min-h-9 text-sm resize-none'
								rows={1}
								{...form.register(`termsAndConditions.${index}`)}
							/>
							<Button
								type='button'
								variant='ghost'
								size='icon'
								className='size-7 shrink-0 text-muted-foreground hover:text-destructive'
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
						className='gap-1'
						onClick={() => append('' as never)}
					>
						<Plus className='size-3' />
						Add term
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}

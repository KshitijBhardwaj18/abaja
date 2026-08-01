'use client';

import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Textarea } from '@repo/ui/components/textarea';
import { Plus, Trash2 } from 'lucide-react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';

interface FreightPoTermsConditionsProps {
	form: UseFormReturn;
	readOnly: boolean;
}

export function FreightPoTermsConditions({
	form,
	readOnly,
}: FreightPoTermsConditionsProps) {
	const { fields, append, remove } = useFieldArray({
		control: form.control,
		name: 'termsAndConditions',
	});

	const terms: string[] = form.watch('termsAndConditions') ?? [];

	return (
		<Card className='rounded-2xl shadow-none p-5 gap-0'>
			<div className='flex items-center justify-between mb-3'>
				<h3 className='text-sm font-semibold'>Terms & conditions</h3>
				{!readOnly && (
					<span className='text-xs text-muted-foreground'>
						{terms.length} lines
					</span>
				)}
			</div>

			{readOnly ? (
				<div className='space-y-1'>
					{terms.map((term, i) => (
						<p key={`term-${i}`} className='text-sm text-muted-foreground'>
							• {term}
						</p>
					))}
					{terms.length === 0 && (
						<p className='text-sm text-muted-foreground'>—</p>
					)}
				</div>
			) : (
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
						onClick={() => append('')}
					>
						<Plus className='size-3' />
						Add term
					</Button>
				</div>
			)}
		</Card>
	);
}

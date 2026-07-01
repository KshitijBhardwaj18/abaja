'use client';

import type { CreatePurchaseOrderInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';
import { Plus, Trash2 } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';

interface PoTermsSectionProps {
	form: UseFormReturn<CreatePurchaseOrderInput>;
}

export function PoTermsSection({ form }: PoTermsSectionProps) {
	const terms = form.watch('termsAndConditions') ?? [];
	const documents = form.watch('documentsRequired') ?? [];

	const addTerm = () => {
		form.setValue('termsAndConditions', [...terms, ''], {
			shouldDirty: true,
		});
	};

	const removeTerm = (index: number) => {
		form.setValue(
			'termsAndConditions',
			terms.filter((_, i) => i !== index),
			{ shouldDirty: true }
		);
	};

	const updateTerm = (index: number, value: string) => {
		const updated = [...terms];
		updated[index] = value;
		form.setValue('termsAndConditions', updated, { shouldDirty: true });
	};

	const addDocument = () => {
		form.setValue('documentsRequired', [...documents, ''], {
			shouldDirty: true,
		});
	};

	const removeDocument = (index: number) => {
		form.setValue(
			'documentsRequired',
			documents.filter((_, i) => i !== index),
			{ shouldDirty: true }
		);
	};

	const updateDocument = (index: number, value: string) => {
		const updated = [...documents];
		updated[index] = value;
		form.setValue('documentsRequired', updated, { shouldDirty: true });
	};

	return (
		<div className='space-y-6'>
			{/* Terms & Conditions */}
			<div className='space-y-3'>
				<p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
					Terms & Conditions
				</p>

				<Card className='rounded-2xl p-4 gap-0 shadow-none'>
					<div className='flex items-center justify-between mb-3'>
						<p className='text-sm font-semibold'>Terms</p>
						<span className='text-xs text-muted-foreground'>
							{terms.length} line{terms.length !== 1 ? 's' : ''}
						</span>
					</div>

					<div className='space-y-3'>
						{terms.map((term, i) => (
							<div key={`term-${i}`} className='flex items-start gap-2'>
								<span className='text-xs text-muted-foreground pt-2.5 min-w-[20px]'>
									{i + 1}.
								</span>
								<Textarea
									value={term}
									onChange={(e) => updateTerm(i, e.target.value)}
									placeholder='Enter term...'
									className='min-h-[60px] flex-1'
								/>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									onClick={() => removeTerm(i)}
									className='text-muted-foreground hover:text-destructive shrink-0'
								>
									<Trash2 className='size-4' />
								</Button>
							</div>
						))}
					</div>

					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={addTerm}
						className='mt-3 w-fit'
					>
						<Plus className='size-4' />
						Add term
					</Button>
				</Card>
			</div>

			{/* Documents Required */}
			<div className='space-y-3'>
				<p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
					Documents Required
				</p>

				<Card className='rounded-2xl p-4 gap-0 shadow-none'>
					<div className='flex items-center justify-between mb-3'>
						<p className='text-sm font-semibold'>Documents</p>
						<span className='text-xs text-muted-foreground'>
							{documents.length} line{documents.length !== 1 ? 's' : ''}
						</span>
					</div>

					<div className='space-y-3'>
						{documents.map((doc, i) => (
							<div key={`doc-${i}`} className='flex items-center gap-2'>
								<span className='text-xs text-muted-foreground min-w-[20px]'>
									{i + 1}.
								</span>
								<Input
									value={doc}
									onChange={(e) => updateDocument(i, e.target.value)}
									placeholder='Enter document name...'
									className='flex-1'
								/>
								<Button
									type='button'
									variant='ghost'
									size='icon'
									onClick={() => removeDocument(i)}
									className='text-muted-foreground hover:text-destructive shrink-0'
								>
									<Trash2 className='size-4' />
								</Button>
							</div>
						))}
					</div>

					<Button
						type='button'
						variant='outline'
						size='sm'
						onClick={addDocument}
						className='mt-3 w-fit'
					>
						<Plus className='size-4' />
						Add document
					</Button>
				</Card>
			</div>
		</div>
	);
}

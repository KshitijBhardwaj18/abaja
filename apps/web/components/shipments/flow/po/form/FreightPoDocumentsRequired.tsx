'use client';

import { Button } from '@repo/ui/components/button';
import { Card } from '@repo/ui/components/card';
import { X } from 'lucide-react';
import { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import SearchableSelect from '@/components/general/SearchableSelect';
import { useAllDocumentTypesQuery } from '@/queries/documents-type.query';

interface FreightPoDocumentsRequiredProps {
	form: UseFormReturn;
	readOnly: boolean;
}

export function FreightPoDocumentsRequired({
	form,
	readOnly,
}: FreightPoDocumentsRequiredProps) {
	const { data: documentTypes = [] } = useAllDocumentTypesQuery();
	const selectedIds: string[] = form.watch('documentTypeIds') ?? [];

	const selectedDocs = useMemo(
		() =>
			selectedIds
				.map((id) => documentTypes.find((dt) => dt.id === id))
				.filter((dt): dt is (typeof documentTypes)[number] => dt != null),
		[selectedIds, documentTypes]
	);

	const availableOptions = useMemo(
		() =>
			documentTypes
				.filter((dt) => dt.isActive && !selectedIds.includes(dt.id))
				.map((dt) => ({ value: dt.id, label: dt.name })),
		[documentTypes, selectedIds]
	);

	const handleAdd = (docTypeId: string) => {
		form.setValue('documentTypeIds', [...selectedIds, docTypeId], {
			shouldDirty: true,
		});
	};

	const handleRemove = (docTypeId: string) => {
		form.setValue(
			'documentTypeIds',
			selectedIds.filter((id) => id !== docTypeId),
			{ shouldDirty: true }
		);
	};

	return (
		<Card className='rounded-2xl shadow-none p-5 gap-0'>
			<div className='flex items-center justify-between mb-3'>
				<h3 className='text-sm font-semibold'>Documents required</h3>
				{!readOnly && availableOptions.length > 0 && (
					<div className='w-56'>
						<SearchableSelect
							options={availableOptions}
							value={undefined}
							onChange={handleAdd}
							placeholder='Add from documents master'
							searchPlaceholder='Search document type...'
							emptyMessage='No document types available.'
							size='sm'
						/>
					</div>
				)}
			</div>

			<div className='space-y-1'>
				{selectedDocs.map((doc) => (
					<div
						key={doc.id}
						className='flex items-center justify-between rounded-md border border-border/60 px-3 py-2'
					>
						<span className='text-sm'>{doc.name}</span>
						{!readOnly && (
							<Button
								type='button'
								variant='ghost'
								size='icon'
								className='size-7 text-muted-foreground hover:text-foreground'
								onClick={() => handleRemove(doc.id)}
							>
								<X className='size-4' />
							</Button>
						)}
					</div>
				))}
				{selectedDocs.length === 0 && (
					<p className='text-sm text-muted-foreground py-2'>
						No documents added yet.
					</p>
				)}
			</div>
		</Card>
	);
}

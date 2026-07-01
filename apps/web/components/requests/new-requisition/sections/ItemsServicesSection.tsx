'use client';

import { ItemTypeEnum } from '@repo/enums';
import type {
	AttachmentType,
	CreateRequisitionInput,
	LineItemInput,
} from '@repo/types';
import { Button } from '@repo/ui/components/button';
import { Plus } from 'lucide-react';
import { type UseFormReturn } from 'react-hook-form';
import { LineItem } from '../line-item/LineItem';

interface ItemsServicesSectionProps {
	form: UseFormReturn<CreateRequisitionInput>;
	lines: LineItemInput[];
	lineType: ItemTypeEnum;
	addLine: () => void;
	removeLine: (index: number) => void;
	lineAttachments?: Map<number, AttachmentType[]>;
	onRemoveExistingAttachment?: (attachmentId: string) => void;
}

export function ItemsServicesSection({
	form,
	lines,
	lineType,
	addLine,
	removeLine,
	lineAttachments,
	onRemoveExistingAttachment,
}: ItemsServicesSectionProps) {
	const isItems = lineType === ItemTypeEnum.ITEM;
	const label = isItems ? 'Item' : 'Service';

	return (
		<div className='bg-card rounded-lg border'>
			<div className='flex items-center justify-between px-5 py-3 border-b'>
				<p className='text-sm font-semibold'>
					{label}s ({lines.length})
				</p>
				<Button
					type='button'
					variant='outline'
					size='sm'
					onClick={() => addLine()}
				>
					<Plus className='h-3.5 w-3.5 mr-1' />
					Add {label.toLowerCase()}
				</Button>
			</div>

			<div className='divide-y'>
				{lines.map((_line, index) => (
					<LineItem
						key={index}
						index={index}
						form={form}
						lineType={lineType}
						canRemove={lines.length > 1}
						onRemove={() => removeLine(index)}
						existingAttachments={lineAttachments?.get(index)}
						onRemoveExistingAttachment={onRemoveExistingAttachment}
					/>
				))}
			</div>
		</div>
	);
}

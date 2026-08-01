'use client';

import { DocumentCategoryEnum } from '@repo/enums';
import { DocumentsPanel } from '@/components/documents/DocumentsPanel';

interface RequisitionDocumentsTabProps {
	requisitionId: string;
}

export function RequisitionDocumentsTab({
	requisitionId,
}: RequisitionDocumentsTabProps) {
	return (
		<div className='pt-2'>
			<DocumentsPanel
				category={DocumentCategoryEnum.REQUEST}
				referenceId={requisitionId}
			/>
		</div>
	);
}

'use client';

import { DocumentCategoryEnum } from '@repo/enums';
import { DocumentsPanel } from '@/components/documents/DocumentsPanel';

interface ShipmentDocumentsTabProps {
	shipmentId: string;
}

export function ShipmentDocumentsTab({
	shipmentId,
}: ShipmentDocumentsTabProps) {
	return (
		<div className='pt-2'>
			<DocumentsPanel
				category={DocumentCategoryEnum.FREIGHT_REQUEST}
				referenceId={shipmentId}
			/>
		</div>
	);
}

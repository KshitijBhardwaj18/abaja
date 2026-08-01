'use client';

import { DocumentCategoryEnum } from '@repo/enums';
import { DocumentsPanel } from '@/components/documents/DocumentsPanel';

interface DailyContractDocumentsTabProps {
	dailyContractId: string;
}

export function DailyContractDocumentsTab({
	dailyContractId,
}: DailyContractDocumentsTabProps) {
	return (
		<div className='pt-2'>
			<DocumentsPanel
				category={DocumentCategoryEnum.DAILY_CONTRACT}
				referenceId={dailyContractId}
			/>
		</div>
	);
}

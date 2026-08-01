'use client';

import { Button } from '@repo/ui/components/button';
import { Download, Plus, Upload } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import { SectionHeader } from '@/components/section-header';

interface BoxLabelHeaderProps {
	onImport: () => void;
	onExport: () => void;
	onAdd: () => void;
	isExporting?: boolean;
	selectedCount?: number;
}

export function BoxLabelHeader({
	onImport,
	onExport,
	onAdd,
	isExporting,
	selectedCount = 0,
}: BoxLabelHeaderProps) {
	const hasSelection = selectedCount > 0;

	return (
		<SectionHeader
			title='Box / Label'
			description='Box and label specifications - dimensions, colour and board.'
			actions={
				<>
					<Button variant='outline' onClick={onImport}>
						<Upload className='size-4 mr-1.5' />
						Import
					</Button>
					<LoadingButton
						variant='outline'
						isLoading={isExporting}
						disabled={!hasSelection || isExporting}
						onClick={onExport}
					>
						{!isExporting && <Download className='size-4 mr-1.5' />}
						{hasSelection ? `Export (${selectedCount})` : 'Export'}
					</LoadingButton>
					<Button onClick={onAdd} className='text-white'>
						<Plus className='size-4 mr-1.5' />
						Add Box
					</Button>
				</>
			}
		/>
	);
}

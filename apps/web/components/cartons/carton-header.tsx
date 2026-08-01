'use client';

import { Button } from '@repo/ui/components/button';
import { Download, Plus, Upload } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import { SectionHeader } from '@/components/section-header';

interface CartonHeaderProps {
	onImport: () => void;
	onExport: () => void;
	onAdd: () => void;
	isExporting?: boolean;
	selectedCount?: number;
}

export function CartonHeader({
	onImport,
	onExport,
	onAdd,
	isExporting,
	selectedCount = 0,
}: CartonHeaderProps) {
	const hasSelection = selectedCount > 0;

	return (
		<SectionHeader
			title='Carton'
			description='Corrugated carton specifications - board, flute, print and dimensions.'
			actions={
				<>
					<Button variant='outline' onClick={onImport}>
						<Upload className='size-4 mr-1.5' />
						Import
					</Button>
					<LoadingButton
						variant='outline'
						isLoading={isExporting}
						disabled={!hasSelection}
						onClick={onExport}
					>
						{!isExporting && <Download className='size-4 mr-1.5' />}
						{hasSelection ? `Export (${selectedCount})` : 'Export'}
					</LoadingButton>
					<Button onClick={onAdd} className='text-white'>
						<Plus className='size-4 mr-1.5' />
						Add Carton
					</Button>
				</>
			}
		/>
	);
}

'use client';

import { Button } from '@repo/ui/components/button';
import { Download, Plus, Upload } from 'lucide-react';
import LoadingButton from '@/components/general/LoadingButton';
import { SectionHeader } from '@/components/section-header';

interface PermitHeaderProps {
	onImport: () => void;
	onExport: () => void;
	onAdd: () => void;
	isExporting?: boolean;
	selectedCount?: number;
}

export function PermitHeader({
	onImport,
	onExport,
	onAdd,
	isExporting,
	selectedCount = 0,
}: PermitHeaderProps) {
	const hasSelection = selectedCount > 0;

	return (
		<SectionHeader
			title='Permits'
			description='Import permits per importer and HS code — the available quantity deducts as POs draw on the HS code.'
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
						Add Permit
					</Button>
				</>
			}
		/>
	);
}

'use client';

import type { DesignationType } from '@repo/types';
import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { usePaginatedDesignationsQuery } from '@/queries';
import CreateUpdateDesignationDialog from './CreateUpdateDesignationDialog';
import { DesignationsHeader } from './designations-header';
import { DesignationsTable } from './designations-table';

export function DesignationsComponent() {
	const [page, setPage] = useState(1);
	const [pageSize, setPageSize] = useState(10);
	const [selectedDesignation, setSelectedDesignation] =
		useState<DesignationType | null>(null);
	const [showDialog, setShowDialog] = useState(false);

	const { data, isLoading } = usePaginatedDesignationsQuery({
		page,
		limit: pageSize,
	});

	const designations = data?.data ?? [];
	const totalCount = data?.totalCount ?? 0;

	const handleAdd = () => {
		setShowDialog(true);
		setSelectedDesignation(null);
	};

	const handleEdit = (designationId: string) => {
		const designation = designations.find((d) => d.id === designationId);
		if (designation) {
			setSelectedDesignation(designation);
			setShowDialog(true);
		}
	};

	const handleCloseDialog = () => {
		setShowDialog(false);
		setTimeout(() => {
			setSelectedDesignation(null);
		}, 300);
	};

	return (
		<>
			<PageHeader breadcrumbs={['Admin', 'Designations']} />
			<div className='flex-1 overflow-y-auto p-6 space-y-6'>
				<DesignationsHeader onAdd={handleAdd} />
				<DesignationsTable
					data={designations}
					isLoading={isLoading}
					page={page}
					totalCount={totalCount}
					pageSize={pageSize}
					onPageChange={setPage}
					onPageSizeChange={setPageSize}
					onEdit={handleEdit}
				/>
			</div>

			<CreateUpdateDesignationDialog
				isOpen={showDialog}
				onClose={handleCloseDialog}
				designation={selectedDesignation}
			/>
		</>
	);
}

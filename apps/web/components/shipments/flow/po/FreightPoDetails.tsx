'use client';

import { FreightPurchaseOrderStatusEnum } from '@repo/enums';
import type { SaveFreightPoPayload } from '@repo/types';
import { useCallback, useEffect, useRef, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { useFreightPoDetailQuery, useSaveFreightPoMutation } from '@/queries';
import { FreightPoFlowTracker } from './FreightPoFlowTracker';
import { FreightPoForm } from './form/FreightPoForm';
import { useFreightPoPermissions } from './useFreightPoPermissions';

interface FreightPoDetailsProps {
	poId: string;
	freightRequestId: string;
	onCancelled?: () => void;
}

export function FreightPoDetails({
	poId,
	freightRequestId,
	onCancelled,
}: FreightPoDetailsProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const { data: po, isLoading } = useFreightPoDetailQuery(poId);
	const { isHandler, isPurchaseHead, canManagePO } = useFreightPoPermissions();
	const saveMutation = useSaveFreightPoMutation(freightRequestId, poId);

	useEffect(() => {
		if (poId) {
			containerRef.current?.scrollIntoView({
				behavior: 'smooth',
				block: 'start',
			});
		}
	}, [poId]);

	const [saveState, setSaveState] = useState({
		isDirty: false,
		isSaving: false,
	});

	const handleSaveStateChange = useCallback(
		(state: { isDirty: boolean; isSaving: boolean }) => {
			setSaveState(state);
		},
		[]
	);

	const handleSubmit = useCallback(
		(data: SaveFreightPoPayload) => {
			saveMutation.mutate(data);
		},
		[saveMutation]
	);

	if (isLoading) {
		return (
			<div className='relative h-24 py-8'>
				<GlobalLoading isAbsolute={false} />
			</div>
		);
	}

	if (!po) return null;

	const status = po.status as FreightPurchaseOrderStatusEnum;
	const isEditable =
		canManagePO &&
		(status === FreightPurchaseOrderStatusEnum.DRAFT ||
			status === FreightPurchaseOrderStatusEnum.RETURNED_BY_PH);

	return (
		<div ref={containerRef} className='space-y-4 scroll-mt-16'>
			<FreightPoFlowTracker
				po={po}
				freightRequestId={freightRequestId}
				isHandler={isHandler}
				isPurchaseHead={isPurchaseHead}
				onCancelled={onCancelled}
				showSave={isEditable}
				isSaving={saveMutation.isPending}
				isDirty={saveState.isDirty}
			/>
			<FreightPoForm
				key={po.updatedAt?.toString()}
				po={po}
				readOnly={!isEditable}
				onSaveStateChange={handleSaveStateChange}
				onSubmit={handleSubmit}
				isSaving={saveMutation.isPending}
			/>
		</div>
	);
}

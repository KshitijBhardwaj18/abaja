'use client';

import { POStatusEnum } from '@repo/enums';
import type { RequisitionType } from '@repo/types';
import { useCallback, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { usePOPermissions } from '@/hooks/usePOPermissions';
import { usePurchaseOrderQuery } from '@/queries';
import { PoForm } from './form/po-form';
import { PoPreview } from './form/po-preview';
import { PoFlowTracker } from './po-flow-tracker';
import { PoViewToggle } from './po-view-toggle';

interface PoDetailsComponentProps {
	poId: string;
	requisition: RequisitionType;
	onDeleted?: () => void;
}

export function PoDetailsComponent({
	poId,
	requisition,
	onDeleted,
}: PoDetailsComponentProps) {
	const { isHandler, isPurchaseHead, canManagePO } =
		usePOPermissions(requisition);

	const [view, setView] = useState<'edit' | 'view'>('edit');
	const [saveState, setSaveState] = useState({
		isDirty: false,
		isSaving: false,
	});

	const { data: purchaseOrder, isPending } = usePurchaseOrderQuery(poId);

	const handleSaveStateChange = useCallback(
		(state: { isDirty: boolean; isSaving: boolean }) => {
			setSaveState(state);
		},
		[]
	);

	if (isPending) return <GlobalLoading isAbsolute={false} />;
	if (!purchaseOrder) return null;

	const status = purchaseOrder.status as POStatusEnum;
	const isEditable =
		status !== POStatusEnum.ACKNOWLEDGED && status !== POStatusEnum.SENT;
	const showSave = isEditable && canManagePO && view === 'edit';

	return (
		<div>
			<PoFlowTracker
				poId={poId}
				po={purchaseOrder}
				vendorName={purchaseOrder.toSupplier ?? ''}
				status={status}
				returnReason={purchaseOrder.returnReason ?? undefined}
				isHandler={isHandler}
				isPurchaseHead={isPurchaseHead}
				onDeleted={onDeleted}
				showSave={showSave}
				isSaving={saveState.isSaving}
				isDirty={saveState.isDirty}
			/>
			<PoViewToggle view={view} setView={setView} />
			{view === 'edit' ? (
				<PoForm
					po={purchaseOrder}
					readOnly={!isEditable || !canManagePO}
					onSaveStateChange={handleSaveStateChange}
				/>
			) : (
				<PoPreview po={purchaseOrder} />
			)}
		</div>
	);
}

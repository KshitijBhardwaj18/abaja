'use client';

import { POStatusEnum } from '@repo/enums';
import type {
	CreatePurchaseOrderInput,
	PurchaseOrderType,
	RequisitionType,
} from '@repo/types';
import { useCallback, useMemo, useState } from 'react';
import GlobalLoading from '@/app/loading';
import { UnsavedChangesGuard } from '@/components/general/UnsavedChangesGuard';
import { usePOPermissions } from '@/hooks/usePOPermissions';
import { usePurchaseOrderQuery } from '@/queries';
import { PoForm } from './form/po-form';
import { PoPreview } from './form/po-preview';
import { PoFlowTracker } from './po-flow-tracker';
import { PoViewToggle } from './po-view-toggle';

// Overlays the simple text/scalar fields a user actually edits in PoForm
// onto the server-fetched PO, so switching to Preview shows unsaved edits
// instead of stale last-saved data. Line items/charges and relational
// display data (org letterheads, uom labels) are left untouched here -
// those involve Decimal/relation shapes the flat form values can't safely
// stand in for, and aren't what was reported as out of sync.
function mergeLiveValuesIntoPreview(
	po: PurchaseOrderType,
	live: CreatePurchaseOrderInput | null
): PurchaseOrderType {
	if (!live) return po;
	return {
		...po,
		poDate: live.poDate ? new Date(live.poDate) : po.poDate,
		isoDocumentRef: live.isoDocumentRef || null,
		deliveryRequiredBy: live.deliveryRequiredBy
			? new Date(live.deliveryRequiredBy)
			: null,
		currency: live.currency,
		toSupplier: live.toSupplier || null,
		toSupplierAddress: live.toSupplierAddress || null,
		correspondenceOrgName: live.correspondenceOrgName || null,
		correspondenceAddress: live.correspondenceAddress || null,
		deliveryTo: live.deliveryTo || null,
		subject: live.subject || null,
		modeOfTransport:
			(live.modeOfTransport as PurchaseOrderType['modeOfTransport']) || null,
		deliveryTerms: live.deliveryTerms || null,
		inspectionTerms: live.inspectionTerms || null,
		paymentTerms: live.paymentTerms || null,
		confirmationWriteup: live.confirmationWriteup || null,
		termsAndConditions: live.termsAndConditions ?? po.termsAndConditions,
		documentsRequired: live.documentsRequired ?? po.documentsRequired,
	};
}

interface PoDetailsComponentProps {
	poId: string;
	requisition: RequisitionType;
	onDeleted?: () => void;
	// True when the parent requisition is cancelled - freezes this PO into
	// read-only history instead of hiding it, same principle as the
	// Sourcing/Quote Comparison tabs.
	isReadOnly?: boolean;
}

export function PoDetailsComponent({
	poId,
	requisition,
	onDeleted,
	isReadOnly: forceReadOnly = false,
}: PoDetailsComponentProps) {
	const {
		isHandler: isHandlerRaw,
		isPurchaseHead: isPurchaseHeadRaw,
		canManagePO: canManagePORaw,
	} = usePOPermissions(requisition);

	const [view, setView] = useState<'edit' | 'view'>('edit');
	const [saveState, setSaveState] = useState({
		isDirty: false,
		isSaving: false,
	});
	const [liveValues, setLiveValues] = useState<CreatePurchaseOrderInput | null>(
		null
	);
	// Resetting liveValues when poId changes is state adjustment, not a side
	// effect - doing it during render (React's documented pattern for this)
	// avoids the extra render+effect round trip a useEffect would need, and
	// there's no dependency array for exhaustive-deps to misjudge.
	const [lastPoId, setLastPoId] = useState(poId);
	if (poId !== lastPoId) {
		setLastPoId(poId);
		setLiveValues(null);
	}

	const { data: purchaseOrder, isPending } = usePurchaseOrderQuery(poId);

	const handleSaveStateChange = useCallback(
		(state: { isDirty: boolean; isSaving: boolean }) => {
			setSaveState(state);
		},
		[]
	);

	const previewPo = useMemo(
		() =>
			purchaseOrder
				? mergeLiveValuesIntoPreview(purchaseOrder, liveValues)
				: purchaseOrder,
		[purchaseOrder, liveValues]
	);

	if (isPending) return <GlobalLoading isAbsolute={false} />;
	if (!purchaseOrder) return null;

	const status = purchaseOrder.status as POStatusEnum;
	// A cancelled PO (its own status, not just a cancelled parent requisition)
	// is frozen read-only history too - no action buttons, no editing.
	const isPoCancelled = status === POStatusEnum.CANCELLED;
	const isHandler = isHandlerRaw && !forceReadOnly && !isPoCancelled;
	const isPurchaseHead = isPurchaseHeadRaw && !forceReadOnly && !isPoCancelled;
	const canManagePO = canManagePORaw && !forceReadOnly && !isPoCancelled;
	const isEditable =
		!forceReadOnly &&
		status !== POStatusEnum.ACKNOWLEDGED &&
		status !== POStatusEnum.SENT &&
		status !== POStatusEnum.CANCELLED;
	const showSave = isEditable && canManagePO && view === 'edit';

	return (
		<div>
			<UnsavedChangesGuard when={saveState.isDirty} />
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
					onValuesChange={setLiveValues}
				/>
			) : (
				<PoPreview po={previewPo ?? purchaseOrder} />
			)}
		</div>
	);
}

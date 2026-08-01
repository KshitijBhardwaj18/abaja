import type { RequisitionLineType, RequisitionType } from '@repo/types';

interface RequisitionPermissions {
	isApprover: boolean;
	isRequester: boolean;
	hasActions: boolean;
	canReassignHandlers: boolean;
	canViewApprovalNotes: boolean;
}

export function getRequisitionPermissions(
	requisition: RequisitionType,
	userId?: string
): RequisitionPermissions {
	const isApprover =
		(requisition.status === 'PENDING_FM' &&
			requisition.factoryManagerId === userId) ||
		(requisition.status === 'PENDING_PH' &&
			requisition.purchaseHeadId === userId);

	const isRequester =
		requisition.requestedById === userId &&
		['PENDING_FM', 'PENDING_PH', 'NEEDS_REVISION'].includes(requisition.status);

	const hasActions = isApprover || isRequester;

	// Only the Purchase Head or the requisition's default Procurement Handler
	// can reassign - a line-level handler who was just handed a specific item
	// isn't allowed to hand it off again to someone else.
	const canReassignHandlers =
		(requisition.purchaseHeadId === userId ||
			requisition.procurementHandlerId === userId) &&
		['SOURCING', 'COMPARISON', 'ORDERED'].includes(requisition.status);

	// Approval notes (e.g. the Purchase Head's note when routing to
	// procurement) are internal to procurement - the requester and factory
	// manager should see the decision but not the note text.
	const canViewApprovalNotes =
		requisition.purchaseHeadId === userId ||
		requisition.procurementHandlerId === userId ||
		(requisition.lines ?? []).some((line) => line.handler?.id === userId);

	return {
		isApprover,
		isRequester,
		hasActions,
		canReassignHandlers,
		canViewApprovalNotes,
	};
}

// Deleting a line is allowed for the Purchase Head, the Factory Manager, the
// default/assigned Procurement Handler, the line's own handler, or the
// Requester - regardless of what stage the requisition is at - up until that
// line's PO has actually been sent to the supplier (backend re-validates
// this too).
export function canCancelLine(
	requisition: RequisitionType,
	line: RequisitionLineType,
	userId?: string
): boolean {
	if (!userId) return false;
	if (line.status === 'CANCELLED') return false;

	const poStatus = line.poline?.purchaseOrder?.status;
	if (poStatus === 'SENT' || poStatus === 'ACKNOWLEDGED') return false;

	return (
		requisition.requestedById === userId ||
		requisition.purchaseHeadId === userId ||
		requisition.factoryManagerId === userId ||
		requisition.procurementHandlerId === userId ||
		line.handler?.id === userId
	);
}

import type { RequisitionType } from '@repo/types';

interface RequisitionPermissions {
	isApprover: boolean;
	isRequester: boolean;
	hasActions: boolean;
	canReassignHandlers: boolean;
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

	const isOwnHandler = (requisition.lines ?? []).some(
		(line) => line.handler?.id === userId
	);

	const canReassignHandlers =
		(requisition.purchaseHeadId === userId ||
			requisition.procurementHandlerId === userId ||
			isOwnHandler) &&
		['SOURCING', 'COMPARISON', 'ORDERED'].includes(requisition.status);

	return {
		isApprover,
		isRequester,
		hasActions,
		canReassignHandlers,
	};
}

import type { RequisitionType } from '@repo/types';

interface RequisitionPermissions {
	isApprover: boolean;
	isRequester: boolean;
	hasActions: boolean;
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
		['DRAFT', 'PENDING_FM', 'PENDING_PH', 'NEEDS_REVISION'].includes(
			requisition.status
		);

	const hasActions = isApprover || isRequester;

	return {
		isApprover,
		isRequester,
		hasActions,
	};
}

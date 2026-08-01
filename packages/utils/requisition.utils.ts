import { RequisitionStatusEnum } from '@repo/enums';

export const getRequisitionStatusLabel = (status: RequisitionStatusEnum) => {
	switch (status) {
		case RequisitionStatusEnum.PENDING_FM:
			return 'Awaiting Factory Manager';
		case RequisitionStatusEnum.PENDING_PH:
			return 'Awaiting Purchase Head';
		case RequisitionStatusEnum.SOURCING:
			return 'In progress';
		case RequisitionStatusEnum.COMPARISON:
			return 'Comparing quotes';
		case RequisitionStatusEnum.ORDERED:
			return 'PO issued';
		case RequisitionStatusEnum.CLOSED:
			return 'Closed';
		case RequisitionStatusEnum.REJECTED:
			return 'Rejected';
		case RequisitionStatusEnum.NEEDS_REVISION:
			return 'Returned for revision';
		case RequisitionStatusEnum.WITHDRAWN:
			return 'Withdrawn';
		case RequisitionStatusEnum.CANCELLED:
			return 'Cancelled';
		default:
			return status;
	}
};

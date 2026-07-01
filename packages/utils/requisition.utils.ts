import { RequisitionStatusEnum } from '@repo/enums';

export const getRequisitionStatusLabel = (status: RequisitionStatusEnum) => {
	switch (status) {
		case RequisitionStatusEnum.DRAFT:
			return 'Draft';
		case RequisitionStatusEnum.PENDING_FM:
			return 'Pending approval (FM)';
		case RequisitionStatusEnum.PENDING_PH:
			return 'Pending approval (PH)';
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
		default:
			return status;
	}
};

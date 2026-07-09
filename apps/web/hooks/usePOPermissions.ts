'use client';

import { DesignationNameEnum } from '@repo/enums';
import type { RequisitionType } from '@repo/types';
import { useAuth } from '@/contexts/AuthContext';

export function usePOPermissions(requisition?: RequisitionType) {
	const user = useAuth();
	const designation = user?.designation?.name;

	const isHandler =
		designation === DesignationNameEnum.PROCUREMENT_HANDLER &&
		(requisition
			? requisition.procurementHandlerId === user?.id ||
				(requisition.lines ?? []).some((l) => l.handler?.id === user?.id)
			: true);

	const isPurchaseHead = designation === DesignationNameEnum.PURCHASE_HEAD;

	const canManagePO = isHandler || isPurchaseHead;

	return {
		isHandler,
		isPurchaseHead,
		canManagePO,
	};
}

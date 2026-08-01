'use client';

import { DesignationNameEnum } from '@repo/enums';
import { useAuth } from '@/contexts/AuthContext';

export function useFreightPoPermissions() {
	const user = useAuth();
	const designation = user?.designation?.name;

	const isHandler = designation === DesignationNameEnum.PROCUREMENT_HANDLER;
	const isPurchaseHead = designation === DesignationNameEnum.PURCHASE_HEAD;
	const canManagePO = isHandler || isPurchaseHead;

	return { isHandler, isPurchaseHead, canManagePO };
}

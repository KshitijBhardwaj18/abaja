import type { ImportDocument } from '@repo/db';

export function deriveImportDocumentStatus(params: {
	isActive?: boolean;
	availableQty?: number | null;
	expiryDate?: Date | null;
	currentStatus?: ImportDocument['status'];
}): ImportDocument['status'] {
	const { isActive, availableQty, expiryDate, currentStatus } = params;

	if (isActive === false) return 'INACTIVE';
	if (availableQty !== undefined && availableQty !== null && availableQty === 0)
		return 'USED_UP';
	if (expiryDate && expiryDate < new Date()) return 'EXPIRED';
	if (currentStatus === 'INACTIVE') return 'INACTIVE';
	return 'ACTIVE';
}

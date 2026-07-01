import { PERMISSIONS } from '@repo/constants';

export const hasAnyPermission = (
	currentPermissions: string[],
	requiredPermissions: string
) => {
	if (currentPermissions.includes(PERMISSIONS.ALL.value)) {
		return true;
	}
	return currentPermissions.includes(requiredPermissions);
};

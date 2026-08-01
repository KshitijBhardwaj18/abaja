import type { PrismaService } from 'src/prisma/prisma.service';

// A user's effective permissions are the union of their role's permissions,
// any permissions granted directly to their user-role assignment, and their
// designation's permissions. This lookup was previously duplicated across
// PermissionsGuard, UsersService.me(), and BillingService - one shared place
// so a change to how permissions are resolved only needs to happen once.
export async function getUserWithEffectivePermissions(
	prisma: PrismaService,
	userId: string
) {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		include: {
			userRole: { include: { role: true } },
			designation: true,
		},
	});

	const permissions = new Set<string>();
	if (user) {
		const allPermissions = [
			...(user.userRole?.role.permissions ?? []),
			...(user.userRole?.permissions ?? []),
			...(user.designation?.permissions ?? []),
		];
		for (const permission of allPermissions) {
			permissions.add(permission);
		}
	}

	return { user, permissions };
}

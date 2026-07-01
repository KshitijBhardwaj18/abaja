// IMPORTANT:
// This script is used to seed all the roles and permissions.
// It is used to ensure that the roles and permissions are always up to date with the constants.

import { PERMISSIONS, ROLES } from '@repo/constants';
import { PrismaClient } from '../../generated/prisma';

type RoleConfig = {
	name: string;
	permissions: string[];
};

const ROLE_PERMISSIONS: Record<string, RoleConfig> = {
	[ROLES.SYSTEM_ADMIN]: {
		name: ROLES.SYSTEM_ADMIN,
		permissions: [PERMISSIONS.ALL.value],
	},
	[ROLES.USER]: {
		name: ROLES.USER,
		permissions: [],
	},
};

export async function seedRoles(prisma: PrismaClient): Promise<void> {
	console.log('📋 Seeding roles and permissions...');

	for (const roleConfig of Object.values(ROLE_PERMISSIONS)) {
		const existingRole = await prisma.role.findUnique({
			where: { name: roleConfig.name },
		});

		if (existingRole) {
			await prisma.role.update({
				where: { name: roleConfig.name },
				data: { permissions: roleConfig.permissions },
			});
			console.log(
				`  ✓ Updated role: ${roleConfig.name} with ${roleConfig.permissions.length} permissions`
			);
		} else {
			await prisma.role.create({
				data: {
					name: roleConfig.name,
					permissions: roleConfig.permissions,
				},
			});
			console.log(
				`  ✓ Created role: ${roleConfig.name} with ${roleConfig.permissions.length} permissions`
			);
		}
	}

	console.log('✅ Roles seeding completed!');
}

export const description = 'Seed roles and permissions from constants';

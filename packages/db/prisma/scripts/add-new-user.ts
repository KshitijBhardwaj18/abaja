// IMPORTANT:
// This script adds a new user with the specified role and designation.
// It looks up the role and designation by name to avoid hardcoded IDs.

import { PrismaClient } from '../../generated/prisma';

type UserConfig = {
	name: string;
	email: string;
	roleName: string;
	designationName: string;
};

const USERS: UserConfig[] = [
	{
		name: 'Kailash Rajput',
		email: 'kailash@heizen.work',
		roleName: 'SystemAdmin',
		designationName: 'PURCHASE_HEAD',
	},
	{
		name: 'Manasvi',
		email: 'manasvi@heizen.tech',
		roleName: 'SystemAdmin',
		designationName: 'PURCHASE_HEAD',
	},
	{
		name: 'Sourabh',
		email: 'sourabh@heizen.work',
		roleName: 'SystemAdmin',
		designationName: 'PURCHASE_HEAD',
	},
	{
		name: 'Vignesh',
		email: 'vignesh@heizen.tech',
		roleName: 'SystemAdmin',
		designationName: 'PURCHASE_HEAD',
	},
	{
		name: 'Ashutosh Mishra',
		email: 'ashutosh.mishra@heizen.tech',
		roleName: 'User',
		designationName: 'REQUESTER',
	},
];

export async function seedUsers(prisma: PrismaClient): Promise<void> {
	console.log('📋 Seeding users...');

	for (const userConfig of USERS) {
		const existingUser = await prisma.user.findUnique({
			where: { email: userConfig.email },
		});

		if (existingUser) {
			console.log(`  ✓ User already exists: ${userConfig.email} — skipping`);
			continue;
		}

		const role = await prisma.role.findUnique({
			where: { name: userConfig.roleName },
		});
		if (!role) {
			console.error(
				`  ✗ Role not found: ${userConfig.roleName} — run 'all-roles' script first`
			);
			continue;
		}

		const designation = await prisma.designation.findFirst({
			where: { name: userConfig.designationName },
		});
		if (!designation) {
			console.error(
				`  ✗ Designation not found: ${userConfig.designationName} — run 'all-designations' script first`
			);
			continue;
		}

		await prisma.user.create({
			data: {
				name: userConfig.name,
				email: userConfig.email,
				designationId: designation.id,
				userRole: {
					create: {
						roleId: role.id,
					},
				},
			},
		});
		console.log(
			`  ✓ Created user: ${userConfig.name} (${userConfig.email}) — role: ${userConfig.roleName}, designation: ${userConfig.designationName}`
		);
	}

	console.log('✅ Users seeding completed!');
}

export const description = 'Seed users with roles and designations';

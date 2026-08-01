import {
	ConflictException,
	Injectable,
	Logger,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common';
import { ROLES } from '@repo/constants';
import { Prisma, UserStatus, UserType } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';
import { sendMail, userInviteTemplate } from '@repo/mail';
import { AuthContextType, RoleType } from '@repo/types';
import { config } from 'src/common/env-config';
import { getUserWithEffectivePermissions } from 'src/common/permissions/resolve-effective-permissions';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateUserDto, UpdateUserDto } from '../dto/create-user.dto';
import { AllUsersQueryDto, UsersQueryDto } from '../dto/users-query.dto';

@Injectable()
export class UsersService {
	private readonly logger = new Logger(UsersService.name);

	constructor(private readonly prisma: PrismaService) {}

	async me(userId: string): Promise<AuthContextType> {
		const { user, permissions: effectivePermissions } =
			await getUserWithEffectivePermissions(this.prisma, userId);
		if (!user) {
			throw new UnauthorizedException('User is not added in the system.');
		}
		if (user.status === UserStatus.INACTIVE) {
			throw new UnauthorizedException(
				'User account is not active. Please contact administrator.'
			);
		}

		const roleName = user.userRole?.role.name;

		return {
			id: user.id,
			email: user.email,
			name: user.name,
			image: user.image,
			designation: user.designation,
			role: roleName as RoleType,
			permissions: Array.from(effectivePermissions),
		};
	}

	async getUsers(query: UsersQueryDto) {
		const where: Prisma.UserWhereInput = {
			userType: UserType.STAFF,
		};

		if (query.designationIds && query.designationIds.length > 0) {
			where.designationId = { in: query.designationIds };
		}

		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const [users, totalCount] = await Promise.all([
			this.prisma.user.findMany({
				where,
				skip,
				take: pageSize,
				include: {
					designation: true,
					userRole: { include: { role: true } },
					userOrganisations: {
						include: { organisation: true },
					},
				},
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.user.count({ where }),
		]);

		return { data: users, totalCount, page, limit: pageSize };
	}

	async getAllUsers(query: AllUsersQueryDto, currentUserId: string) {
		const where: Prisma.UserWhereInput = { status: UserStatus.ACTIVE };

		if (query.designation) {
			where.designation = { name: query.designation };
		}

		const currentUser = await this.prisma.user.findUnique({
			where: { id: currentUserId },
			include: { designation: true },
		});
		const canViewAllOrganisations =
			currentUser?.designation?.name === DesignationNameEnum.PURCHASE_HEAD ||
			currentUser?.designation?.name ===
				DesignationNameEnum.PROCUREMENT_HANDLER;

		if (query.organisationId && !canViewAllOrganisations) {
			where.userOrganisations = {
				some: { organisationId: query.organisationId },
			};
		}

		return this.prisma.user.findMany({
			where: where,
			select: {
				id: true,
				name: true,
				email: true,
				status: true,
				designation: {
					select: { id: true, name: true, level: true },
				},
			},
		});
	}

	async createUser(createUserDto: CreateUserDto) {
		const existingUser = await this.prisma.user.findUnique({
			where: { email: createUserDto.email },
		});
		if (existingUser) {
			throw new ConflictException('User already exists');
		}

		const designation = await this.prisma.designation.findUnique({
			where: { id: createUserDto.designationId },
		});
		if (!designation) {
			throw new NotFoundException('Designation not found');
		}

		if (designation.name === DesignationNameEnum.PURCHASE_HEAD) {
			const purchaseHead = await this.prisma.user.findFirst({
				where: {
					designation: {
						name: DesignationNameEnum.PURCHASE_HEAD,
					},
				},
			});
			if (purchaseHead) {
				throw new ConflictException(
					'Only one purchase head can be added to the system'
				);
			}
		}

		const user = await this.prisma.$transaction(async (tx) => {
			const created = await tx.user.create({
				data: {
					name: createUserDto.name,
					email: createUserDto.email,
					designationId: createUserDto.designationId,
					status: UserStatus.ACTIVE,
				},
				include: { designation: true },
			});

			const roleName = createUserDto.isSystemAdmin
				? ROLES.SYSTEM_ADMIN
				: ROLES.USER;

			const role = await tx.role.findUnique({
				where: { name: roleName },
				select: { id: true },
			});

			if (role) {
				await tx.userRole.create({
					data: {
						userId: created.id,
						roleId: role.id,
						permissions: createUserDto.permissions ?? [],
					},
				});
			}

			if (createUserDto.organisationIds?.length) {
				await tx.userOrganisation.createMany({
					data: createUserDto.organisationIds.map((orgId) => ({
						userId: created.id,
						organisationId: orgId,
					})),
				});
			}

			return created;
		});

		sendMail(config.mail, {
			to: user.email,
			subject: 'You are invited to join Albahja',
			html: userInviteTemplate({
				name: user.name,
				email: user.email,
				designation: user.designation?.name ?? '',
				portalUrl: `${config.urls.frontend}/login`,
			}),
		}).catch((err) => {
			this.logger.error(`Failed to send invite email to ${user.email}`, err);
		});

		return { message: 'User created successfully', userId: user.id };
	}

	async updateUser(userId: string, updateUserDto: UpdateUserDto) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: { userRole: true },
		});
		if (!user) {
			throw new NotFoundException('User not found');
		}

		if (updateUserDto.email && updateUserDto.email !== user.email) {
			const existing = await this.prisma.user.findUnique({
				where: { email: updateUserDto.email },
			});
			if (existing) {
				throw new ConflictException('A user with this email already exists');
			}
		}

		if (updateUserDto.designationId) {
			const designation = await this.prisma.designation.findUnique({
				where: { id: updateUserDto.designationId },
			});
			if (!designation) {
				throw new NotFoundException('Designation not found');
			}

			if (
				designation.name === DesignationNameEnum.PURCHASE_HEAD &&
				user.designationId !== updateUserDto.designationId
			) {
				const existingPH = await this.prisma.user.findFirst({
					where: {
						designation: { name: DesignationNameEnum.PURCHASE_HEAD },
						id: { not: userId },
					},
				});
				if (existingPH) {
					throw new ConflictException(
						'Only one purchase head can be added to the system'
					);
				}
			}
		}

		await this.prisma.$transaction(async (tx) => {
			await tx.user.update({
				where: { id: userId },
				data: {
					...(updateUserDto.name !== undefined && { name: updateUserDto.name }),
					...(updateUserDto.email !== undefined && {
						email: updateUserDto.email,
					}),
					...(updateUserDto.designationId !== undefined && {
						designationId: updateUserDto.designationId,
					}),
				},
			});

			if (updateUserDto.permissions !== undefined && user.userRole) {
				await tx.userRole.update({
					where: { id: user.userRole.id },
					data: { permissions: updateUserDto.permissions },
				});
			}

			if (updateUserDto.isSystemAdmin !== undefined && user.userRole) {
				const targetRoleName = updateUserDto.isSystemAdmin
					? ROLES.SYSTEM_ADMIN
					: ROLES.USER;
				const role = await tx.role.findUnique({
					where: { name: targetRoleName },
					select: { id: true },
				});
				if (role) {
					await tx.userRole.update({
						where: { id: user.userRole.id },
						data: { roleId: role.id },
					});
				}
			}

			if (updateUserDto.organisationIds !== undefined) {
				await tx.userOrganisation.deleteMany({
					where: { userId },
				});
				if (updateUserDto.organisationIds.length > 0) {
					await tx.userOrganisation.createMany({
						data: updateUserDto.organisationIds.map((orgId) => ({
							userId,
							organisationId: orgId,
						})),
					});
				}
			}
		});

		return { message: 'User updated successfully' };
	}

	async toggleUserStatus(userId: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
		});
		if (!user) {
			throw new NotFoundException('User not found');
		}

		const newStatus =
			user.status === UserStatus.ACTIVE
				? UserStatus.INACTIVE
				: UserStatus.ACTIVE;

		await this.prisma.user.update({
			where: { id: userId },
			data: { status: newStatus },
		});

		return {
			message: 'User status updated successfully',
			isActive: newStatus === UserStatus.ACTIVE,
		};
	}
}

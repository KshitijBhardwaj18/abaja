import {
	ConflictException,
	NotFoundException,
	UnauthorizedException,
} from '@nestjs/common';
import type { TestingModule } from '@nestjs/testing';
import { Test } from '@nestjs/testing';
import { UserStatus } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { UsersService } from '../services/users.service';

describe('UsersService', () => {
	let service: UsersService;

	const mockPrisma = {
		user: {
			findUnique: jest.fn(),
			findMany: jest.fn(),
			count: jest.fn(),
			create: jest.fn(),
			update: jest.fn(),
		},
		designation: {
			findUnique: jest.fn(),
		},
		role: {
			findUnique: jest.fn(),
		},
		userRole: {
			create: jest.fn(),
			update: jest.fn(),
		},
		$transaction: jest.fn(),
	};

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			providers: [
				UsersService,
				{ provide: PrismaService, useValue: mockPrisma },
			],
		}).compile();

		service = module.get<UsersService>(UsersService);
		jest.clearAllMocks();
	});

	it('should be defined', () => {
		expect(service).toBeDefined();
	});

	describe('me', () => {
		it('returns user context with permissions when user is active', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'user-1',
				email: 'kailash@test.com',
				name: 'Kailash',
				image: null,
				status: UserStatus.ACTIVE,
				userRole: {
					role: { name: 'SystemAdmin', permissions: ['all'] },
					permissions: ['extra.perm'],
				},
				designation: {
					id: 'des-1',
					name: 'Purchase Head',
					level: 'L1',
					permissions: ['des.perm'],
				},
			});

			const result = await service.me('user-1');

			expect(result.id).toBe('user-1');
			expect(result.role).toBe('SystemAdmin');
			expect(result.permissions).toEqual(
				expect.arrayContaining(['all', 'extra.perm', 'des.perm'])
			);
		});

		it('throws UnauthorizedException when user not found', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);
			await expect(service.me('nonexistent')).rejects.toThrow(
				UnauthorizedException
			);
		});

		it('throws UnauthorizedException when user is inactive', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'user-1',
				status: UserStatus.INACTIVE,
			});
			await expect(service.me('user-1')).rejects.toThrow(UnauthorizedException);
		});

		it('handles user with no userRole gracefully', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'user-1',
				email: 'test@test.com',
				name: 'Test',
				image: null,
				status: UserStatus.ACTIVE,
				userRole: null,
				designation: {
					id: 'des-1',
					name: 'Requester',
					level: 'L4',
					permissions: [],
				},
			});

			const result = await service.me('user-1');
			expect(result.permissions).toEqual([]);
			expect(result.role).toBeUndefined();
		});
	});

	describe('getUsers', () => {
		it('returns paginated users with default pagination', async () => {
			const users = [{ id: 'user-1', name: 'Test' }];
			mockPrisma.user.findMany.mockResolvedValue(users);
			mockPrisma.user.count.mockResolvedValue(1);

			const result = await service.getUsers({ page: 1, limit: 10 });

			expect(result).toEqual({
				data: users,
				totalCount: 1,
				page: 1,
				limit: 10,
			});
		});

		it('filters by designationIds when provided', async () => {
			mockPrisma.user.findMany.mockResolvedValue([]);
			mockPrisma.user.count.mockResolvedValue(0);

			await service.getUsers({
				designationIds: ['des-1'],
				page: 1,
				limit: 10,
			});

			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { designationId: { in: ['des-1'] } },
				})
			);
		});

		it('applies correct skip/take for page 2', async () => {
			mockPrisma.user.findMany.mockResolvedValue([]);
			mockPrisma.user.count.mockResolvedValue(25);

			const result = await service.getUsers({ page: 2, limit: 10 });

			expect(result.page).toBe(2);
			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 10, take: 10 })
			);
		});

		it('falls back to defaults for non-finite page/limit', async () => {
			mockPrisma.user.findMany.mockResolvedValue([]);
			mockPrisma.user.count.mockResolvedValue(0);

			const result = await service.getUsers({
				page: Number.NaN,
				limit: Number.NaN,
			});

			expect(result.page).toBe(1);
			expect(result.limit).toBe(10);
			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({ skip: 0, take: 10 })
			);
		});
	});

	describe('getAllUsers', () => {
		it('returns all active users', async () => {
			const users = [{ id: 'user-1', name: 'Test' }];
			mockPrisma.user.findMany.mockResolvedValue(users);
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'caller-1',
				designation: { name: 'REQUESTER' },
			});

			const result = await service.getAllUsers({}, 'caller-1');

			expect(result).toEqual(users);
			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { status: UserStatus.ACTIVE },
				})
			);
		});

		it('applies the organisationId filter for non-privileged callers', async () => {
			mockPrisma.user.findMany.mockResolvedValue([]);
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'caller-1',
				designation: { name: 'REQUESTER' },
			});

			await service.getAllUsers(
				{ designation: 'REQUESTER', organisationId: 'org-1' },
				'caller-1'
			);

			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: expect.objectContaining({
						userOrganisations: { some: { organisationId: 'org-1' } },
					}),
				})
			);
		});

		it('skips the organisationId filter when the caller is a Purchase Head', async () => {
			mockPrisma.user.findMany.mockResolvedValue([]);
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'caller-1',
				designation: { name: 'PURCHASE_HEAD' },
			});

			await service.getAllUsers(
				{ designation: 'REQUESTER', organisationId: 'org-1' },
				'caller-1'
			);

			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: {
						status: UserStatus.ACTIVE,
						designation: { name: 'REQUESTER' },
					},
				})
			);
		});

		it('skips the organisationId filter when the caller is a Procurement Handler', async () => {
			mockPrisma.user.findMany.mockResolvedValue([]);
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'caller-1',
				designation: { name: 'PROCUREMENT_HANDLER' },
			});

			await service.getAllUsers(
				{ designation: 'REQUESTER', organisationId: 'org-1' },
				'caller-1'
			);

			expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: {
						status: UserStatus.ACTIVE,
						designation: { name: 'REQUESTER' },
					},
				})
			);
		});
	});

	describe('createUser', () => {
		const dto = {
			name: 'New User',
			email: 'new@test.com',
			designationId: 'des-1',
		};

		it('creates a user successfully', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findUnique.mockResolvedValue({ id: 'des-1' });
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.user.create.mockResolvedValue({
				id: 'new-1',
				...dto,
				designation: {},
			});
			mockPrisma.role.findUnique.mockResolvedValue({ id: 'role-1' });

			const result = await service.createUser(dto);

			expect(result.message).toBe('User created successfully');
			expect(mockPrisma.userRole.create).toHaveBeenCalled();
		});

		it('creates a system admin user when isSystemAdmin is true', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findUnique.mockResolvedValue({ id: 'des-1' });
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.user.create.mockResolvedValue({
				id: 'new-1',
				...dto,
				designation: {},
			});
			mockPrisma.role.findUnique.mockResolvedValue({ id: 'admin-role' });

			await service.createUser({ ...dto, isSystemAdmin: true });

			expect(mockPrisma.role.findUnique).toHaveBeenCalledWith(
				expect.objectContaining({ where: { name: 'SystemAdmin' } })
			);
		});

		it('handles missing role gracefully (no userRole created)', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findUnique.mockResolvedValue({ id: 'des-1' });
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.user.create.mockResolvedValue({
				id: 'new-1',
				...dto,
				designation: {},
			});
			mockPrisma.role.findUnique.mockResolvedValue(null);

			const result = await service.createUser(dto);

			expect(result.message).toBe('User created successfully');
			expect(mockPrisma.userRole.create).not.toHaveBeenCalled();
		});

		it('passes permissions to userRole when provided', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findUnique.mockResolvedValue({ id: 'des-1' });
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.user.create.mockResolvedValue({
				id: 'new-1',
				...dto,
				designation: {},
			});
			mockPrisma.role.findUnique.mockResolvedValue({ id: 'role-1' });

			await service.createUser({ ...dto, permissions: ['users.view'] });

			expect(mockPrisma.userRole.create).toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({ permissions: ['users.view'] }),
				})
			);
		});

		it('throws ConflictException when user email already exists', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });

			await expect(service.createUser(dto)).rejects.toThrow(ConflictException);
		});

		it('throws NotFoundException when designation not found', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);
			mockPrisma.designation.findUnique.mockResolvedValue(null);

			await expect(service.createUser(dto)).rejects.toThrow(NotFoundException);
		});
	});

	describe('updateUser', () => {
		const existingUser = {
			id: 'user-1',
			name: 'Old Name',
			email: 'old@test.com',
			userRole: { id: 'ur-1', roleId: 'role-1' },
		};

		it('updates user name successfully', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));

			const result = await service.updateUser('user-1', { name: 'New Name' });

			expect(result.message).toBe('User updated successfully');
		});

		it('throws NotFoundException when user not found', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);

			await expect(
				service.updateUser('nonexistent', { name: 'X' })
			).rejects.toThrow(NotFoundException);
		});

		it('throws ConflictException when updating to an existing email', async () => {
			mockPrisma.user.findUnique
				.mockResolvedValueOnce(existingUser)
				.mockResolvedValueOnce({ id: 'other-user' });

			await expect(
				service.updateUser('user-1', { email: 'taken@test.com' })
			).rejects.toThrow(ConflictException);
		});

		it('allows updating to the same email', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));

			const result = await service.updateUser('user-1', {
				email: 'old@test.com',
			});

			expect(result.message).toBe('User updated successfully');
		});

		it('throws NotFoundException when designation not found on update', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.designation.findUnique.mockResolvedValue(null);

			await expect(
				service.updateUser('user-1', { designationId: 'bad-id' })
			).rejects.toThrow(NotFoundException);
		});

		it('validates designation exists when designationId is provided', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.designation.findUnique.mockResolvedValue({ id: 'des-2' });
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));

			await service.updateUser('user-1', { designationId: 'des-2' });

			expect(mockPrisma.designation.findUnique).toHaveBeenCalledWith({
				where: { id: 'des-2' },
			});
		});

		it('updates permissions when provided and userRole exists', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));

			await service.updateUser('user-1', { permissions: ['users.view'] });

			expect(mockPrisma.userRole.update).toHaveBeenCalledWith(
				expect.objectContaining({
					where: { id: 'ur-1' },
					data: { permissions: ['users.view'] },
				})
			);
		});

		it('skips permissions update when user has no userRole', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				...existingUser,
				userRole: null,
			});
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));

			await service.updateUser('user-1', { permissions: ['users.view'] });

			expect(mockPrisma.userRole.update).not.toHaveBeenCalled();
		});

		it('updates role when isSystemAdmin is changed', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.role.findUnique.mockResolvedValue({ id: 'admin-role' });

			await service.updateUser('user-1', { isSystemAdmin: true });

			expect(mockPrisma.role.findUnique).toHaveBeenCalledWith(
				expect.objectContaining({ where: { name: 'SystemAdmin' } })
			);
			expect(mockPrisma.userRole.update).toHaveBeenCalledWith(
				expect.objectContaining({
					data: { roleId: 'admin-role' },
				})
			);
		});

		it('sets User role when isSystemAdmin is false', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.role.findUnique.mockResolvedValue({ id: 'user-role' });

			await service.updateUser('user-1', { isSystemAdmin: false });

			expect(mockPrisma.role.findUnique).toHaveBeenCalledWith(
				expect.objectContaining({ where: { name: 'User' } })
			);
		});

		it('skips role update when role not found', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(existingUser);
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));
			mockPrisma.role.findUnique.mockResolvedValue(null);

			await service.updateUser('user-1', { isSystemAdmin: true });

			expect(mockPrisma.userRole.update).not.toHaveBeenCalledWith(
				expect.objectContaining({
					data: expect.objectContaining({ roleId: expect.anything() }),
				})
			);
		});

		it('skips isSystemAdmin update when user has no userRole', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				...existingUser,
				userRole: null,
			});
			mockPrisma.$transaction.mockImplementation((cb) => cb(mockPrisma));

			await service.updateUser('user-1', { isSystemAdmin: true });

			expect(mockPrisma.role.findUnique).not.toHaveBeenCalled();
		});
	});

	describe('toggleUserStatus', () => {
		it('deactivates an active user', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'user-1',
				status: UserStatus.ACTIVE,
			});

			const result = await service.toggleUserStatus('user-1');

			expect(result.message).toBe('User status updated successfully');
			expect(mockPrisma.user.update).toHaveBeenCalledWith({
				where: { id: 'user-1' },
				data: { status: UserStatus.INACTIVE },
			});
		});

		it('activates an inactive user', async () => {
			mockPrisma.user.findUnique.mockResolvedValue({
				id: 'user-1',
				status: UserStatus.INACTIVE,
			});

			await service.toggleUserStatus('user-1');

			expect(mockPrisma.user.update).toHaveBeenCalledWith({
				where: { id: 'user-1' },
				data: { status: UserStatus.ACTIVE },
			});
		});

		it('throws NotFoundException when user not found', async () => {
			mockPrisma.user.findUnique.mockResolvedValue(null);

			await expect(service.toggleUserStatus('nonexistent')).rejects.toThrow(
				NotFoundException
			);
		});
	});
});

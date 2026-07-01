import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable,
	UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS } from '@repo/constants';
import { PermissionType } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthUser } from '../auth';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
	constructor(
		private readonly reflector: Reflector,
		private readonly prisma: PrismaService
	) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const requiredPermission: PermissionType = this.reflector.get(
			PERMISSIONS_KEY,
			context.getHandler()
		);
		// No permission required → public or auth-only endpoint
		if (!requiredPermission) {
			return true;
		}

		const req = context.switchToHttp().getRequest();
		const user = req.user as AuthUser;

		if (!user) {
			throw new UnauthorizedException('User not authenticated');
		}

		const dbUser = await this.prisma.user.findUnique({
			where: {
				id: user.id,
			},
			include: {
				userRole: {
					include: {
						role: true,
					},
				},
				designation: true,
			},
		});

		if (!dbUser) {
			throw new UnauthorizedException('User not found');
		}

		const effectivePermissions = new Set();

		const allPermissions = [
			...(dbUser.userRole?.role.permissions ?? []),
			...(dbUser.userRole?.permissions ?? []),
			...(dbUser.designation?.permissions ?? []),
		];

		for (const permission of allPermissions) {
			effectivePermissions.add(permission);
		}

		// If the user has the ALL permission, they have all permissions
		if (effectivePermissions.has(PERMISSIONS.ALL.value)) {
			return true;
		}

		if (effectivePermissions.size === 0) {
			throw new ForbiddenException('User has no roles');
		}

		if (!effectivePermissions.has(requiredPermission.value)) {
			throw new ForbiddenException(
				`Insufficient permissions. Required: ${requiredPermission.value}`
			);
		}

		return true;
	}
}

import {
	BadRequestException,
	type CanActivate,
	type ExecutionContext,
	Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@thallesp/nestjs-better-auth';
import { authStaff, authSupplier } from '../auth';

const AUTH_PORTAL_HEADER = 'x-auth-portal';
const PORTAL_STAFF = 'staff';
const PORTAL_SUPPLIER = 'supplier';

const STAFF_COOKIE = 'staff.session_token';
const SUPPLIER_COOKIE = 'supplier.session_token';

function hasSessionCookie(
	cookieHeader: string | undefined,
	base: string
): boolean {
	if (!cookieHeader) return false;
	const escaped = base.replace(/\./g, '\\.');
	const pattern = new RegExp(`(?:^|;\\s*)(?:__Secure-)?${escaped}=`);
	return pattern.test(cookieHeader);
}

@Injectable()
export class PortalAuthGuard implements CanActivate {
	private readonly staffGuard: AuthGuard;
	private readonly supplierGuard: AuthGuard;

	constructor(reflector: Reflector) {
		this.staffGuard = new AuthGuard(reflector, { auth: authStaff });
		this.supplierGuard = new AuthGuard(reflector, { auth: authSupplier });
	}

	canActivate(context: ExecutionContext) {
		const request = context.switchToHttp().getRequest<{
			headers: Record<string, string | string[] | undefined>;
		}>();

		const cookieHeader = Array.isArray(request.headers.cookie)
			? request.headers.cookie[0]
			: request.headers.cookie;
		const hasStaff = hasSessionCookie(cookieHeader, STAFF_COOKIE);
		const hasSupplier = hasSessionCookie(cookieHeader, SUPPLIER_COOKIE);

		if (hasStaff && !hasSupplier) return this.staffGuard.canActivate(context);
		if (hasSupplier && !hasStaff)
			return this.supplierGuard.canActivate(context);

		const rawHint = request.headers[AUTH_PORTAL_HEADER];
		const rawValue = Array.isArray(rawHint) ? rawHint[0] : rawHint;
		const portalHint =
			typeof rawValue === 'string' ? rawValue.trim().toLowerCase() : '';

		if (hasStaff && hasSupplier) {
			if (portalHint === PORTAL_STAFF)
				return this.staffGuard.canActivate(context);
			if (portalHint === PORTAL_SUPPLIER)
				return this.supplierGuard.canActivate(context);
			throw new BadRequestException({
				message: `Both staff and supplier sessions are present. Set ${AUTH_PORTAL_HEADER} to "${PORTAL_STAFF}" or "${PORTAL_SUPPLIER}".`,
				code: 'AUTH_PORTAL_AMBIGUOUS',
			});
		}

		if (portalHint === PORTAL_SUPPLIER)
			return this.supplierGuard.canActivate(context);
		return this.staffGuard.canActivate(context);
	}
}

'use client';
import { ROLES } from '@repo/constants';
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Unauthorized from './Unauthorized';

interface RoleWrapperProps {
	children: React.ReactNode;
	roles?: string[];
	permissions?: string[];
	showUnauthorized?: boolean;
}

const RoleWrapper = ({
	children,
	roles,
	permissions,
	showUnauthorized = false,
}: RoleWrapperProps) => {
	const user = useAuth();
	const userPermissions = user?.permissions;
	const isSystemAdmin = user?.role === ROLES.SYSTEM_ADMIN;

	if (isSystemAdmin) {
		return <>{children}</>;
	}

	if (roles && !roles.includes(user.role)) {
		if (showUnauthorized) {
			return <Unauthorized />;
		}
		return null;
	}

	if (
		permissions &&
		!userPermissions?.some((permission) => permissions.includes(permission))
	) {
		if (showUnauthorized) {
			return <Unauthorized />;
		}
		return null;
	}
	return <>{children}</>;
};

export default RoleWrapper;

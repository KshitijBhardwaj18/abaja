'use client';
import { ROLES } from '@repo/constants';
import React, { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRedirect } from '@/hooks/useRedirect';

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
	const user = useAuth();
	const { redirectToHome } = useRedirect();
	const isAdmin = user?.role === ROLES.SYSTEM_ADMIN;

	useEffect(() => {
		if (!isAdmin) {
			redirectToHome();
		}
	}, [isAdmin, redirectToHome]);

	if (!isAdmin) {
		return null;
	}

	return <>{children}</>;
};

export default AdminLayout;

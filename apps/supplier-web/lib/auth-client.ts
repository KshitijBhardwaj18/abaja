import { inferAdditionalFields } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import { envConfig } from '@/config/env.config';

export const {
	useSession,
	signIn,
	signOut,
	getSession,
	requestPasswordReset,
	resetPassword,
} = createAuthClient({
	baseURL: typeof window === 'undefined' ? envConfig.betterAuthUrl : '',
	basePath: '/api/supplier-auth',
	fetchOptions: {
		credentials: 'include' as RequestCredentials,
	},
	plugins: [inferAdditionalFields({ user: {} })],
});

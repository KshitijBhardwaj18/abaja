import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, UserStatus } from '@repo/db';
import {
	emailOtpTemplate,
	sendMail,
	supplierOnboardingTemplate,
} from '@repo/mail';
import {
	APIError,
	type Auth,
	type BetterAuthOptions,
	betterAuth,
} from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware } from 'better-auth/api';
import { emailOTP } from 'better-auth/plugins';
import { config } from './env-config';

const adapter = new PrismaPg({
	connectionString: config.urls.db,
	ssl: {
		rejectUnauthorized: false,
	},
});

const prismaClient = new PrismaClient({
	adapter,
});

const isProduction = config.environment === 'production';

function createBaseOptions({
	basePath,
	cookiePrefix,
}: {
	basePath: string;
	cookiePrefix: string;
}): BetterAuthOptions {
	return {
		database: prismaAdapter(prismaClient, {
			provider: 'postgresql',
		}),
		onAPIError: {
			errorURL: `${config.urls.frontend}/login`,
		},
		trustedOrigins: config.urls.cors,
		basePath,
		secret: config.betterAuthSecret,
		baseURL: config.betterAuthUrl,
		experimental: {
			joins: true,
		},
		advanced: {
			database: {
				generateId: false,
			},
			cookiePrefix,
			defaultCookieAttributes: {
				sameSite: 'None',
				secure: true,
			},
		},
	};
}

async function assertUserOfType(
	email: string | undefined,
	userType: 'STAFF' | 'SUPPLIER'
) {
	if (!email) return;
	const user = await prismaClient.user.findUnique({
		where: { email },
		select: { userType: true, status: true },
	});
	if (!user || user.userType !== userType) {
		throw new APIError('UNAUTHORIZED', {
			message: 'User is not added in the system.',
		});
	}
	if (user.status === UserStatus.INACTIVE) {
		throw new APIError('UNAUTHORIZED', {
			message:
				'This account has been deactivated. Please contact your administrator.',
		});
	}
}

const staffAuth = betterAuth({
	...createBaseOptions({ basePath: '/api/auth', cookiePrefix: 'staff' }),
	plugins: [
		emailOTP({
			otpLength: 6,
			expiresIn: 10 * 60,
			allowedAttempts: 3,
			disableSignUp: true,
			...(!isProduction && {
				generateOTP: () => '123456',
			}),
			async sendVerificationOTP({ email, otp, type }) {
				if (type === 'sign-in') {
					if (isProduction) {
						sendMail(config.mail, {
							to: email,
							subject: 'Albahja - One-Time Password (OTP)',
							html: emailOtpTemplate({ otp }),
						});
					} else {
						console.log(`OTP: ${otp} for email: ${email}`);
					}
				}
			},
		}),
	],
	databaseHooks: {
		user: {
			create: {
				before: async (user) => {
					const dbUser = await prismaClient.user.findUnique({
						where: {
							email: user.email,
						},
					});
					if (!dbUser) {
						throw new APIError('UNAUTHORIZED', {
							message: 'User is not added in the system.',
						});
					}
					user.id = dbUser.id;
					return {
						data: {
							...user,
							id: dbUser.id,
						},
					};
				},
			},
		},
	},
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			// Guard both the send-OTP and verify-OTP endpoints
			if (
				ctx.path !== '/email-otp/send-verification-otp' &&
				ctx.path !== '/sign-in/email-otp'
			)
				return;

			const body = ctx.body as { email?: string } | undefined;
			await assertUserOfType(body?.email, 'STAFF');
		}),
	},
});

const supplierAuth = betterAuth({
	...createBaseOptions({
		basePath: '/api/supplier-auth',
		cookiePrefix: 'supplier',
	}),
	emailAndPassword: {
		enabled: true,
		disableSignUp: true,
		resetPasswordTokenExpiresIn: 60 * 60 * 72,
		sendResetPassword: async ({ user, url }) => {
			// if (isProduction) {
			sendMail(config.mail, {
				to: user.email,
				subject: 'Set up your Albahja supplier account password',
				html: supplierOnboardingTemplate({ url }),
			});
			// } else {
			// 	console.log(`Supplier set-password link for ${user.email}: ${url}`);
			// }
		},
	},
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			if (
				ctx.path !== '/sign-in/email' &&
				ctx.path !== '/request-password-reset'
			)
				return;

			const body = ctx.body as { email?: string } | undefined;
			await assertUserOfType(body?.email, 'SUPPLIER');
		}),
	},
});

export const authStaff = staffAuth as unknown as Auth;
export const authSupplier = supplierAuth as unknown as Auth;

export async function sendSupplierInvite(email: string) {
	await supplierAuth.api.requestPasswordReset({
		body: {
			email,
			redirectTo: `${config.urls.supplierFrontend}/onboarding/set-password`,
		},
	});
}

export type AuthSession = typeof staffAuth.$Infer.Session.session;
export type AuthUser = typeof staffAuth.$Infer.Session.user;

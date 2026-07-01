import { z } from 'zod';
import { EmailSchema } from './common.schema';

export const OtpSchema = z.object({
	otp: z
		.string()
		.min(1, 'OTP is required')
		.length(6, 'OTP must be 6 digits')
		.regex(/^\d+$/, 'OTP must be a number'),
});

export const LoginEmailSchema = z.object({
	email: EmailSchema,
});

export const SupplierLoginSchema = z.object({
	email: EmailSchema,
	password: z.string().min(1, 'Password is required'),
});

export const SetPasswordSchema = z
	.object({
		password: z.string().min(8, 'Password must be at least 8 characters'),
		confirmPassword: z.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: 'Passwords do not match',
		path: ['confirmPassword'],
	});

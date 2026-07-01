'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { SetPasswordSchema } from '@repo/schemas';
import type { SetPasswordInput } from '@repo/types';
import { Button } from '@repo/ui/components/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@repo/ui/components/card';
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import LoadingButton from '@/components/general/LoadingButton';
import { resetPassword } from '@/lib/auth-client';

export default function SetPasswordForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get('token');
	const error = searchParams.get('error');
	const [isLoading, setIsLoading] = useState(false);

	const form = useForm<SetPasswordInput>({
		resolver: zodResolver(SetPasswordSchema),
		defaultValues: { password: '', confirmPassword: '' },
	});

	const handleSubmit = async (data: SetPasswordInput) => {
		if (!token) return;
		setIsLoading(true);
		const { error: resetError } = await resetPassword({
			newPassword: data.password,
			token,
		});
		setIsLoading(false);

		if (resetError) {
			toast.error(resetError.message ?? 'Could not set your password.', {
				duration: 8000,
			});
			return;
		}

		toast.success('Password set. Please log in.');
		router.push('/login');
	};

	if (error || !token) {
		return (
			<Card className='mx-auto w-full max-w-lg'>
				<CardHeader>
					<CardTitle className='mt-4 text-center text-2xl'>
						Link no longer valid
					</CardTitle>
					<CardDescription className='text-center'>
						This onboarding link has expired or has already been used. If you
						already set a password, log in below. Otherwise ask your contact to
						resend the invite.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Button className='w-full' onClick={() => router.push('/login')}>
						Go to login
					</Button>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className='mx-auto w-full max-w-lg'>
			<CardHeader>
				<CardTitle className='mt-4 text-center text-2xl'>
					Set your password
				</CardTitle>
				<CardDescription className='text-center'>
					Choose a password to finish setting up your supplier account
				</CardDescription>
			</CardHeader>

			<CardContent>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(handleSubmit)}
						className='flex flex-col gap-6'
					>
						<FormField
							control={form.control}
							name='password'
							render={({ field }) => (
								<FormItem>
									<FormLabel>New password</FormLabel>
									<FormControl>
										<Input type='password' placeholder='••••••••' {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name='confirmPassword'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Confirm password</FormLabel>
									<FormControl>
										<Input type='password' placeholder='••••••••' {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<LoadingButton
							type='submit'
							className='w-full'
							disabled={form.formState.isSubmitting || isLoading}
							isLoading={isLoading}
						>
							Set password
						</LoadingButton>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}

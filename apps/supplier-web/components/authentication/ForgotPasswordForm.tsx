'use client';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import LoadingButton from '@/components/general/LoadingButton';
import { requestPasswordReset } from '@/lib/auth-client';

const ForgotPasswordSchema = z.object({
	email: z.string().email('Enter a valid email'),
});
type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

export default function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
	const [isLoading, setIsLoading] = useState(false);
	const [sent, setSent] = useState(false);

	const form = useForm<ForgotPasswordInput>({
		resolver: zodResolver(ForgotPasswordSchema),
		defaultValues: { email: '' },
	});

	const handleSubmit = async (data: ForgotPasswordInput) => {
		setIsLoading(true);
		const { error } = await requestPasswordReset({
			email: data.email,
			redirectTo: `${window.location.origin}/onboarding/set-password`,
		});
		setIsLoading(false);

		if (error) {
			toast.error(error.message ?? 'Could not send the reset link.', {
				duration: 8000,
			});
			return;
		}
		setSent(true);
	};

	if (sent) {
		return (
			<Card className='mx-auto w-full max-w-lg'>
				<CardHeader>
					<CardTitle className='mt-4 text-center text-2xl'>
						Check your email
					</CardTitle>
					<CardDescription className='text-center'>
						If an account exists for that email, we’ve sent a link to reset your
						password.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<Button variant='outline' className='w-full' onClick={onBack}>
						Back to login
					</Button>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className='mx-auto w-full max-w-lg'>
			<CardHeader>
				<CardTitle className='mt-4 text-center text-2xl'>
					Forgot your password?
				</CardTitle>
				<CardDescription className='text-center'>
					Enter your email and we’ll send you a link to reset it.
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
							name='email'
							render={({ field }) => (
								<FormItem>
									<FormLabel>Email</FormLabel>
									<FormControl>
										<Input
											type='email'
											placeholder='you@supplier.com'
											{...field}
										/>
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
							Send reset link
						</LoadingButton>
						<Button
							type='button'
							variant='ghost'
							className='w-full'
							onClick={onBack}
						>
							Back to login
						</Button>
					</form>
				</Form>
			</CardContent>
		</Card>
	);
}

'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { SupplierLoginSchema } from '@repo/schemas';
import type { SupplierLoginInput } from '@repo/types';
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
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import ForgotPasswordForm from '@/components/authentication/ForgotPasswordForm';
import LoadingButton from '@/components/general/LoadingButton';
import { signIn } from '@/lib/auth-client';

export default function LoginForm() {
	const router = useRouter();
	const [isLoading, setIsLoading] = useState(false);
	const [view, setView] = useState<'login' | 'forgot'>('login');

	const form = useForm<SupplierLoginInput>({
		resolver: zodResolver(SupplierLoginSchema),
		defaultValues: { email: '', password: '' },
	});

	const handleLogin = async (data: SupplierLoginInput) => {
		setIsLoading(true);
		const { error } = await signIn.email({
			email: data.email,
			password: data.password,
		});
		setIsLoading(false);

		if (error) {
			toast.error(error.message ?? 'Invalid email or password.', {
				duration: 8000,
			});
			return;
		}

		toast.success('Login successful');
		router.push('/');
	};

	return (
		<div className='from-background via-background to-muted/20 flex min-h-screen w-full items-center justify-center bg-linear-to-br p-4'>
			{view === 'forgot' ? (
				<ForgotPasswordForm onBack={() => setView('login')} />
			) : (
				<Card className='mx-auto w-full max-w-lg'>
					<CardHeader>
						<CardTitle className='mt-4 text-center text-2xl'>
							Albahja Supplier Portal
						</CardTitle>
						<CardDescription className='text-center'>
							Log in with your email and password
						</CardDescription>
					</CardHeader>

					<CardContent>
						<Form {...form}>
							<form
								onSubmit={form.handleSubmit(handleLogin)}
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
								<FormField
									control={form.control}
									name='password'
									render={({ field }) => (
										<FormItem>
											<FormLabel>Password</FormLabel>
											<FormControl>
												<Input
													type='password'
													placeholder='••••••••'
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<div className='-mt-2 flex justify-end'>
									<button
										type='button'
										onClick={() => setView('forgot')}
										className='text-muted-foreground hover:text-foreground text-sm hover:underline'
									>
										Forgot password?
									</button>
								</div>
								<LoadingButton
									type='submit'
									className='w-full'
									disabled={form.formState.isSubmitting || isLoading}
									isLoading={isLoading}
								>
									Log in
								</LoadingButton>
							</form>
						</Form>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

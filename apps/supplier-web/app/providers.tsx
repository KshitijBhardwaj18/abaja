'use client';
import { Toaster } from '@repo/ui/components/sonner';
import { ThemeProvider } from '@repo/ui/components/theme-provider';
import { TooltipProvider } from '@repo/ui/components/tooltip';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { NavigationGuardProvider } from 'next-navigation-guard';
import { poppins } from '@/lib/fonts';

const Providers = ({ children }: { children: React.ReactNode }) => {
	return (
		<ThemeProvider
			attribute='class'
			defaultTheme='light'
			enableSystem
			disableTransitionOnChange
		>
			<NavigationGuardProvider>
				<Toaster
					duration={2500}
					richColors
					closeButton
					position='top-right'
					style={{ fontFamily: poppins.style.fontFamily }}
				/>
				<TooltipProvider>{children}</TooltipProvider>
				{process.env.NODE_ENV === 'development' && (
					<ReactQueryDevtools initialIsOpen={false} />
				)}
			</NavigationGuardProvider>
		</ThemeProvider>
	);
};

export default Providers;

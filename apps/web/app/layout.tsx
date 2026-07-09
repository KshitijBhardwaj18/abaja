import type { Metadata } from 'next';
import { Suspense } from 'react';
import Providers from '@/app/providers';
import { dmSans } from '@/lib/fonts';
import GlobalLoading from './loading';
import '@repo/ui/globals.css';
import { ReactQueryClientProvider } from '@/lib/tanstack-query';

export const metadata: Metadata = {
	title: 'Albahja',
	description: 'Albahja',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' suppressHydrationWarning>
			<body className={`${dmSans.className} antialiased overflow-hidden`}>
				<ReactQueryClientProvider>
					<Suspense fallback={<GlobalLoading />}>
						<Providers>{children}</Providers>
					</Suspense>
				</ReactQueryClientProvider>
			</body>
		</html>
	);
}

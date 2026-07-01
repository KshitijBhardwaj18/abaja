import type { Metadata } from 'next';
import { Suspense } from 'react';
import Providers from '@/app/providers';
import { poppins } from '@/lib/fonts';
import GlobalLoading from './loading';
import '@repo/ui/globals.css';
import { ReactQueryClientProvider } from '@/lib/tanstack-query';

export const metadata: Metadata = {
	title: 'Albahja Supplier Portal',
	description: 'Albahja Supplier Portal',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang='en' suppressHydrationWarning>
			<body className={`${poppins.className} antialiased overflow-hidden`}>
				<ReactQueryClientProvider>
					<Suspense fallback={<GlobalLoading />}>
						<Providers>{children}</Providers>
					</Suspense>
				</ReactQueryClientProvider>
			</body>
		</html>
	);
}

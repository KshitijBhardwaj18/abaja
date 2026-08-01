'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError } from './api-client';

export const ReactQueryClientProvider = ({
	children,
}: {
	children: React.ReactNode;
}) => {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						// With SSR, we usually want to set some default staleTime
						// above 0 to avoid refetching immediately on the client
						staleTime: 60 * 1000,
						// A 4xx (bad request, forbidden, not found...) is never going
						// to succeed on retry - only retry transient failures (network
						// errors, 5xx), and cap those at 2 attempts.
						retry: (failureCount, error) => {
							if (
								error instanceof ApiError &&
								error.status &&
								error.status >= 400 &&
								error.status < 500
							) {
								return false;
							}
							return failureCount < 2;
						},
						refetchOnWindowFocus: false,
						refetchOnMount: true,
						refetchOnReconnect: false,
					},
					mutations: {
						retry: 0,
					},
				},
			})
	);
	return (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	);
};

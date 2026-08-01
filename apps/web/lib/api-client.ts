import { deepTrim } from '@repo/utils';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import axios, { isAxiosError } from 'axios';
import { envConfig } from '@/config/env.config';

// Preserves the HTTP status code that a plain Error would otherwise discard,
// so callers (React Query's retry logic in particular) can tell a permanent
// 4xx (bad request, forbidden, not found - retrying won't help) apart from a
// transient network/5xx failure worth retrying.
export class ApiError extends Error {
	status?: number;

	constructor(message: string, status?: number) {
		super(message);
		this.name = 'ApiError';
		this.status = status;
	}
}

export class ApiClient {
	private static async getServerSideHeaders(): Promise<Record<string, string>> {
		if (typeof globalThis.window !== 'undefined') {
			return {};
		}

		try {
			const { cookies, headers } = await import('next/headers');
			const cookieStore = await cookies();
			const headerStore = await headers();

			const cookieHeader = cookieStore
				.getAll()
				.map((cookie: { name: string; value: string }) => {
					return `${cookie.name}=${cookie.value}`;
				})
				.join('; ');

			const serverHeaders: Record<string, string> = Object.fromEntries(
				headerStore.entries()
			);

			if (cookieHeader) {
				serverHeaders.cookie = cookieHeader;
			}

			return serverHeaders;
		} catch {
			return {};
		}
	}

	static async request<T>(config: AxiosRequestConfig): Promise<T> {
		try {
			const isFormData = config.data instanceof FormData;

			if (config.data && !isFormData) {
				config.data = deepTrim(config.data);
			}
			if (config.params) {
				config.params = deepTrim(config.params);
			}

			const serverHeaders = await ApiClient.getServerSideHeaders();

			const client = axios.create({
				baseURL:
					typeof globalThis.window === 'undefined' ? envConfig.apiUrl : '',
				withCredentials: true,
				headers: {
					...serverHeaders,
					'x-auth-portal': 'staff',
					...(config.data && !isFormData
						? { 'Content-Type': 'application/json' }
						: {}),
				},
				paramsSerializer: {
					serialize: (params) => {
						const searchParams = new URLSearchParams();
						Object.entries(params).forEach(([key, value]) => {
							if (value === undefined || value === null) return;
							if (Array.isArray(value)) {
								value.forEach((item) => {
									searchParams.append(key, String(item));
								});
							} else {
								searchParams.append(key, String(value));
							}
						});
						return searchParams.toString();
					},
				},
			});
			const response: AxiosResponse<T> = await client.request(config);
			return response.data;
		} catch (err) {
			if (isAxiosError(err)) {
				throw new ApiError(
					err.response?.data.message || 'Something went wrong',
					err.response?.status
				);
			}
			console.log(err);
			throw new ApiError('Something went wrong');
		}
	}

	static async get<T>(
		url: string,
		params?: Record<string, unknown>
	): Promise<T> {
		return ApiClient.request<T>({ method: 'GET', url, params });
	}

	static async post<T, D = unknown>(url: string, data?: D): Promise<T> {
		return ApiClient.request<T>({ method: 'POST', url, data });
	}

	static async put<T, D = unknown>(url: string, data?: D): Promise<T> {
		return ApiClient.request<T>({ method: 'PUT', url, data });
	}

	static async patch<T, D = unknown>(url: string, data?: D): Promise<T> {
		return ApiClient.request<T>({ method: 'PATCH', url, data });
	}

	static async delete<T>(
		url: string,
		params?: Record<string, unknown>
	): Promise<T> {
		return ApiClient.request<T>({ method: 'DELETE', url, params });
	}
}

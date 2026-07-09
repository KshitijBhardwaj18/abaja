import type {
	AllUsersQueryInput,
	CreateUserInput,
	PaginatedResponseType,
	UserFiltersInput,
	UserType,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

export class UsersService {
	static async getUsers(params?: Partial<UserFiltersInput>) {
		return await ApiClient.get<PaginatedResponseType<UserType[]>>(
			'/api/users',
			params as Record<string, unknown>
		);
	}

	static async getAllUsers(params?: Partial<AllUsersQueryInput>) {
		return await ApiClient.get<UserType[]>(
			'/api/users/all',
			params as Record<string, unknown>
		);
	}

	static async createUser(data: CreateUserInput) {
		return await ApiClient.post<{ message: string }>('/api/users', data);
	}

	static async updateUser(userId: string, data: Partial<CreateUserInput>) {
		return await ApiClient.patch<{ message: string }>(
			`/api/users/${userId}`,
			data
		);
	}

	static async toggleUserStatus(userId: string) {
		return await ApiClient.patch<{ message: string; isActive: boolean }>(
			`/api/users/${userId}/toggle-status`
		);
	}
}

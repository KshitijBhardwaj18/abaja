import type {
	AllUsersQueryInput,
	CreateUserInput,
	UserFiltersInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { UsersService } from '@/services';

export const USERS_QUERY_KEY = {
	all: ['users'] as const,
	list: (params?: Partial<UserFiltersInput>) =>
		[...USERS_QUERY_KEY.all, params] as const,
};

export const useAllUsersQuery = (params?: Partial<AllUsersQueryInput>) => {
	return useQuery({
		queryKey: [...USERS_QUERY_KEY.all, 'all', params],
		queryFn: () => UsersService.getAllUsers(params),
	});
};

export const useUsersQuery = (params?: Partial<UserFiltersInput>) => {
	return useQuery({
		queryKey: USERS_QUERY_KEY.list(params),
		queryFn: () => UsersService.getUsers(params),
	});
};

export const useCreateUserMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateUserInput) => UsersService.createUser(data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateUserMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			userId,
			data,
		}: {
			userId: string;
			data: Partial<CreateUserInput>;
		}) => UsersService.updateUser(userId, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleUserStatusMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (userId: string) => UsersService.toggleUserStatus(userId),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

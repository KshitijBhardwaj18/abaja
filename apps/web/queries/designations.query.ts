import type { CreateDesignationInput, PaginatedRequestType } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DesignationsService } from '@/services';

export const DESIGNATIONS_QUERY_KEY = {
	all: ['designations'] as const,
	list: (params?: Partial<PaginatedRequestType>) =>
		[...DESIGNATIONS_QUERY_KEY.all, params] as const,
};

export const useDesignationsQuery = () => {
	return useQuery({
		queryKey: DESIGNATIONS_QUERY_KEY.all,
		queryFn: () => DesignationsService.getAllDesignations(),
	});
};

export const usePaginatedDesignationsQuery = (
	params?: Partial<PaginatedRequestType>
) => {
	return useQuery({
		queryKey: DESIGNATIONS_QUERY_KEY.list(params),
		queryFn: () => DesignationsService.getDesignations(params),
	});
};

export const useCreateDesignationMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateDesignationInput) =>
			DesignationsService.createDesignation(data),
		onSuccess: () => {
			toast.success('Designation created successfully');
			queryClient.invalidateQueries({ queryKey: DESIGNATIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateDesignationMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			designationId,
			data,
		}: {
			designationId: string;
			data: Partial<CreateDesignationInput>;
		}) => DesignationsService.updateDesignation(designationId, data),
		onSuccess: () => {
			toast.success('Designation updated successfully');
			queryClient.invalidateQueries({ queryKey: DESIGNATIONS_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

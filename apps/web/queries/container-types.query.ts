import type {
	ContainerTypeQueryParams,
	CreateContainerTypeInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { ContainerTypesService } from '@/services/container-types.service';

export const CONTAINER_TYPES_QUERY_KEY = {
	all: ['container-types'] as const,
	stats: ['container-types', 'stats'] as const,
	detail: (id: string) => [...CONTAINER_TYPES_QUERY_KEY.all, id] as const,
	list: (params?: Partial<ContainerTypeQueryParams>) =>
		[...CONTAINER_TYPES_QUERY_KEY.all, params] as const,
};

export const useContainerTypeStatsQuery = () => {
	return useQuery({
		queryKey: CONTAINER_TYPES_QUERY_KEY.stats,
		queryFn: () => ContainerTypesService.getStats(),
	});
};

export const useContainerTypeQuery = (id: string) => {
	return useQuery({
		queryKey: CONTAINER_TYPES_QUERY_KEY.detail(id),
		queryFn: () => ContainerTypesService.getById(id),
		enabled: !!id,
	});
};

export const useAllContainerTypesQuery = () => {
	return useQuery({
		queryKey: CONTAINER_TYPES_QUERY_KEY.all,
		queryFn: () => ContainerTypesService.getAll(),
	});
};

export const useContainerTypesQuery = (
	params?: Partial<ContainerTypeQueryParams>
) => {
	return useQuery({
		queryKey: CONTAINER_TYPES_QUERY_KEY.list(params),
		queryFn: () => ContainerTypesService.getContainerTypes(params),
	});
};

export const useCreateContainerTypeMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateContainerTypeInput) =>
			ContainerTypesService.create(data),
		onSuccess: () => {
			toast.success('Container type created successfully');
			queryClient.invalidateQueries({
				queryKey: CONTAINER_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateContainerTypeMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateContainerTypeInput>;
		}) => ContainerTypesService.update(id, data),
		onSuccess: () => {
			toast.success('Container type updated successfully');
			queryClient.invalidateQueries({
				queryKey: CONTAINER_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleContainerTypeActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ContainerTypesService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: CONTAINER_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteContainerTypeMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => ContainerTypesService.delete(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: CONTAINER_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportContainerTypes = () => {
	return useMutation({
		mutationFn: (params?: Partial<ContainerTypeQueryParams>) =>
			ContainerTypesService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`container-types-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Container types exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportContainerTypes = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => ContainerTypesService.upload(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: CONTAINER_TYPES_QUERY_KEY.all,
			});
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};

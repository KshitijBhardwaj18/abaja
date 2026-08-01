import type {
	OrganisationInput,
	OrganisationsQueryParams,
	UpdateOrganisationInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { OrganisationsService } from '@/services/organisations.service';

export const ORGANISATIONS_QUERY_KEY = {
	all: ['organisations'] as const,
	stats: ['organisations', 'stats'] as const,
	detail: (id: string) => [...ORGANISATIONS_QUERY_KEY.all, id] as const,
	list: (params?: Partial<OrganisationsQueryParams>) =>
		[...ORGANISATIONS_QUERY_KEY.all, params] as const,
};

export const useOrganisationQuery = (id: string) => {
	return useQuery({
		queryKey: ORGANISATIONS_QUERY_KEY.detail(id),
		queryFn: () => OrganisationsService.getOrganisationById(id),
		enabled: !!id,
	});
};

export const useOrganisationStatsQuery = () => {
	return useQuery({
		queryKey: ORGANISATIONS_QUERY_KEY.stats,
		queryFn: () => OrganisationsService.getStats(),
	});
};

export const useAllOrganisationsQuery = () => {
	return useQuery({
		queryKey: ORGANISATIONS_QUERY_KEY.all,
		queryFn: () => OrganisationsService.getAllOrganisations(),
	});
};

export const useOrganisationsQuery = (
	params?: Partial<OrganisationsQueryParams>
) => {
	return useQuery({
		queryKey: ORGANISATIONS_QUERY_KEY.list(params),
		queryFn: () => OrganisationsService.getOrganisations(params),
	});
};

export const useCreateOrganisationMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: OrganisationInput) =>
			OrganisationsService.createOrganisation(data),
		onSuccess: () => {
			toast.success('Organisation created successfully');
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateOrganisationMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateOrganisationInput }) =>
			OrganisationsService.updateOrganisation(id, data),
		onSuccess: () => {
			toast.success('Organisation updated successfully');
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportOrganisations = () => {
	return useMutation({
		mutationFn: (params?: Partial<OrganisationsQueryParams>) =>
			OrganisationsService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`organisations-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Organisations exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportOrganisations = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) =>
			OrganisationsService.uploadOrganisations(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: ORGANISATIONS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useImportSites = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => OrganisationsService.uploadSites(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
			toast.success(data.message);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleOrgActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => OrganisationsService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteOrganisationMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => OrganisationsService.removeOrganisation(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

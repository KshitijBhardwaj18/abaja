import type {
	CreateSiteInput,
	SitesQueryParams,
	UpdateSiteInput,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { SitesService } from '@/services/sites.service';
import { ORGANISATIONS_QUERY_KEY } from './organisations.query';

export const SITES_QUERY_KEY = {
	all: ['sites'] as const,
	detail: (id: string) => [...SITES_QUERY_KEY.all, id] as const,
	list: (params?: Partial<SitesQueryParams>) =>
		[...SITES_QUERY_KEY.all, params] as const,
};

export const useSiteQuery = (id: string) => {
	return useQuery({
		queryKey: SITES_QUERY_KEY.detail(id),
		queryFn: () => SitesService.getSiteById(id),
		enabled: !!id,
	});
};

export const useSitesQuery = (params?: Partial<SitesQueryParams>) => {
	return useQuery({
		queryKey: SITES_QUERY_KEY.list(params),
		queryFn: () => SitesService.getSites(params),
	});
};

export const useCreateSiteMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateSiteInput) => SitesService.createSite(data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SITES_QUERY_KEY.all });
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.stats,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateSiteMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateSiteInput }) =>
			SitesService.updateSite(id, data),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SITES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleSiteActiveMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (siteId: string) => SitesService.toggleActive(siteId),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SITES_QUERY_KEY.all });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteSiteMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (siteId: string) => SitesService.deleteSite(siteId),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: SITES_QUERY_KEY.all });
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.stats,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useExportSites = () => {
	return useMutation({
		mutationFn: (params?: Partial<SitesQueryParams>) =>
			SitesService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`sites-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Sites exported successfully');
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

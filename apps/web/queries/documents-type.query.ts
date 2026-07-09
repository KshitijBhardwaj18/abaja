import type {
	CreateDocumentTypeInput,
	DocumentTypeQueryParams,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { DocumentsTypeService } from '@/services';

export const DOCUMENTS_TYPES_QUERY_KEY = {
	all: ['documents-types'] as const,
	stats: ['documents-types', 'stats'] as const,
	detail: (id: string) => [...DOCUMENTS_TYPES_QUERY_KEY.all, id] as const,
	list: (params?: Partial<DocumentTypeQueryParams>) =>
		[...DOCUMENTS_TYPES_QUERY_KEY.all, params] as const,
};

export const useDocumentTypeStatsQuery = () => {
	return useQuery({
		queryKey: DOCUMENTS_TYPES_QUERY_KEY.stats,
		queryFn: () => DocumentsTypeService.getStats(),
	});
};

export const useDocumentTypeQuery = (id: string) => {
	return useQuery({
		queryKey: DOCUMENTS_TYPES_QUERY_KEY.detail(id),
		queryFn: () => DocumentsTypeService.getById(id),
		enabled: !!id,
	});
};

export const useAllDocumentTypesQuery = () => {
	return useQuery({
		queryKey: DOCUMENTS_TYPES_QUERY_KEY.all,
		queryFn: () => DocumentsTypeService.getAll(),
	});
};

export const useDocumentTypesQuery = (
	params?: Partial<DocumentTypeQueryParams>
) => {
	return useQuery({
		queryKey: DOCUMENTS_TYPES_QUERY_KEY.list(params),
		queryFn: () => DocumentsTypeService.getDocuments(params),
	});
};

export const useCreateDocumentTypeMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateDocumentTypeInput) =>
			DocumentsTypeService.create(data),
		onSuccess: () => {
			toast.success('Document type created successfully');
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useUpdateDocumentTypeMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateDocumentTypeInput>;
		}) => DocumentsTypeService.update(id, data),
		onSuccess: () => {
			toast.success('Document type updated successfully');
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useToggleDocumentTypeActiveMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => DocumentsTypeService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useDeleteDocumentTypeMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => DocumentsTypeService.remove(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_TYPES_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useExportDocumentTypes = () => {
	return useMutation({
		mutationFn: (params?: Partial<DocumentTypeQueryParams>) =>
			DocumentsTypeService.exportExcel(params),
		onSuccess: (blob) => {
			downloadBlob(
				blob,
				`documents-export-${format(new Date(), 'yyyy-MM-dd')}.xlsx`
			);
			toast.success('Documents exported successfully');
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useImportDocumentTypes = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => DocumentsTypeService.upload(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_TYPES_QUERY_KEY.all,
			});
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};

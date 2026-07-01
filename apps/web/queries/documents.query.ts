import type {
	CreateDocumentTypeInput,
	DocumentTypeQueryParams,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { downloadBlob } from '@/lib/download-blob';
import { DocumentsService } from '@/services/documents.service';

export const DOCUMENTS_QUERY_KEY = {
	all: ['documents'] as const,
	stats: ['documents', 'stats'] as const,
	detail: (id: string) => [...DOCUMENTS_QUERY_KEY.all, id] as const,
	list: (params?: Partial<DocumentTypeQueryParams>) =>
		[...DOCUMENTS_QUERY_KEY.all, params] as const,
};

export const useDocumentStatsQuery = () => {
	return useQuery({
		queryKey: DOCUMENTS_QUERY_KEY.stats,
		queryFn: () => DocumentsService.getStats(),
	});
};

export const useDocumentQuery = (id: string) => {
	return useQuery({
		queryKey: DOCUMENTS_QUERY_KEY.detail(id),
		queryFn: () => DocumentsService.getById(id),
		enabled: !!id,
	});
};

export const useDocumentsQuery = (
	params?: Partial<DocumentTypeQueryParams>
) => {
	return useQuery({
		queryKey: DOCUMENTS_QUERY_KEY.list(params),
		queryFn: () => DocumentsService.getDocuments(params),
	});
};

export const useCreateDocumentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateDocumentTypeInput) =>
			DocumentsService.create(data),
		onSuccess: () => {
			toast.success('Document type created successfully');
			queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY.all });
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useUpdateDocumentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			id,
			data,
		}: {
			id: string;
			data: Partial<CreateDocumentTypeInput>;
		}) => DocumentsService.update(id, data),
		onSuccess: () => {
			toast.success('Document type updated successfully');
			queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY.all });
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useToggleDocumentActiveMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => DocumentsService.toggleActive(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY.all });
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useDeleteDocumentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => DocumentsService.remove(id),
		onSuccess: (data) => {
			toast.success(data.message);
			queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY.all });
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useExportDocuments = () => {
	return useMutation({
		mutationFn: (params?: Partial<DocumentTypeQueryParams>) =>
			DocumentsService.exportExcel(params),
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

export const useImportDocuments = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => DocumentsService.upload(data),
		onSuccess: (data) => {
			queryClient.invalidateQueries({ queryKey: DOCUMENTS_QUERY_KEY.all });
			toast.success(
				`Import complete: ${data.created} created, ${data.updated} updated`
			);
		},
	});
};

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DocumentsService } from '@/services/documents.service';

export const DOCUMENTS_QUERY_KEY = {
	all: (category: string, referenceId: string) =>
		['documents', category, referenceId] as const,
	list: (category: string, referenceId: string, page?: number) =>
		[...DOCUMENTS_QUERY_KEY.all(category, referenceId), page] as const,
};

export const useDocumentsQuery = (
	category: string,
	referenceId: string,
	page = 1,
	limit = 10
) => {
	return useQuery({
		queryKey: DOCUMENTS_QUERY_KEY.list(category, referenceId, page),
		queryFn: () =>
			DocumentsService.getDocuments(category, referenceId, {
				page,
				limit,
			}),
		enabled: !!category && !!referenceId,
	});
};

export const useCreateDocumentMutation = (
	category: string,
	referenceId: string
) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: FormData) => DocumentsService.createDocument(data),
		onSuccess: () => {
			toast.success('Document added successfully');
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_QUERY_KEY.all(category, referenceId),
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useUpdateDocumentMutation = (
	category: string,
	referenceId: string
) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: FormData }) =>
			DocumentsService.updateDocument(id, data),
		onSuccess: () => {
			toast.success('Document updated successfully');
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_QUERY_KEY.all(category, referenceId),
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useDeleteDocumentMutation = (
	category: string,
	referenceId: string
) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => DocumentsService.deleteDocument(id),
		onSuccess: () => {
			toast.success('Document deleted successfully');
			queryClient.invalidateQueries({
				queryKey: DOCUMENTS_QUERY_KEY.all(category, referenceId),
			});
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

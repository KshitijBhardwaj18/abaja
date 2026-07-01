import { useQuery } from '@tanstack/react-query';
import { ImportDocumentsService } from '@/services/import-documents.service';

export const IMPORT_DOCUMENTS_QUERY_KEY = {
	all: ['import-documents'] as const,
};

export const useAllImportDocumentsQuery = () => {
	return useQuery({
		queryKey: IMPORT_DOCUMENTS_QUERY_KEY.all,
		queryFn: () => ImportDocumentsService.getAll(),
		staleTime: 60_000,
	});
};

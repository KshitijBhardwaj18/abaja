import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AttachmentsService } from '@/services';
import { EXEMPTIONS_QUERY_KEY } from './exemptions.query';
import { ORGANISATIONS_QUERY_KEY } from './organisations.query';
import { PERMITS_QUERY_KEY } from './permits.query';
import { REQUISITIONS_QUERY_KEY } from './requisitions.query';

export const useUploadRequisitionAttachmentsMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			files,
			itemIds,
		}: {
			requisitionId: string;
			files: File[];
			itemIds?: (string | null)[];
		}) =>
			AttachmentsService.uploadRequisitionAttachments(
				requisitionId,
				files,
				itemIds
			),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
	});
};

export const useUploadPermitAttachmentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ permitId, file }: { permitId: string; file: File }) =>
			AttachmentsService.uploadPermitAttachment(permitId, file),
		onSuccess: (_, { permitId }) => {
			queryClient.invalidateQueries({
				queryKey: PERMITS_QUERY_KEY.detail(permitId),
			});
		},
	});
};

export const useDeletePermitAttachmentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			permitId,
			attachmentIds,
		}: {
			permitId: string;
			attachmentIds: string[];
		}) => AttachmentsService.deletePermitAttachments(permitId, attachmentIds),
		onSuccess: (_, { permitId }) => {
			queryClient.invalidateQueries({
				queryKey: PERMITS_QUERY_KEY.detail(permitId),
			});
		},
		onError: () => {
			toast.error('Failed to delete attachment');
		},
	});
};

export const useUploadExemptionAttachmentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ exemptionId, file }: { exemptionId: string; file: File }) =>
			AttachmentsService.uploadExemptionAttachment(exemptionId, file),
		onSuccess: (_, { exemptionId }) => {
			queryClient.invalidateQueries({
				queryKey: EXEMPTIONS_QUERY_KEY.detail(exemptionId),
			});
		},
	});
};

export const useDeleteExemptionAttachmentMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			exemptionId,
			attachmentIds,
		}: {
			exemptionId: string;
			attachmentIds: string[];
		}) =>
			AttachmentsService.deleteExemptionAttachments(exemptionId, attachmentIds),
		onSuccess: (_, { exemptionId }) => {
			queryClient.invalidateQueries({
				queryKey: EXEMPTIONS_QUERY_KEY.detail(exemptionId),
			});
		},
		onError: () => {
			toast.error('Failed to delete attachment');
		},
	});
};

export const useDeleteRequisitionAttachmentsMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requisitionId,
			documentIds,
		}: {
			requisitionId: string;
			documentIds: string[];
		}) =>
			AttachmentsService.deleteRequisitionAttachments(
				requisitionId,
				documentIds
			),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: REQUISITIONS_QUERY_KEY.all });
		},
	});
};

export const useUploadOrgDocumentMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			organisationId,
			field,
			file,
		}: {
			organisationId: string;
			field: 'headerUrl' | 'footerUrl' | 'stampUrl';
			file: File;
		}) =>
			AttachmentsService.uploadOrganisationDocument(
				organisationId,
				field,
				file
			),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteOrgDocumentMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			organisationId,
			field,
		}: {
			organisationId: string;
			field: 'headerUrl' | 'footerUrl' | 'stampUrl';
		}) => AttachmentsService.deleteOrganisationDocument(organisationId, field),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ORGANISATIONS_QUERY_KEY.all,
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

// These two intentionally don't invalidate any query cache - they're used
// mid-edit on an invoice form still held in local react-hook-form state, not
// bound to a live query result, so the caller writes the returned url/meta
// straight into that form state instead.
export const useUploadPaymentAttachmentMutation = () => {
	return useMutation({
		mutationFn: ({ paymentId, file }: { paymentId: string; file: File }) =>
			AttachmentsService.uploadSupplierInvoicePaymentAttachment(
				paymentId,
				file
			),
		onError: () => {
			toast.error('Failed to upload attachment');
		},
	});
};

export const useDeletePaymentAttachmentMutation = () => {
	return useMutation({
		mutationFn: ({ paymentId }: { paymentId: string }) =>
			AttachmentsService.deleteSupplierInvoicePaymentAttachment(paymentId),
		onError: () => {
			toast.error('Failed to remove attachment');
		},
	});
};

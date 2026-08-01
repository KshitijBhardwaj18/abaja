import { type CreateGrnInput } from '@repo/schemas';
import type { CreatePurchaseOrderInput, PurchaseOrderType } from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ApiClient } from '@/lib/api-client';
import { PoService } from '@/services';
import { REQUISITIONS_QUERY_KEY } from './requisitions.query';

export const PO_QUERY_KEY = {
	all: ['po'] as const,
	forShipments: ['po', 'for-shipments'] as const,
	forBilling: ['po', 'for-billing'] as const,
	suppliers: (requestId: string) =>
		[...PO_QUERY_KEY.all, 'suppliers', requestId] as const,
	detail: (poId: string) => [...PO_QUERY_KEY.all, 'detail', poId] as const,
	byRequisition: (requisitionId: string) =>
		[...PO_QUERY_KEY.all, 'requisition', requisitionId] as const,
};

export const usePosForShipmentsQuery = () => {
	return useQuery({
		queryKey: PO_QUERY_KEY.forShipments,
		queryFn: () => PoService.getPosForShipments(),
	});
};

// Deliberately a separate list from usePosForShipmentsQuery - that one
// excludes any PO that already has freight arranged, which is exactly
// backwards for invoicing (a PO is typically only ready to bill once it's
// shipped).
export const usePosForBillingQuery = () => {
	return useQuery({
		queryKey: PO_QUERY_KEY.forBilling,
		queryFn: () => PoService.getPosForBilling(),
	});
};

export const usePosByRequisitionQuery = (requisitionId: string) => {
	return useQuery({
		queryKey: PO_QUERY_KEY.byRequisition(requisitionId),
		queryFn: () =>
			ApiClient.get<PurchaseOrderType[]>(
				`/api/po/requisition/${requisitionId}`
			),
		enabled: !!requisitionId,
	});
};

export const usePoSuppliersQuery = (requestId: string, enabled: boolean) => {
	return useQuery({
		queryKey: PO_QUERY_KEY.suppliers(requestId),
		queryFn: () => PoService.getAwardedSuppliers(requestId),
		enabled: !!requestId && enabled,
	});
};

export const usePurchaseOrderQuery = (poId: string | undefined) => {
	return useQuery({
		queryKey: PO_QUERY_KEY.detail(poId ?? ''),
		queryFn: () => PoService.getPurchaseOrder(poId ?? ''),
		enabled: !!poId,
	});
};

export const useCreatePoMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requestId,
			supplierId,
		}: {
			requestId: string;
			supplierId: string;
		}) => PoService.createPo(requestId, supplierId),
		onSuccess: (data, variables) => {
			toast.success('Purchase order created successfully');
			queryClient.setQueryData(PO_QUERY_KEY.detail(data.id), data);
			queryClient.invalidateQueries({
				queryKey: PO_QUERY_KEY.suppliers(variables.requestId),
			});
			queryClient.invalidateQueries({
				queryKey: PO_QUERY_KEY.byRequisition(variables.requestId),
			});
			queryClient.invalidateQueries({
				queryKey: REQUISITIONS_QUERY_KEY.detail(variables.requestId),
			});
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forShipments });
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forBilling });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateLocalPoMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			requestId,
			lineIds,
			purchaseType,
		}: {
			requestId: string;
			lineIds: string[];
			purchaseType?: 'LOCAL' | 'IMPORT';
		}) => PoService.createLocalPo(requestId, lineIds, purchaseType),
		onSuccess: (data, variables) => {
			toast.success('Purchase order created successfully');
			queryClient.setQueryData(PO_QUERY_KEY.detail(data.id), data);
			queryClient.invalidateQueries({
				queryKey: PO_QUERY_KEY.byRequisition(variables.requestId),
			});
			queryClient.invalidateQueries({
				queryKey: REQUISITIONS_QUERY_KEY.detail(variables.requestId),
			});
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forShipments });
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forBilling });
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdatePoMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			poId,
			data,
		}: {
			poId: string;
			data: Partial<CreatePurchaseOrderInput>;
		}) => PoService.updatePurchaseOrder(poId, data),
		onSuccess: (result) => {
			toast.success('Purchase order saved');
			updatePoCache(queryClient, result);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const usePoTransitionMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			poId,
			action,
			reason,
		}: {
			poId: string;
			action: 'submit' | 'resubmit' | 'approve' | 'return' | 'send';
			reason?: string;
		}) => {
			switch (action) {
				case 'submit':
					return PoService.submitForSignOff(poId);
				case 'resubmit':
					return PoService.resubmitToPh(poId);
				case 'approve':
					return PoService.approvePo(poId);
				case 'return':
					return PoService.returnPo(poId, reason ?? '');
				case 'send':
					return PoService.sendToSupplier(poId);
			}
		},
		onSuccess: (result, variables) => {
			const messages: Record<string, string> = {
				submit: 'Submitted for sign-off',
				resubmit: 'Resubmitted to Purchase Head',
				approve: 'Purchase order approved',
				return: 'Returned to handler',
				send: 'Sent to supplier',
			};
			toast.success(messages[variables.action]);
			updatePoCache(queryClient, result);
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeletePoMutation = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (poId: string) => PoService.deletePo(poId),
		onSuccess: (result) => {
			toast.success('Purchase order cancelled');
			queryClient.removeQueries({
				queryKey: PO_QUERY_KEY.detail(result.id),
			});
			queryClient.invalidateQueries({
				queryKey: PO_QUERY_KEY.suppliers(result.requisitionId),
			});
			queryClient.invalidateQueries({
				queryKey: PO_QUERY_KEY.byRequisition(result.requisitionId),
			});
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forShipments });
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forBilling });
			queryClient.invalidateQueries({
				queryKey: REQUISITIONS_QUERY_KEY.detail(result.requisitionId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateGrnMutation = (poId: string, requisitionId?: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateGrnInput) => PoService.createGrn(poId, data),
		onSuccess: () => {
			toast.success('GRN recorded successfully');
			queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.detail(poId) });
			if (requisitionId) {
				queryClient.invalidateQueries({
					queryKey: PO_QUERY_KEY.byRequisition(requisitionId),
				});
			}
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

function updatePoCache(
	queryClient: ReturnType<typeof useQueryClient>,
	result: PurchaseOrderType
) {
	queryClient.setQueryData(PO_QUERY_KEY.detail(result.id), result);
	queryClient.invalidateQueries({
		queryKey: PO_QUERY_KEY.suppliers(result.requisitionId),
	});
	queryClient.invalidateQueries({
		queryKey: PO_QUERY_KEY.byRequisition(result.requisitionId),
	});
	queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forShipments });
	queryClient.invalidateQueries({ queryKey: PO_QUERY_KEY.forBilling });
	queryClient.invalidateQueries({
		queryKey: REQUISITIONS_QUERY_KEY.detail(result.requisitionId),
	});
}

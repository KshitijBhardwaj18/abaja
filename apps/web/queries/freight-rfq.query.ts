import type {
	FreightQuoteComparisonType,
	FreightQuoteField,
	SaveFieldValuesPayload,
} from '@repo/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { FreightRfqService } from '@/services/freight-rfq.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';
import { SHIPMENTS_QUERY_KEY } from './shipments.query';

export const FREIGHT_RFQ_QUERY_KEY = {
	detail: (freightRequestId: string) =>
		['freight-rfq', 'detail', freightRequestId] as const,
	comparison: (freightRequestId: string) =>
		['freight-rfq', 'comparison', freightRequestId] as const,
};

export const useFreightRfqDetailQuery = (freightRequestId: string) => {
	return useQuery({
		queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
		queryFn: () => FreightRfqService.getDetail(freightRequestId),
		enabled: !!freightRequestId,
	});
};

export const useAddForwardersMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (supplierIds: string[]) =>
			FreightRfqService.addForwarders(freightRequestId, supplierIds),
		onSuccess: () => {
			toast.success('Forwarders added');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRemoveForwarderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (freightRequestSupplierId: string) =>
			FreightRfqService.removeForwarder(freightRequestSupplierId),
		onSuccess: () => {
			toast.success('Forwarder removed');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSendFreightRfqMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (supplierIds: string[]) =>
			FreightRfqService.sendRfq(freightRequestId, supplierIds),
		onSuccess: () => {
			toast.success('RFQ sent to forwarders');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useFreightQuoteComparisonQuery = (freightRequestId: string) => {
	return useQuery({
		queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
		queryFn: () => FreightRfqService.getQuoteComparison(freightRequestId),
		enabled: !!freightRequestId,
	});
};

export const useAwardForwarderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (supplierId: string) =>
			FreightRfqService.awardForwarder(freightRequestId, supplierId),
		onSuccess: () => {
			toast.success('Forwarder confirmed');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSendReminderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (freightRequestSupplierIds: string[]) =>
			FreightRfqService.sendReminder(
				freightRequestId,
				freightRequestSupplierIds
			),
		onSuccess: (data) => {
			toast.success(
				`Reminder sent to ${data.reminded} forwarder${data.reminded > 1 ? 's' : ''}`
			);
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useUnawardForwarderMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => FreightRfqService.unawardForwarder(freightRequestId),
		onSuccess: () => {
			toast.success('Forwarder unawarded');
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useAddQuoteFieldMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();
	const queryKey = FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId);

	return useMutation({
		mutationFn: (name: string) =>
			FreightRfqService.addQuoteField(freightRequestId, name),
		onSuccess: (newField: FreightQuoteField) => {
			const current =
				queryClient.getQueryData<FreightQuoteComparisonType>(queryKey);
			if (current) {
				queryClient.setQueryData<FreightQuoteComparisonType>(queryKey, {
					...current,
					quoteFields: [...current.quoteFields, newField],
				});
			} else {
				queryClient.invalidateQueries({ queryKey });
			}
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useRenameQuoteFieldMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();
	const queryKey = FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId);

	return useMutation({
		mutationFn: ({ fieldId, name }: { fieldId: string; name: string }) =>
			FreightRfqService.renameQuoteField(fieldId, name),
		onSuccess: (updated: FreightQuoteField) => {
			const current =
				queryClient.getQueryData<FreightQuoteComparisonType>(queryKey);
			if (current) {
				queryClient.setQueryData<FreightQuoteComparisonType>(queryKey, {
					...current,
					quoteFields: current.quoteFields.map((f) =>
						f.id === updated.id ? updated : f
					),
				});
			} else {
				queryClient.invalidateQueries({ queryKey });
			}
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteQuoteFieldMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();
	const queryKey = FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId);

	return useMutation({
		mutationFn: (fieldId: string) =>
			FreightRfqService.deleteQuoteField(fieldId),
		onSuccess: (_data, fieldId) => {
			const current =
				queryClient.getQueryData<FreightQuoteComparisonType>(queryKey);
			if (current) {
				queryClient.setQueryData<FreightQuoteComparisonType>(queryKey, {
					...current,
					quoteFields: current.quoteFields.filter((f) => f.id !== fieldId),
					suppliers: current.suppliers.map((s) => {
						const { [fieldId]: _, ...rest } = s.fieldValues;
						const totalAddedCost = Object.values(rest).reduce(
							(sum: number, v) => sum + (v ?? 0),
							0
						);
						return {
							...s,
							fieldValues: rest,
							totalAddedCost,
							landedCost: totalAddedCost,
						};
					}),
				});
			} else {
				queryClient.invalidateQueries({ queryKey });
			}
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

export const useSaveFieldValuesMutation = (freightRequestId: string) => {
	const queryClient = useQueryClient();
	const queryKey = FREIGHT_RFQ_QUERY_KEY.comparison(freightRequestId);

	return useMutation({
		mutationFn: ({
			freightRequestSupplierId,
			data,
		}: {
			freightRequestSupplierId: string;
			data: SaveFieldValuesPayload;
		}) => FreightRfqService.saveFieldValues(freightRequestSupplierId, data),
		onSuccess: (_data, { freightRequestSupplierId, data }) => {
			toast.success('Quote saved');
			const current =
				queryClient.getQueryData<FreightQuoteComparisonType>(queryKey);
			if (current) {
				const fieldValues: Record<string, number | null> = {};
				for (const v of data.values) {
					fieldValues[v.fieldId] = v.numericValue;
				}
				const totalAddedCost = data.values.reduce(
					(sum, v) => sum + (v.numericValue ?? 0),
					0
				);

				queryClient.setQueryData<FreightQuoteComparisonType>(queryKey, {
					...current,
					suppliers: current.suppliers.map((s) =>
						s.id === freightRequestSupplierId
							? {
									...s,
									incoterm: data.incoterm ?? s.incoterm,
									transitDays: data.transitDays ?? s.transitDays,
									paymentTerms: data.paymentTerms ?? s.paymentTerms,
									certifications: data.certifications ?? s.certifications,
									currency: data.currency ?? s.currency,
									fieldValues: {
										...s.fieldValues,
										...fieldValues,
									},
									totalAddedCost,
									landedCost: totalAddedCost,
								}
							: s
					),
				});
			} else {
				queryClient.invalidateQueries({ queryKey });
			}
			queryClient.invalidateQueries({
				queryKey: FREIGHT_RFQ_QUERY_KEY.detail(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: SHIPMENTS_QUERY_KEY.summary(freightRequestId),
			});
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('FREIGHT_REQUEST', freightRequestId),
			});
		},
		onError: (error: Error) => {
			toast.error(error.message);
		},
	});
};

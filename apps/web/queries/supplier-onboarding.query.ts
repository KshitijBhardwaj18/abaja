import type {
	OnboardingResponse,
	ReviewOnboardingPayload,
	SaveAddressesPayload,
	SaveCompanyPayload,
	SaveContactsPayload,
} from '@repo/types';
import {
	type UseMutationOptions,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { SupplierOnboardingService } from '@/services/supplier-onboarding.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';
import { SUPPLIERS_QUERY_KEY } from './suppliers.query';

export const SUPPLIER_ONBOARDING_QUERY_KEY = {
	all: ['supplier-onboarding'] as const,
	detail: (id: string) => [...SUPPLIER_ONBOARDING_QUERY_KEY.all, id] as const,
};

export const useSupplierOnboardingQuery = (id: string) => {
	return useQuery({
		queryKey: SUPPLIER_ONBOARDING_QUERY_KEY.detail(id),
		queryFn: () => SupplierOnboardingService.getOnboarding(id),
		staleTime: 30 * 1000,
	});
};

const useSaveSection = <P>(
	id: string,
	mutationFn: (payload: P) => Promise<OnboardingResponse>
) => {
	const queryClient = useQueryClient();
	const options: UseMutationOptions<OnboardingResponse, Error, P> = {
		mutationFn,
		onSuccess: (data) => {
			queryClient.setQueryData(SUPPLIER_ONBOARDING_QUERY_KEY.detail(id), data);
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('SUPPLIER', id),
			});
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
			toast.success('Saved');
		},
		onError: (error) => toast.error(error.message),
	};
	return useMutation(options);
};

export const useSaveSupplierCompanyMutation = (id: string) =>
	useSaveSection<SaveCompanyPayload>(id, (payload) =>
		SupplierOnboardingService.saveCompany(id, payload)
	);

export const useSaveSupplierContactsMutation = (id: string) =>
	useSaveSection<SaveContactsPayload>(id, (payload) =>
		SupplierOnboardingService.saveContacts(id, payload)
	);

export const useSaveSupplierAddressesMutation = (id: string) =>
	useSaveSection<SaveAddressesPayload>(id, (payload) =>
		SupplierOnboardingService.saveAddresses(id, payload)
	);

export const useSubmitSupplierForReviewMutation = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => SupplierOnboardingService.submitForReview(id),
		onSuccess: (data) => {
			queryClient.setQueryData(SUPPLIER_ONBOARDING_QUERY_KEY.detail(id), data);
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('SUPPLIER', id),
			});
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
			toast.success('Submitted for review');
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

export const useReviewSupplierMutation = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (payload: ReviewOnboardingPayload) =>
			SupplierOnboardingService.review(id, payload),
		onSuccess: (data) => {
			queryClient.setQueryData(SUPPLIER_ONBOARDING_QUERY_KEY.detail(id), data);
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.list('SUPPLIER', id),
			});
			queryClient.invalidateQueries({ queryKey: SUPPLIERS_QUERY_KEY.all });
			toast.success(
				data.supplier.onboardingStatus === 'APPROVED'
					? 'Supplier approved'
					: 'Changes requested'
			);
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

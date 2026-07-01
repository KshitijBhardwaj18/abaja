import type {
	OnboardingResponse,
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
import { OnboardingService } from '@/services/onboarding.service';
import { AUDIT_LOG_QUERY_KEY } from './audit-log.query';

export const ONBOARDING_QUERY_KEY = {
	all: ['onboarding'] as const,
};

export const useOnboardingQuery = () => {
	return useQuery({
		queryKey: ONBOARDING_QUERY_KEY.all,
		queryFn: OnboardingService.getOnboarding,
		staleTime: 30 * 1000,
	});
};

const useSaveSection = <P>(
	mutationFn: (payload: P) => Promise<OnboardingResponse>
) => {
	const queryClient = useQueryClient();
	const options: UseMutationOptions<OnboardingResponse, Error, P> = {
		mutationFn,
		onSuccess: (data) => {
			queryClient.setQueryData(ONBOARDING_QUERY_KEY.all, data);
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.all,
			});
			toast.success('Saved');
		},
		onError: (error) => toast.error(error.message),
	};
	return useMutation(options);
};

export const useSaveCompanyMutation = () =>
	useSaveSection<SaveCompanyPayload>(OnboardingService.saveCompany);

export const useSaveContactsMutation = () =>
	useSaveSection<SaveContactsPayload>(OnboardingService.saveContacts);

export const useSaveAddressesMutation = () =>
	useSaveSection<SaveAddressesPayload>(OnboardingService.saveAddresses);

export const useSubmitForReviewMutation = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: OnboardingService.submitForReview,
		onSuccess: (data) => {
			queryClient.setQueryData(ONBOARDING_QUERY_KEY.all, data);
			queryClient.invalidateQueries({
				queryKey: AUDIT_LOG_QUERY_KEY.all,
			});
			toast.success('Submitted for review');
		},
		onError: (error: Error) => toast.error(error.message),
	});
};

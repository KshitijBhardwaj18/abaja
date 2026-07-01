import type {
	OnboardingResponse,
	ReviewOnboardingPayload,
	SaveAddressesPayload,
	SaveCompanyPayload,
	SaveContactsPayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

const base = (id: string) => `/api/suppliers/${id}/onboarding`;

export class SupplierOnboardingService {
	static getOnboarding(id: string) {
		return ApiClient.get<OnboardingResponse>(base(id));
	}

	static saveCompany(id: string, payload: SaveCompanyPayload) {
		return ApiClient.patch<OnboardingResponse, SaveCompanyPayload>(
			`${base(id)}/company`,
			payload
		);
	}

	static saveContacts(id: string, payload: SaveContactsPayload) {
		return ApiClient.patch<OnboardingResponse, SaveContactsPayload>(
			`${base(id)}/contacts`,
			payload
		);
	}

	static saveAddresses(id: string, payload: SaveAddressesPayload) {
		return ApiClient.patch<OnboardingResponse, SaveAddressesPayload>(
			`${base(id)}/addresses`,
			payload
		);
	}

	static submitForReview(id: string) {
		return ApiClient.post<OnboardingResponse>(`${base(id)}/submit`);
	}

	static review(id: string, payload: ReviewOnboardingPayload) {
		return ApiClient.post<OnboardingResponse, ReviewOnboardingPayload>(
			`${base(id)}/review`,
			payload
		);
	}
}

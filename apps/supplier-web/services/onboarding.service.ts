import type {
	OnboardingResponse,
	SaveAddressesPayload,
	SaveCompanyPayload,
	SaveContactsPayload,
} from '@repo/types';
import { ApiClient } from '@/lib/api-client';

const BASE = '/api/supplier-portal/onboarding';

export class OnboardingService {
	static getOnboarding() {
		return ApiClient.get<OnboardingResponse>(BASE);
	}

	static saveCompany(payload: SaveCompanyPayload) {
		return ApiClient.patch<OnboardingResponse, SaveCompanyPayload>(
			`${BASE}/company`,
			payload
		);
	}

	static saveContacts(payload: SaveContactsPayload) {
		return ApiClient.patch<OnboardingResponse, SaveContactsPayload>(
			`${BASE}/contacts`,
			payload
		);
	}

	static saveAddresses(payload: SaveAddressesPayload) {
		return ApiClient.patch<OnboardingResponse, SaveAddressesPayload>(
			`${BASE}/addresses`,
			payload
		);
	}

	static submitForReview() {
		return ApiClient.post<OnboardingResponse>(`${BASE}/submit`);
	}
}

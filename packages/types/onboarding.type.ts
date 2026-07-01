import type {
	OnboardingStatus,
	SupplierAddress,
	SupplierContact,
	SupplierContactType,
	SupplierProfile,
	UserType,
} from '@repo/db';

export type { OnboardingStatus, SupplierContactType };

export type SupplierProfileData =
	| (Pick<
			SupplierProfile,
			| 'legalEntityName'
			| 'registrationNumber'
			| 'website'
			| 'yearEstablished'
			| 'employeeCount'
			| 'businessDescription'
	  > & { annualRevenue: string | null })
	| null;

export type ContactData = Pick<
	SupplierContact,
	'id' | 'type' | 'name' | 'email' | 'phone' | 'designation'
>;

export type AddressData = Pick<
	SupplierAddress,
	| 'id'
	| 'isDefault'
	| 'addressLine1'
	| 'addressLine2'
	| 'city'
	| 'state'
	| 'postalCode'
	| 'country'
>;

export type SectionState<T> = {
	data: T;
	filled: number;
	required: number;
	complete: boolean;
};

export type OnboardingActor = {
	id: string;
	name: string;
	userType: UserType;
};

export type OnboardingResponse = {
	supplier: {
		id: string;
		code: string;
		name: string;
		email: string;
		country: string;
		types: string[];
		categories: string[];
		onboardingStatus: OnboardingStatus;
		completionPercent: number;
		submittedAt: string | null;
		reviewedAt: string | null;
		reviewNote: string | null;
		createdAt: string;
		lastEditedBy: OnboardingActor | null;
		lastEditedAt: string | null;
	};
	completion: { percent: number; filled: number; required: number };
	sections: {
		company: SectionState<SupplierProfileData>;
		contacts: SectionState<ContactData[]>;
		addresses: SectionState<AddressData[]>;
	};
};

export type SaveCompanyPayload = {
	legalEntityName: string | null;
	registrationNumber: string | null;
	website: string | null;
	yearEstablished: number | null;
	employeeCount: number | null;
	annualRevenue: number | null;
	businessDescription: string | null;
};

export type ContactPayload = Omit<ContactData, 'id'>;

export type SaveContactsPayload = { contacts: ContactPayload[] };

export type AddressPayload = Omit<AddressData, 'id'> & { id?: string };

export type SaveAddressesPayload = { addresses: AddressPayload[] };

export type ReviewDecision = 'APPROVE' | 'REJECT';

export type ReviewOnboardingPayload = {
	decision: ReviewDecision;
	note?: string | null;
};

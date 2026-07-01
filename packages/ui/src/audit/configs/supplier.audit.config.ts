import type {
	AuditActivityMeta,
	AuditConfig,
} from '@repo/ui/audit/audit.config';

const ACTIVITY_META: Record<string, AuditActivityMeta> = {
	CREATED: {
		title: 'Supplier created',
		tag: 'Onboarding',
		dot: 'bg-emerald-500',
	},
	INVITE_SENT: { title: 'Invite sent', tag: 'Account', dot: 'bg-emerald-500' },
	INVITE_RESENT: {
		title: 'Invite resent',
		tag: 'Account',
		dot: 'bg-muted-foreground/40',
	},
	COMPANY_UPDATED: {
		title: 'Company information updated',
		tag: 'Company',
		dot: 'bg-muted-foreground/40',
	},
	CONTACTS_UPDATED: {
		title: 'Contacts updated',
		tag: 'Contacts',
		dot: 'bg-muted-foreground/40',
	},
	ADDRESSES_UPDATED: {
		title: 'Addresses updated',
		tag: 'Addresses',
		dot: 'bg-muted-foreground/40',
	},
	SUBMITTED: {
		title: 'Submitted for review',
		tag: 'Onboarding',
		dot: 'bg-emerald-500',
	},
	APPROVED: {
		title: 'Onboarding approved',
		tag: 'Onboarding',
		dot: 'bg-emerald-500',
	},
	REJECTED: {
		title: 'Changes requested',
		tag: 'Onboarding',
		dot: 'bg-amber-500',
	},
};

const COMPANY_FIELD_LABEL: Record<string, string> = {
	legalEntityName: 'Legal entity name',
	registrationNumber: 'Registration number',
	website: 'Website',
	yearEstablished: 'Year established',
	employeeCount: 'Number of employees',
	annualRevenue: 'Annual revenue',
	businessDescription: 'Business description',
};

const CONTACT_TYPE_LABEL: Record<string, string> = {
	PRIMARY: 'Primary',
	SALES: 'Sales',
	FINANCE: 'Finance',
	COMPLIANCE: 'Compliance',
};

const CONTACT_FIELD_LABEL: Record<string, string> = {
	name: 'Name',
	email: 'Email',
	phone: 'Phone',
	designation: 'Designation',
};

const ADDRESS_FIELD_LABEL: Record<string, string> = {
	addressLine1: 'Address line 1',
	addressLine2: 'Address line 2',
	city: 'City',
	state: 'State',
	postalCode: 'Postal code',
	country: 'Country',
	isDefault: 'Default address',
};

const prettyField = (activity: string, field: string) => {
	if (activity === 'COMPANY_UPDATED')
		return COMPANY_FIELD_LABEL[field] ?? field;
	if (activity === 'CONTACTS_UPDATED') {
		const [type, key] = field.split('.');
		return `${CONTACT_TYPE_LABEL[type ?? ''] ?? type} · ${
			CONTACT_FIELD_LABEL[key ?? ''] ?? key
		}`;
	}
	if (activity === 'ADDRESSES_UPDATED') {
		const [, kind, position, key] = field.split('.');
		if (kind === 'edit') {
			return `Address ${Number(position) + 1} · ${
				ADDRESS_FIELD_LABEL[key ?? ''] ?? key
			}`;
		}
		if (kind === 'add') return `Address ${Number(position) + 1} added`;
		if (kind === 'remove') return 'Address removed';
		return field;
	}
	return field;
};

export const supplierAuditConfig: AuditConfig = {
	activityMeta: ACTIVITY_META,
	prettyField,
};

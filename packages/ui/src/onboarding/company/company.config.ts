import type { CompanyInformationFormValues } from '@repo/schemas';
import type { SaveCompanyPayload, SupplierProfileData } from '@repo/types';

export const toFormValues = (
	data: SupplierProfileData
): CompanyInformationFormValues => ({
	legalEntityName: data?.legalEntityName ?? '',
	registrationNumber: data?.registrationNumber ?? '',
	website: data?.website ?? '',
	yearEstablished:
		data?.yearEstablished != null ? String(data.yearEstablished) : '',
	employeeCount: data?.employeeCount != null ? String(data.employeeCount) : '',
	annualRevenue: data?.annualRevenue != null ? String(data.annualRevenue) : '',
	businessDescription: data?.businessDescription ?? '',
});

const str = (value?: string) =>
	value && value.trim() !== '' ? value.trim() : null;
const num = (value?: string) =>
	value && value.trim() !== '' ? Number(value) : null;

export const toPayload = (
	v: CompanyInformationFormValues
): SaveCompanyPayload => ({
	legalEntityName: str(v.legalEntityName),
	registrationNumber: str(v.registrationNumber),
	website: str(v.website),
	yearEstablished: num(v.yearEstablished),
	employeeCount: num(v.employeeCount),
	annualRevenue: num(v.annualRevenue),
	businessDescription: str(v.businessDescription),
});

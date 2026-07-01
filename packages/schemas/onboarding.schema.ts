import { z } from 'zod';
import { StringSchema } from './common.schema';

export const CompanyInformationSchema = z.object({
	legalEntityName: StringSchema.optional(),
	registrationNumber: StringSchema.optional(),
	website: StringSchema.optional(),
	yearEstablished: StringSchema.optional(),
	employeeCount: StringSchema.optional(),
	annualRevenue: StringSchema.optional(),
	businessDescription: StringSchema.optional(),
});

export type CompanyInformationFormValues = z.infer<
	typeof CompanyInformationSchema
>;

const ContactFieldsSchema = z.object({
	name: StringSchema.optional(),
	email: StringSchema.optional(),
	phone: StringSchema.optional(),
	designation: StringSchema.optional(),
});

export const ContactsFormSchema = z.object({
	primary: ContactFieldsSchema,
	sales: ContactFieldsSchema,
	finance: ContactFieldsSchema,
	compliance: ContactFieldsSchema,
});

export type ContactsFormValues = z.infer<typeof ContactsFormSchema>;

export const AddressFieldsSchema = z.object({
	id: z.string().optional(),
	isDefault: z.boolean().optional(),
	addressLine1: StringSchema.optional(),
	addressLine2: StringSchema.optional(),
	city: StringSchema.optional(),
	state: StringSchema.optional(),
	postalCode: StringSchema.optional(),
	country: StringSchema.optional(),
});

export const AddressesFormSchema = z.object({
	addresses: z.array(AddressFieldsSchema),
});

export type AddressesFormValues = z.infer<typeof AddressesFormSchema>;

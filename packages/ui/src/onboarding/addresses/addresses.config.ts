import type { AddressesFormValues } from '@repo/schemas';
import type { AddressData, SaveAddressesPayload } from '@repo/types';

export const emptyAddress = (isDefault: boolean, country = '') => ({
	isDefault,
	addressLine1: '',
	addressLine2: '',
	city: '',
	state: '',
	postalCode: '',
	country,
});

export const toFormValues = (
	data: AddressData[],
	defaultCountry: string
): AddressesFormValues => ({
	addresses: data.length
		? data.map((a) => ({
				id: a.id,
				isDefault: a.isDefault,
				addressLine1: a.addressLine1 ?? '',
				addressLine2: a.addressLine2 ?? '',
				city: a.city ?? '',
				state: a.state ?? '',
				postalCode: a.postalCode ?? '',
				country: a.country ?? '',
			}))
		: [emptyAddress(true, defaultCountry)],
});

const str = (value?: string) =>
	value && value.trim() !== '' ? value.trim() : null;

export const toPayload = (v: AddressesFormValues): SaveAddressesPayload => ({
	addresses: v.addresses.map((a) => ({
		id: a.id,
		isDefault: a.isDefault ?? false,
		addressLine1: str(a.addressLine1),
		addressLine2: str(a.addressLine2),
		city: str(a.city),
		state: str(a.state),
		postalCode: str(a.postalCode),
		country: str(a.country),
	})),
});

import type { MinimalSupplierAddress } from '@repo/types';

// Joins a supplier's default address into the free-text block printed under
// `toSupplier` on the PO - null when the supplier has no default address set
// yet, leaving the field blank rather than printing "null" or empty commas.
export function formatSupplierAddress(
	address: MinimalSupplierAddress
): string | null {
	if (!address) return null;
	const cityLine = [address.city, address.state, address.postalCode]
		.filter(Boolean)
		.join(', ');
	const lines = [
		address.addressLine1,
		address.addressLine2,
		cityLine || null,
		address.country,
	].filter((line): line is string => !!line);
	return lines.length > 0 ? lines.join('\n') : null;
}

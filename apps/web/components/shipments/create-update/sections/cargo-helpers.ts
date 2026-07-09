import type { CargoRow, CreateFreightRequestInput } from '@repo/types';

export function toCargoRows(
	items: CreateFreightRequestInput['cargoItems']
): CargoRow[] {
	return (items ?? []).map((item) => ({
		id: item.id,
		poLineItemId: item.poLineItemId,
		description: item.description,
		hsCode: '',
		quantity: item.quantity,
		uom: item.uom ?? '',
		packages: item.packages ?? null,
		packageType: item.packageType ?? null,
		lengthCm: item.lengthCm ?? null,
		breadthCm: item.breadthCm ?? null,
		heightCm: item.heightCm ?? null,
		grossWeightKg: item.grossWeightKg ?? null,
		netWeightKg: item.netWeightKg ?? null,
	}));
}

export function fromCargoRows(
	rows: CargoRow[]
): NonNullable<CreateFreightRequestInput['cargoItems']> {
	return rows.map((r) => ({
		id: r.id,
		poLineItemId: r.poLineItemId,
		description: r.description,
		quantity: r.quantity,
		uom: r.uom || undefined,
		packages: r.packages,
		packageType: r.packageType,
		lengthCm: r.lengthCm,
		breadthCm: r.breadthCm,
		heightCm: r.heightCm,
		grossWeightKg: r.grossWeightKg,
		netWeightKg: r.netWeightKg,
	}));
}

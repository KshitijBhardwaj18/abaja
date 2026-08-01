import { ModeOfTransportEnum } from '@repo/enums';
import type {
	CreateFreightRequestInput,
	ShipmentWithRelations,
} from '@repo/types';
import { formatDate } from '@repo/utils';

export const getShipmentFormDefaults = (
	s?: ShipmentWithRelations | null
): CreateFreightRequestInput => ({
	purchaseOrderId: s?.purchaseOrderId ?? '',
	modeOfTransport:
		(s?.modeOfTransport as ModeOfTransportEnum) ?? ModeOfTransportEnum.AIR,
	containerTypeId: s?.containerTypeId ?? undefined,
	loadType: s?.loadType ?? undefined,
	serviceLevel: s?.serviceLevel ?? undefined,
	commodity: s?.commodity ?? '',
	pol: s?.pol ?? undefined,
	pod: s?.pod ?? undefined,
	originCity: s?.originCity ?? undefined,
	destinationCity: s?.destinationCity ?? undefined,
	borderCrossing: s?.borderCrossing ?? undefined,
	cargoReadyDate: formatDate(s?.cargoReadyDate, 'yyyy-MM-dd') ?? '',
	needByDate: formatDate(s?.needByDate, 'yyyy-MM-dd') ?? '',
	quoteDeadline: formatDate(s?.quoteDeadline, 'yyyy-MM-dd') ?? '',
	pickupAddress: s?.pickupAddress ?? '',
	deliveryOrganisationId: s?.deliveryOrganisationId ?? '',
	deliveryAddress: s?.deliveryAddress ?? '',
	specialRequirements: s?.specialRequirements?.length
		? s.specialRequirements
		: undefined,
	cargoItems: s?.cargoItems?.length
		? s.cargoItems.map((item) => ({
				id: item.id,
				poLineItemId: item.poLineItemId,
				description: item.description,
				quantity: Number(item.quantity) || 0,
				uom: item.uom ?? undefined,
				packages: item.packages != null ? Number(item.packages) : null,
				packageType: item.packageType ?? null,
				lengthCm: item.lengthCm != null ? Number(item.lengthCm) : null,
				breadthCm: item.breadthCm != null ? Number(item.breadthCm) : null,
				heightCm: item.heightCm != null ? Number(item.heightCm) : null,
				grossWeightKg:
					item.grossWeightKg != null ? Number(item.grossWeightKg) : null,
				netWeightKg: item.netWeightKg != null ? Number(item.netWeightKg) : null,
			}))
		: undefined,
});

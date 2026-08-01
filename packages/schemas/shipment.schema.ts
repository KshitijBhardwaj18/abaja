import { ModeOfTransportEnum } from '@repo/enums';
import { z } from 'zod';

export const CargoItemSchema = z.object({
	id: z.string().optional(),
	poLineItemId: z.string().min(1),
	description: z.string().min(1),
	quantity: z.number(),
	uom: z.string().optional(),
	packages: z.number().nullable().optional(),
	packageType: z.string().nullable().optional(),
	lengthCm: z.number().nullable().optional(),
	breadthCm: z.number().nullable().optional(),
	heightCm: z.number().nullable().optional(),
	grossWeightKg: z.number().nullable().optional(),
	netWeightKg: z.number().nullable().optional(),
});

export const CreateFreightRequestSchema = z
	.object({
		purchaseOrderId: z.string().min(1, 'Purchase order is required'),
		modeOfTransport: z.enum(ModeOfTransportEnum),
		containerTypeId: z.uuid().optional(),
		loadType: z.string().optional(),
		serviceLevel: z.string().optional(),
		commodity: z.string().min(1, 'Commodity is required'),
		pol: z.string().optional(),
		pod: z.string().optional(),
		originCity: z.string().optional(),
		destinationCity: z.string().optional(),
		borderCrossing: z.string().optional(),
		cargoReadyDate: z.string().min(1, 'Cargo ready date is required'),
		needByDate: z.string().min(1, 'Need-by date is required'),
		quoteDeadline: z.string().min(1, 'Quote deadline is required'),
		pickupAddress: z.string().min(1, 'Pickup address is required'),
		deliveryOrganisationId: z.string().min(1, 'Organisation is required'),
		deliveryAddress: z.string().min(1, 'Delivery address is required'),
		specialRequirements: z.array(z.string()).optional(),
		cargoItems: z.array(CargoItemSchema).optional(),
	})
	.superRefine((data, ctx) => {
		const mode = data.modeOfTransport;

		if (mode === ModeOfTransportEnum.SEA) {
			if (!data.containerTypeId) {
				ctx.addIssue({
					code: 'custom',
					message: 'Container type is required',
					path: ['containerTypeId'],
				});
			}
			if (!data.pol) {
				ctx.addIssue({
					code: 'custom',
					message: 'Port of loading is required',
					path: ['pol'],
				});
			}
			if (!data.pod) {
				ctx.addIssue({
					code: 'custom',
					message: 'Port of discharge is required',
					path: ['pod'],
				});
			}
		}

		if (mode === ModeOfTransportEnum.AIR) {
			if (!data.pol) {
				ctx.addIssue({
					code: 'custom',
					message: 'Airport of loading is required',
					path: ['pol'],
				});
			}
			if (!data.pod) {
				ctx.addIssue({
					code: 'custom',
					message: 'Airport of discharge is required',
					path: ['pod'],
				});
			}
		}

		if (mode === ModeOfTransportEnum.ROAD) {
			if (!data.loadType) {
				ctx.addIssue({
					code: 'custom',
					message: 'Load type is required',
					path: ['loadType'],
				});
			}
			if (!data.originCity) {
				ctx.addIssue({
					code: 'custom',
					message: 'Origin city is required',
					path: ['originCity'],
				});
			}
			if (!data.destinationCity) {
				ctx.addIssue({
					code: 'custom',
					message: 'Destination city is required',
					path: ['destinationCity'],
				});
			}
			if (!data.borderCrossing) {
				ctx.addIssue({
					code: 'custom',
					message: 'Border crossing is required',
					path: ['borderCrossing'],
				});
			}
		}

		if (mode === ModeOfTransportEnum.COURIER) {
			if (!data.serviceLevel) {
				ctx.addIssue({
					code: 'custom',
					message: 'Service level is required',
					path: ['serviceLevel'],
				});
			}
			if (!data.originCity) {
				ctx.addIssue({
					code: 'custom',
					message: 'Origin is required',
					path: ['originCity'],
				});
			}
			if (!data.destinationCity) {
				ctx.addIssue({
					code: 'custom',
					message: 'Destination is required',
					path: ['destinationCity'],
				});
			}
		}
	});

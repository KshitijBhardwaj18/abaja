import { z } from 'zod';

export const DailyContractSchema = z.object({
	organisationId: z.string().min(1, 'Organisation is required'),
	categoryId: z.string().min(1, 'Category is required'),
	supplierId: z.string().optional(),
	contractAmount: z.number().min(0, 'Contract amount must be non-negative'),
	poNumber: z.string().optional(),
	isoReference: z.string().optional(),
	issueDate: z.string().min(1, 'Issue date is required'),
	duration: z.string().optional(),
	expiryDate: z.string().min(1, 'Expiry date is required'),
	deliveryTerms: z.string().optional(),
	paymentTerms: z.string().optional(),
	deliverTo: z.string().optional(),
	supplierContact: z.string().optional(),
	notesSpecialTerms: z.string().optional(),
	termsAndConditions: z.array(z.string()).default([]),
});

const DailyContractItemVehicleSchema = z.object({
	vehicleType: z.string().min(1, 'Vehicle type is required'),
	vehicleNumber: z.string().min(1, 'Vehicle number is required'),
	tripNumber: z.string().optional(),
	quantity: z.number().int().min(0, 'Quantity must be non-negative'),
	uom: z.string().min(1, 'UOM is required'),
	rate: z.number().min(0, 'Rate must be non-negative'),
	amount: z.number().min(0, 'Amount must be non-negative'),
});

export const LogDailyContractItemSchema = z.object({
	itemId: z.string().min(1, 'Item is required'),
	purchaseType: z.string().min(1, 'Purchase type is required'),
	quantity: z.number().int().min(0, 'Quantity must be non-negative'),
	uom: z.string().min(1, 'UOM is required'),
	unitPrice: z.number().min(0, 'Unit price must be non-negative'),
	vat: z.number().min(0, 'VAT must be non-negative'),
	totalPrice: z.number().min(0, 'Total price must be non-negative'),
	currency: z.string().optional(),
	exchangeRate: z.number().optional(),
	vehicles: z.array(DailyContractItemVehicleSchema).optional(),
});

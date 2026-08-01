import type { InvoicePaymentStatusEnum } from '@repo/enums';

interface BadgeConfig {
	label: string;
	bg: string;
	border: string;
	color: string;
}

export const BILLING_STATUS_CONFIG: Record<
	InvoicePaymentStatusEnum,
	BadgeConfig
> = {
	PAYMENT_PENDING: {
		label: 'Payment Pending',
		bg: 'bg-amber-100 dark:bg-amber-900/40',
		border: 'border-amber-300 dark:border-amber-700',
		color: 'bg-amber-500',
	},
	PARTIALLY_PAID: {
		label: 'Partially Paid',
		bg: 'bg-gray-100 dark:bg-gray-800',
		border: 'border-gray-300 dark:border-gray-600',
		color: 'bg-gray-800 dark:bg-gray-300',
	},
	FULLY_PAID: {
		label: 'Fully Paid',
		bg: 'bg-green-100 dark:bg-green-900/40',
		border: 'border-green-300 dark:border-green-700',
		color: 'bg-green-500',
	},
	OVERDUE: {
		label: 'Overdue',
		bg: 'bg-red-100 dark:bg-red-900/40',
		border: 'border-red-300 dark:border-red-700',
		color: 'bg-red-500',
	},
};

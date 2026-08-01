'use client';

import { DesignationNameEnum, InvoicePaymentStatusEnum } from '@repo/enums';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from '@repo/ui/components/tooltip';
import { CheckCircle2, CircleCheck } from 'lucide-react';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
	useCloseInvoiceAccountsMutation,
	useCloseInvoiceHandlerMutation,
	useInvoicesQuery,
} from '@/queries';
import { getInvoicePersona } from '../billing-close-state';

interface InvoiceCloseButtonProps {
	purchaseOrderId: string;
	closeRole: 'handler' | 'accounts';
}

const ROLE_CONFIG = {
	handler: { label: 'Handler' },
	accounts: { label: 'Accounts' },
} as const;

// Two fully independent sign-offs share this one component, parameterized by
// role - same UX (immediate close if Fully Paid, confirm dialog otherwise),
// different permission and different field on the invoice. Each side is
// visible only to whoever owns it, plus the Purchase Head (who oversees
// both) - anyone else on this page simply doesn't see it at all.
export function InvoiceCloseButton({
	purchaseOrderId,
	closeRole,
}: InvoiceCloseButtonProps) {
	const user = useAuth();
	const [confirmOpen, setConfirmOpen] = useState(false);
	// Must match PoBillingDetailComponent's/PoInvoicesTab's initial-state
	// query params (page 1, limit 10) so React Query dedupes all three into
	// one request instead of three.
	const { data } = useInvoicesQuery({ purchaseOrderId, page: 1, limit: 10 });
	const handlerMutation = useCloseInvoiceHandlerMutation();
	const accountsMutation = useCloseInvoiceAccountsMutation();
	const mutation = closeRole === 'handler' ? handlerMutation : accountsMutation;

	const config = ROLE_CONFIG[closeRole];
	const { isHandlerPersona, isAccountsPersona } = getInvoicePersona(
		user.permissions
	);
	const canClose =
		closeRole === 'handler' ? isHandlerPersona : isAccountsPersona;
	const isPurchaseHead =
		user?.designation?.name === DesignationNameEnum.PURCHASE_HEAD;

	const invoices = data?.data ?? [];
	const invoice = invoices.length === 1 ? invoices[0] : null;
	const closedAt = invoice
		? closeRole === 'handler'
			? invoice.handlerClosedAt
			: invoice.accountsClosedAt
		: null;
	const isClosed = !!closedAt;

	if (!canClose) {
		// Neither the owner of this side nor someone with cross-side visibility -
		// don't show this side's status at all.
		if (!isPurchaseHead) return null;

		return (
			<Badge
				variant='outline'
				className={`gap-1.5 rounded-full px-3 text-[13px] font-medium ${isClosed ? 'bg-green-100 dark:bg-green-900/40 border-green-300 dark:border-green-700' : 'bg-muted border-border'}`}
			>
				<span
					className={`inline-block size-2 rounded-full ${isClosed ? 'bg-green-500' : 'bg-gray-400'}`}
				/>
				{config.label}: {isClosed ? 'Closed' : 'Open'}
			</Badge>
		);
	}

	if (!invoice) {
		return (
			<Tooltip>
				<TooltipTrigger asChild>
					<span>
						<Button variant='outline' size='sm' disabled>
							<CircleCheck className='size-4 mr-1.5' />
							Mark as closed ({config.label})
						</Button>
					</span>
				</TooltipTrigger>
				<TooltipContent side='top'>
					This PO has multiple invoices - close each one individually from the
					Actions menu in the table below.
				</TooltipContent>
			</Tooltip>
		);
	}

	if (isClosed) {
		return (
			<Button variant='outline' size='sm' disabled>
				<CheckCircle2 className='size-4 mr-1.5 text-green-600' />
				{config.label} closed
			</Button>
		);
	}

	const handleClick = () => {
		if (invoice.status === InvoicePaymentStatusEnum.FULLY_PAID) {
			mutation.mutate(invoice.id);
		} else {
			setConfirmOpen(true);
		}
	};

	return (
		<>
			<Button
				variant='outline'
				size='sm'
				onClick={handleClick}
				disabled={mutation.isPending}
			>
				<CircleCheck className='size-4 mr-1.5' />
				Mark as closed ({config.label})
			</Button>

			<ConfirmDialog
				open={confirmOpen}
				onOpenChange={setConfirmOpen}
				title='Close invoice'
				description='This invoice is not fully paid yet. Are you sure you want to mark it as closed?'
				confirmLabel='Yes, close it'
				confirmVariant='destructive'
				isPending={mutation.isPending}
				onConfirm={() =>
					mutation.mutate(invoice.id, {
						onSettled: () => setConfirmOpen(false),
					})
				}
			/>
		</>
	);
}

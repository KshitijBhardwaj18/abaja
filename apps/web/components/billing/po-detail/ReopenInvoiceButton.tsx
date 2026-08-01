'use client';

import { PERMISSIONS } from '@repo/constants';
import { Button } from '@repo/ui/components/button';
import { hasAnyPermission } from '@repo/utils';
import { RotateCcw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useReopenInvoiceMutation } from '@/queries';

interface ReopenInvoiceButtonProps {
	invoiceId: string;
}

export function ReopenInvoiceButton({ invoiceId }: ReopenInvoiceButtonProps) {
	const user = useAuth();
	const canReopen = hasAnyPermission(
		user.permissions,
		PERMISSIONS.BILLING_UPDATE.value
	);
	const mutation = useReopenInvoiceMutation();

	if (!canReopen) return null;

	return (
		<Button
			variant='outline'
			size='sm'
			onClick={() => mutation.mutate(invoiceId)}
			disabled={mutation.isPending}
		>
			<RotateCcw className='size-4 mr-1.5' />
			Reopen
		</Button>
	);
}

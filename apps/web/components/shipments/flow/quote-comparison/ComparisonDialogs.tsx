'use client';

import { ConfirmDialog } from '@/components/shared/confirm-dialog';

interface ComparisonDialogsProps {
	deleteFieldId: string | null;
	deleteFieldName: string;
	supplierCount: number;
	isDeleting: boolean;
	onDeleteConfirm: () => void;
	onDeleteCancel: () => void;

	showUnaward: boolean;
	awardedSupplierName: string;
	isUnawarding: boolean;
	onUnawardConfirm: () => void;
	onUnawardCancel: (open: boolean) => void;

	reassignSupplierId: string | null;
	reassignSupplierName: string;
	isAwarding: boolean;
	onReassignConfirm: () => void;
	onReassignCancel: () => void;
}

export function ComparisonDialogs({
	deleteFieldId,
	deleteFieldName,
	supplierCount,
	isDeleting,
	onDeleteConfirm,
	onDeleteCancel,
	showUnaward,
	awardedSupplierName,
	isUnawarding,
	onUnawardConfirm,
	onUnawardCancel,
	reassignSupplierId,
	reassignSupplierName,
	isAwarding,
	onReassignConfirm,
	onReassignCancel,
}: ComparisonDialogsProps) {
	return (
		<>
			<ConfirmDialog
				open={!!deleteFieldId}
				onOpenChange={(open) => {
					if (!open) onDeleteCancel();
				}}
				title='Delete this cost row?'
				description={`"${deleteFieldName}" will be removed from all ${supplierCount} supplier${supplierCount > 1 ? 's' : ''}. The amounts entered in that row will be lost.`}
				confirmLabel='Delete cost'
				confirmVariant='destructive'
				isPending={isDeleting}
				onConfirm={onDeleteConfirm}
			/>

			<ConfirmDialog
				open={showUnaward}
				onOpenChange={onUnawardCancel}
				title='Unconfirm this award?'
				description={`${awardedSupplierName} is currently awarded. Unconfirming reopens the item — you'll need to award a supplier again before a PO can be raised.`}
				confirmLabel='Unconfirm'
				confirmVariant='destructive'
				isPending={isUnawarding}
				onConfirm={onUnawardConfirm}
			/>

			<ConfirmDialog
				open={!!reassignSupplierId}
				onOpenChange={(open) => {
					if (!open) onReassignCancel();
				}}
				title='Reassign this item?'
				description={`${reassignSupplierName} will be awarded. ${awardedSupplierName} is currently awarded and will be un-awarded.`}
				confirmLabel={`Award ${reassignSupplierName}`}
				isPending={isAwarding}
				onConfirm={onReassignConfirm}
			/>
		</>
	);
}

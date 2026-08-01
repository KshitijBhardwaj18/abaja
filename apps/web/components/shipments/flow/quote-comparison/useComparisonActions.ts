'use client';

import type {
	FreightQuoteComparisonType,
	SaveFieldValuesPayload,
	SupplierSaveData,
} from '@repo/types';
import { useCallback, useMemo, useState } from 'react';
import {
	useAddQuoteFieldMutation,
	useAwardForwarderMutation,
	useDeleteQuoteFieldMutation,
	useRenameQuoteFieldMutation,
	useSaveFieldValuesMutation,
	useUnawardForwarderMutation,
} from '@/queries';

export function useComparisonActions(
	shipmentId: string,
	comparison: FreightQuoteComparisonType | undefined
) {
	const awardMutation = useAwardForwarderMutation(shipmentId);
	const unawardMutation = useUnawardForwarderMutation(shipmentId);
	const addFieldMutation = useAddQuoteFieldMutation(shipmentId);
	const deleteFieldMutation = useDeleteQuoteFieldMutation(shipmentId);
	const renameFieldMutation = useRenameQuoteFieldMutation(shipmentId);
	const saveValuesMutation = useSaveFieldValuesMutation(shipmentId);

	const [showUnawardDialog, setShowUnawardDialog] = useState(false);
	const [reassignSupplierId, setReassignSupplierId] = useState<string | null>(
		null
	);
	const [deleteFieldId, setDeleteFieldId] = useState<string | null>(null);

	const deleteFieldName = useMemo(() => {
		if (!deleteFieldId || !comparison) return '';
		return (
			comparison.quoteFields.find((f) => f.id === deleteFieldId)?.name ?? ''
		);
	}, [deleteFieldId, comparison]);

	const reassignSupplierName = useMemo(() => {
		if (!reassignSupplierId || !comparison) return '';
		return (
			comparison.suppliers.find((s) => s.id === reassignSupplierId)?.supplier
				.name ?? ''
		);
	}, [reassignSupplierId, comparison]);

	const awardedSupplierName = useMemo(
		() =>
			comparison?.awardedSupplierId
				? (comparison.suppliers.find(
						(s) => s.id === comparison.awardedSupplierId
					)?.supplier.name ?? 'This forwarder')
				: 'This forwarder',
		[comparison]
	);

	const handleConfirmClick = useCallback(
		(supplierId: string) => {
			if (!comparison) return;
			if (comparison.awardedSupplierId === supplierId) {
				setShowUnawardDialog(true);
				return;
			}
			if (comparison.awardedSupplierId) {
				setReassignSupplierId(supplierId);
				return;
			}
			awardMutation.mutate(supplierId);
		},
		[comparison, awardMutation]
	);

	const handleReassign = useCallback(() => {
		if (!reassignSupplierId) return;
		awardMutation.mutate(reassignSupplierId, {
			onSuccess: () => setReassignSupplierId(null),
		});
	}, [reassignSupplierId, awardMutation]);

	const handleUnaward = useCallback(() => {
		unawardMutation.mutate(undefined, {
			onSuccess: () => setShowUnawardDialog(false),
		});
	}, [unawardMutation]);

	const handleAddCost = useCallback(() => {
		addFieldMutation.mutate('New cost');
	}, [addFieldMutation]);

	const handleDeleteField = useCallback(() => {
		if (!deleteFieldId) return;
		deleteFieldMutation.mutate(deleteFieldId, {
			onSettled: () => setDeleteFieldId(null),
		});
	}, [deleteFieldId, deleteFieldMutation]);

	const handleRenameField = useCallback(
		(fieldId: string, name: string) => {
			renameFieldMutation.mutate({ fieldId, name });
		},
		[renameFieldMutation]
	);

	const handleSaveSupplier = useCallback(
		(
			freightRequestSupplierId: string,
			data: SupplierSaveData,
			onDone: () => void
		) => {
			const payload: SaveFieldValuesPayload = {
				...data,
				values: data.fieldValues,
			};
			saveValuesMutation.mutate(
				{ freightRequestSupplierId, data: payload },
				{ onSettled: onDone }
			);
		},
		[saveValuesMutation]
	);

	const renamingFieldId =
		renameFieldMutation.isPending && renameFieldMutation.variables
			? renameFieldMutation.variables.fieldId
			: null;

	return {
		// Award state
		isPending: awardMutation.isPending || unawardMutation.isPending,
		handleConfirmClick,

		// Unaward dialog
		showUnawardDialog,
		setShowUnawardDialog,
		handleUnaward,
		isUnawarding: unawardMutation.isPending,

		// Reassign dialog
		reassignSupplierId,
		setReassignSupplierId,
		reassignSupplierName,
		handleReassign,
		isAwarding: awardMutation.isPending,

		// Fields
		handleAddCost,
		isAddingCost: addFieldMutation.isPending,
		deleteFieldId,
		setDeleteFieldId,
		deleteFieldName,
		handleDeleteField,
		isDeleting: deleteFieldMutation.isPending,
		handleRenameField,
		renamingFieldId,

		// Supplier save
		handleSaveSupplier,
		awardedSupplierName,
	};
}

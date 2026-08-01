'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ItemTypeEnum } from '@repo/enums';
import { CreateRequisitionSchema } from '@repo/schemas';
import type {
	AttachmentType,
	CreateRequisitionInput,
	RequisitionType,
} from '@repo/types';
import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { v4 as uuid } from 'uuid';
import { useSubmitWithErrorFocus } from '@/hooks/useSubmitWithErrorFocus';
import { allowNextNavigation } from '@/hooks/useUnsavedChangesConfirm';
import {
	useCreateRequisitionMutation,
	useDeleteRequisitionAttachmentsMutation,
	useUpdateRequisitionMutation,
	useUploadRequisitionAttachmentsMutation,
} from '@/queries';

export const defaultLine = (): CreateRequisitionInput['lines'][number] => ({
	siteProductFor: '',
	category: '',
	subcategory: '',
	itemId: '',
	itemDescription: '',
	itemCodeReference: '',
	hsCode: '',
	referenceNumber: '',
	needByDate: '',
	quantity: 0,
	uom: '',
	availableStock: undefined,
	productUsedFor: '',
	remarks: '',
	contractDuration: '',
	contractRenewalDate: undefined,
	supportingFiles: [],
	cartonSpec: undefined,
	boxSpec: undefined,
	tempId: uuid(),
});

function mapRequisitionToFormValues(
	requisition: RequisitionType
): CreateRequisitionInput {
	return {
		lineType: requisition.lineType as unknown as ItemTypeEnum,
		departmentId: requisition.organisationId ?? '',
		requesterId: requisition.requestedById,
		remarks: requisition.remarks ?? '',
		lines: requisition.lines.map((line) => ({
			siteProductFor: line.siteId ?? '',
			category: line.categoryId ?? '',
			subcategory: '',
			itemId: line.itemId,
			itemDescription: line.itemDescription ?? '',
			itemCodeReference: line.itemCode ?? '',
			hsCode: line.itemHSCode ?? '',
			referenceNumber: '',
			needByDate: line.needByDate
				? (new Date(line.needByDate).toISOString().split('T')[0] ?? '')
				: '',
			quantity: Number(line.quantity),
			uom: line.uom,
			availableStock: line.availableStock
				? Number(line.availableStock)
				: undefined,
			productUsedFor: '',
			remarks: line.remarks ?? '',
			contractDuration: '',
			contractRenewalDate: undefined,
			supportingFiles: [],
			cartonSpec: line.cartonSpec ?? undefined,
			boxSpec: line.boxSpec ?? undefined,
			tempId: undefined,
		})),
		attachments: [],
	};
}

function extractDirtyFields(
	data: CreateRequisitionInput,
	dirtyFields: Record<string, unknown>,
	originalLineIds: (string | undefined)[]
): Record<string, unknown> {
	const payload: Record<string, unknown> = {};

	const topLevelKeys = ['departmentId', 'requesterId', 'remarks'] as const;
	for (const key of topLevelKeys) {
		if (dirtyFields[key]) {
			payload[key] = data[key];
		}
	}

	if (dirtyFields.lines) {
		const dirtyLines = dirtyFields.lines as Record<string, unknown>[];
		payload.lines = data.lines
			.map((line, index) => {
				const originalId = originalLineIds[index];
				const lineDirty = dirtyLines[index] as
					| Record<string, boolean>
					| undefined;

				if (!originalId) {
					return { ...line };
				}

				const dirtyLine: Record<string, unknown> = { id: originalId };
				let hasDirtyScalarFields = false;
				if (lineDirty) {
					for (const [field, isDirty] of Object.entries(lineDirty)) {
						// Skip supportingFiles - handled separately via attachment API
						if (field === 'supportingFiles') continue;
						if (isDirty) {
							dirtyLine[field] = line[field as keyof typeof line];
							hasDirtyScalarFields = true;
						}
					}
				}

				// Only include existing lines if they have dirty scalar fields
				if (!hasDirtyScalarFields) return null;
				return dirtyLine;
			})
			.filter(Boolean);

		// If no lines have changes, remove from payload
		if ((payload.lines as unknown[]).length === 0) {
			delete payload.lines;
		}
	}

	return payload;
}

function collectFilesForUpload(
	data: CreateRequisitionInput,
	lineMap: { tempId: string; id: string }[],
	originalLineIds: (string | undefined)[]
): { files: File[]; itemIds: (string | null)[] } {
	const files: File[] = [];
	const itemIds: (string | null)[] = [];
	const tempIdToId = new Map(lineMap.map((m) => [m.tempId, m.id]));

	if (data.attachments?.length) {
		for (const file of data.attachments) {
			files.push(file);
			itemIds.push(null);
		}
	}

	for (let i = 0; i < data.lines.length; i++) {
		const line = data.lines[i];
		if (!line?.supportingFiles?.length) continue;

		const existingId = originalLineIds[i];
		const resolvedId =
			existingId ?? (line.tempId ? tempIdToId.get(line.tempId) : null) ?? null;

		for (const file of line.supportingFiles) {
			files.push(file);
			itemIds.push(resolvedId);
		}
	}

	return { files, itemIds };
}

function hasNewFiles(data: CreateRequisitionInput): boolean {
	if (data.attachments?.length) return true;
	return data.lines.some((line) => (line.supportingFiles?.length ?? 0) > 0);
}

interface UseRequisitionFormOptions {
	requisition?: RequisitionType;
}

export const useRequisitionForm = (options?: UseRequisitionFormOptions) => {
	const { requisition } = options ?? {};
	const isEditMode = !!requisition;

	const router = useRouter();
	const [pendingAction, setPendingAction] = useState<'submit' | null>(null);
	const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

	const originalLineIdsRef = useRef<(string | undefined)[]>(
		requisition?.lines.map((l) => l.id) ?? []
	);
	const deletedLineIdsRef = useRef<string[]>([]);
	const [deletedCount, setDeletedCount] = useState(0);

	// Track existing attachments and removed attachment IDs
	const [lineAttachmentsState, setLineAttachmentsState] = useState<
		Map<number, AttachmentType[]>
	>(() => {
		if (!requisition) return new Map();
		const map = new Map<number, AttachmentType[]>();
		requisition.lines.forEach((line, index) => {
			if (line.attachments?.length) {
				map.set(index, [...line.attachments]);
			}
		});
		return map;
	});
	const removedAttachmentIdsRef = useRef<string[]>([]);
	const [removedAttachmentCount, setRemovedAttachmentCount] = useState(0);

	const initialValues = requisition
		? mapRequisitionToFormValues(requisition)
		: {
				lineType: ItemTypeEnum.ITEM,
				departmentId: '',
				requesterId: '',
				remarks: '',
				lines: [defaultLine()],
				attachments: [],
			};

	const form = useForm<CreateRequisitionInput>({
		resolver: zodResolver(
			CreateRequisitionSchema
		) as Resolver<CreateRequisitionInput>,
		defaultValues: initialValues,
	});

	const createMutation = useCreateRequisitionMutation();
	const updateMutation = useUpdateRequisitionMutation();
	const uploadMutation = useUploadRequisitionAttachmentsMutation();
	const deleteAttachmentMutation = useDeleteRequisitionAttachmentsMutation();

	const removeExistingAttachment = useCallback((attachmentId: string) => {
		removedAttachmentIdsRef.current.push(attachmentId);
		setRemovedAttachmentCount((c) => c + 1);

		// Remove from display state
		setLineAttachmentsState((prev) => {
			const next = new Map(prev);
			for (const [index, attachments] of next) {
				const filtered = attachments.filter((a) => a.id !== attachmentId);
				if (filtered.length === 0) {
					next.delete(index);
				} else {
					next.set(index, filtered);
				}
			}
			return next;
		});
	}, []);

	const uploadFiles = async (
		requisitionId: string,
		files: File[],
		itemIds: (string | null)[]
	) => {
		if (files.length === 0) return;
		await uploadMutation.mutateAsync({ requisitionId, files, itemIds });
	};

	const deleteRemovedAttachments = async (requisitionId: string) => {
		if (removedAttachmentIdsRef.current.length === 0) return;
		await deleteAttachmentMutation.mutateAsync({
			requisitionId,
			documentIds: removedAttachmentIdsRef.current,
		});
	};

	const mutate = async (data: CreateRequisitionInput) => {
		setPendingAction('submit');

		try {
			if (isEditMode) {
				const dirtyFields = form.formState.dirtyFields as Record<
					string,
					unknown
				>;
				const dirtyPayload = extractDirtyFields(
					data,
					dirtyFields,
					originalLineIdsRef.current
				);

				const hasDataChanges =
					Object.keys(dirtyPayload).length > 0 ||
					deletedLineIdsRef.current.length > 0;

				const filesExist = hasNewFiles(data);
				const hasAttachmentRemovals =
					removedAttachmentIdsRef.current.length > 0;

				let lineMap: { tempId: string; id: string }[] = [];

				// Only call update API if there are data/line changes
				if (hasDataChanges) {
					const result = await updateMutation.mutateAsync({
						id: requisition.id,
						data: {
							...dirtyPayload,
							deletedLineIds: deletedLineIdsRef.current.length
								? deletedLineIdsRef.current
								: undefined,
						},
					});
					lineMap = result.lineMap;
				}

				// Delete removed attachments
				if (hasAttachmentRemovals) {
					await deleteRemovedAttachments(requisition.id);
				}

				// Upload new files
				if (filesExist) {
					const { files, itemIds } = collectFilesForUpload(
						data,
						lineMap,
						originalLineIdsRef.current
					);
					await uploadFiles(requisition.id, files, itemIds);
				}

				toast.success('Requisition updated');
				router.back();
			} else {
				const result = await createMutation.mutateAsync(data);

				if (hasNewFiles(data)) {
					const { files, itemIds } = collectFilesForUpload(
						data,
						result.lineMap,
						[]
					);
					await uploadFiles(result.id, files, itemIds);
				}

				toast.success('Requisition submitted');
				allowNextNavigation();
				router.push('/requests');
			}
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : 'Something went wrong'
			);
		} finally {
			setPendingAction(null);
		}
	};

	const handleSubmit = useSubmitWithErrorFocus(form, mutate, (errors) => {
		const lineErrors = errors.lines as
			| Record<number, Record<string, unknown>>
			| undefined;
		const firstErrorIndex = lineErrors
			? Number(Object.keys(lineErrors).sort((a, b) => Number(a) - Number(b))[0])
			: undefined;

		return firstErrorIndex !== undefined && !Number.isNaN(firstErrorIndex)
			? `Item ${firstErrorIndex + 1} has missing or invalid fields. Please check the highlighted fields.`
			: 'Please fill in all required fields before submitting.';
	});

	const hasChanges =
		form.formState.isDirty || deletedCount > 0 || removedAttachmentCount > 0;

	const handleCancel = () => {
		if (hasChanges) {
			setShowLeaveConfirm(true);
		} else {
			router.push('/requests');
		}
	};

	const confirmLeave = () => {
		setShowLeaveConfirm(false);
		allowNextNavigation();
		router.push('/requests');
	};

	const addLine = useCallback(() => {
		const currentLines = form.getValues('lines');
		form.setValue('lines', [...currentLines, defaultLine()]);
		originalLineIdsRef.current.push(undefined);
	}, [form]);

	const removeLine = useCallback(
		(index: number) => {
			const currentLines = form.getValues('lines');
			const removedOriginalId = originalLineIdsRef.current[index];

			if (removedOriginalId) {
				deletedLineIdsRef.current.push(removedOriginalId);
				setDeletedCount((c) => c + 1);
			}

			form.setValue(
				'lines',
				currentLines.filter((_line, i) => i !== index)
			);
			originalLineIdsRef.current = originalLineIdsRef.current.filter(
				(_id, i) => i !== index
			);

			// Reindex attachment map
			setLineAttachmentsState((prev) => {
				const next = new Map<number, AttachmentType[]>();
				for (const [idx, attachments] of prev) {
					if (idx < index) {
						next.set(idx, attachments);
					} else if (idx > index) {
						next.set(idx - 1, attachments);
					}
					// idx === index → removed, skip
				}
				return next;
			});
		},
		[form]
	);

	return {
		form,
		handleSubmit,
		handleCancel,
		confirmLeave,
		showLeaveConfirm,
		setShowLeaveConfirm,
		addLine,
		removeLine,
		isEditMode,
		hasChanges,
		lineAttachments: lineAttachmentsState,
		removeExistingAttachment,
		isPendingSubmit: pendingAction === 'submit',
		isAnyPending: pendingAction !== null,
	};
};

import type { Prisma } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';

/**
 * Recomputes who can see this requisition: requester, factory manager,
 * purchase head, default procurement handler, and every user individually
 * assigned as a line item's handler. Called after any mutation that could
 * change one of those assignments (create, PH approve, reassign handlers).
 *
 * Each grant is gated by the person's actual designation, not just by the
 * ID matching a field — e.g. if a Procurement Handler happens to be the one
 * who raised the requisition, that alone doesn't grant them "requester"
 * access; they only get in via being an assigned line handler.
 */
export async function syncRequisitionAccess(
	tx: Prisma.TransactionClient,
	requisitionId: string
): Promise<void> {
	const requisition = await tx.requisition.findUnique({
		where: { id: requisitionId },
		select: {
			requestedById: true,
			factoryManagerId: true,
			purchaseHeadId: true,
			procurementHandlerId: true,
			// Not filtered by status - a handler who was ever assigned to a line
			// keeps visibility into the requisition even after that line (or the
			// whole requisition) is cancelled, so it doesn't vanish from their
			// Requests table. What they can *do* with it is governed separately
			// by the read-only checks in each tab, not by access itself.
			lines: {
				select: { handlerId: true },
			},
		},
	});

	if (!requisition) return;

	const lineHandlerIds = requisition.lines
		.map((line) => line.handlerId)
		.filter((id): id is string => !!id);

	const roleCandidates = [
		{ id: requisition.requestedById, role: DesignationNameEnum.REQUESTER },
		{
			id: requisition.factoryManagerId,
			role: DesignationNameEnum.FACTORY_MANAGER,
		},
		{
			id: requisition.purchaseHeadId,
			role: DesignationNameEnum.PURCHASE_HEAD,
		},
		{
			id: requisition.procurementHandlerId,
			role: DesignationNameEnum.PROCUREMENT_HANDLER,
		},
	].filter((c): c is { id: string; role: DesignationNameEnum } => !!c.id);

	const candidateIds = [...new Set(roleCandidates.map((c) => c.id))];
	const users =
		candidateIds.length > 0
			? await tx.user.findMany({
					where: { id: { in: candidateIds } },
					select: { id: true, designation: { select: { name: true } } },
				})
			: [];
	const designationById = new Map(
		users.map((u) => [u.id, u.designation?.name])
	);

	const userIds = new Set<string>(lineHandlerIds);
	for (const candidate of roleCandidates) {
		if (designationById.get(candidate.id) === candidate.role) {
			userIds.add(candidate.id);
		}
	}

	await tx.requisitionAccess.deleteMany({ where: { requisitionId } });
	if (userIds.size > 0) {
		await tx.requisitionAccess.createMany({
			data: [...userIds].map((userId) => ({ requisitionId, userId })),
		});
	}
}

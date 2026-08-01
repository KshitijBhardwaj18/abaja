import { DesignationNameEnum } from '@repo/enums';
import { PrismaService } from 'src/prisma/prisma.service';

/**
 * Mirrors MainRequisitionReadService.scopeLinesToHandler's access rule for
 * views outside the Request tab (Sourcing & RFQ, Quote Comparison, PO): a
 * Procurement Handler only sees line items they're personally assigned to,
 * unless they're the requisition's default handler (or hold the
 * Requester/Purchase Head/Factory Manager designation and match the
 * corresponding ID), in which case they see everything.
 *
 * Returns null when the user has full access, or their own userId when
 * results should be filtered down to lines/items where handlerId === userId.
 */
export async function resolveHandlerScope(
	prisma: PrismaService,
	requisition: {
		purchaseHeadId: string | null;
		requestedById: string;
		factoryManagerId: string | null;
		procurementHandlerId: string | null;
	},
	userId: string
): Promise<string | null> {
	if (userId === requisition.procurementHandlerId) return null;

	const user = await prisma.user.findUnique({
		where: { id: userId },
		include: { designation: true },
	});
	const designationName = user?.designation?.name;

	const isOwner =
		(userId === requisition.requestedById &&
			designationName === DesignationNameEnum.REQUESTER) ||
		(userId === requisition.purchaseHeadId &&
			designationName === DesignationNameEnum.PURCHASE_HEAD) ||
		(userId === requisition.factoryManagerId &&
			designationName === DesignationNameEnum.FACTORY_MANAGER);

	if (isOwner) return null;

	if (designationName !== DesignationNameEnum.PROCUREMENT_HANDLER) return null;

	return userId;
}

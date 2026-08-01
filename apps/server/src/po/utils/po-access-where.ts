import type { Prisma, PrismaClient } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';

/**
 * Scopes a goods PurchaseOrder query to what the given Procurement Handler
 * is allowed to see - same default-handler-vs-per-line rule used for
 * requisitions and shipments (see buildRequisitionAccessWhere /
 * buildShipmentAccessWhere): the requisition's default handler sees every
 * PO raised from that requisition, while a handler assigned to only
 * specific line(s) sees only POs whose lines trace back to one they're
 * personally assigned to. Purchase Head (and any other designation) is
 * unrestricted - this only narrows access for Procurement Handler.
 */
export async function buildPoAccessWhere(
	prisma: Pick<PrismaClient, 'user'>,
	userId: string
): Promise<Prisma.PurchaseOrderWhereInput> {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		include: { designation: true },
	});
	const designationName = user?.designation?.name;

	if (designationName !== DesignationNameEnum.PROCUREMENT_HANDLER) {
		return {};
	}

	return {
		OR: [
			{ requisition: { procurementHandlerId: userId } },
			{
				polines: {
					some: { requisitionLine: { handlerId: userId } },
				},
			},
		],
	};
}

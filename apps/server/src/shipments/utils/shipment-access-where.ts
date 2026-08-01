import type { Prisma, PrismaClient } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';

/**
 * Scopes a shipment (FreightRequest) query to what the given Procurement
 * Handler is allowed to see - mirrors the same default-handler-vs-per-line
 * rule already used for requisitions (see buildRequisitionAccessWhere):
 * the requisition's default handler sees every shipment raised from that
 * requisition, while a handler assigned to only specific line(s) sees only
 * shipments whose cargo traces back to a line they're personally assigned
 * to. Purchase Head (and any other designation) is unrestricted - this only
 * narrows access for Procurement Handler.
 */
export async function buildShipmentAccessWhere(
	prisma: Pick<PrismaClient, 'user'>,
	userId: string
): Promise<Prisma.FreightRequestWhereInput> {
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
				cargoItems: {
					some: {
						poLineItem: { requisitionLine: { handlerId: userId } },
					},
				},
			},
		],
	};
}

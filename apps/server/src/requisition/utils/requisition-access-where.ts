import type { Prisma, PrismaClient } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';

/**
 * Builds the `where` clause that scopes a requisition query to what the
 * given user is allowed to see: everyone gets requisitions they were
 * personally picked as the requester for, a Factory Manager additionally
 * gets ones assigned to them for approval, a Procurement Handler
 * additionally gets ones they still have access to (see
 * syncRequisitionAccess), and Purchase Head is unrestricted. Shared between
 * the listing and export endpoints so the two never drift out of sync.
 */
export async function buildRequisitionAccessWhere(
	prisma: Pick<PrismaClient, 'user'>,
	userId: string
): Promise<Prisma.RequisitionWhereInput> {
	const user = await prisma.user.findUnique({
		where: { id: userId },
		include: { designation: true },
	});
	const designationName = user?.designation?.name;

	if (designationName === DesignationNameEnum.PURCHASE_HEAD) {
		return {};
	}

	const accessConditions: Prisma.RequisitionWhereInput[] = [
		{ requestedById: userId },
	];
	if (designationName === DesignationNameEnum.FACTORY_MANAGER) {
		accessConditions.push({ factoryManagerId: userId });
	}
	if (designationName === DesignationNameEnum.PROCUREMENT_HANDLER) {
		accessConditions.push({ access: { some: { userId } } });
	}

	return { AND: [{ OR: accessConditions }] };
}

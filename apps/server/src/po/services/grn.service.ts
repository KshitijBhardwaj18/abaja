import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { AuditLogCategory, GrnReason, Prisma } from '@repo/db';
import { PoAuditActivity } from '@repo/enums';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateGrnDto } from '../dto/create-grn.dto';
import { PoService } from './po.service';

@Injectable()
export class GrnService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter,
		private readonly poService: PoService
	) {}

	async createGrn(poId: string, userId: string, dto: CreateGrnDto) {
		await this.poService.verifyCanManagePo(poId, userId);

		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			include: { polines: true },
		});
		// po.requisitionId and po.poNumber are scalar fields present by default

		if (!po) throw new NotFoundException('Purchase order not found');

		if (po.status !== 'APPROVED' && po.status !== 'SENT') {
			throw new BadRequestException(
				'GRN can only be recorded for APPROVED or SENT purchase orders'
			);
		}

		if (dto.reason === GrnReason.OTHER && !dto.otherReason?.trim()) {
			throw new BadRequestException(
				'Other reason description is required when reason is OTHER'
			);
		}

		const poLineIds = new Set(po.polines.map((l) => l.id));
		for (const line of dto.lines) {
			if (!poLineIds.has(line.poLineItemId)) {
				throw new BadRequestException(
					`Line item ${line.poLineItemId} does not belong to this PO`
				);
			}
		}

		const grn = await this.prisma.$transaction(async (tx) => {
			const grnNumber = await this.generateGrnNumber(tx);

			const created = await tx.goodsReceipt.create({
				data: {
					purchaseOrderId: poId,
					receivedById: userId,
					grnNumber,
					reason: dto.reason,
					otherReason: dto.otherReason ?? null,
					note: dto.note ?? null,
					lines: {
						create: dto.lines.map((l) => ({
							poLineItemId: l.poLineItemId,
							receivedQty: l.receivedQty,
						})),
					},
				},
				include: {
					lines: { include: { poLineItem: true } },
					receivedBy: { select: { id: true, name: true } },
				},
			});

			// Update each PO line item quantity to the received qty
			await Promise.all(
				dto.lines.map((l) =>
					tx.pOLineItem.update({
						where: { id: l.poLineItemId },
						data: { quantity: l.receivedQty },
					})
				)
			);

			return created;
		});

		this.auditEmitter.emit({
			entity: AuditLogCategory.REQUEST,
			activity: PoAuditActivity.GRN_CREATED,
			requestId: po.requisitionId,
			performedByUserId: userId,
			meta: [{ field: 'grnNumber', from: null, to: grn.grnNumber }],
			description: `GRN ${grn.grnNumber} recorded for PO ${po.poNumber}`,
		});

		return grn;
	}

	private async generateGrnNumber(
		tx: Prisma.TransactionClient
	): Promise<string> {
		const now = new Date();
		const yy = String(now.getFullYear()).slice(-2);
		const mm = String(now.getMonth() + 1).padStart(2, '0');
		const dd = String(now.getDate()).padStart(2, '0');
		const prefix = `GRN-${yy}-${mm}${dd}-`;

		const last = await tx.goodsReceipt.findFirst({
			where: { grnNumber: { startsWith: prefix } },
			orderBy: { grnNumber: 'desc' },
		});

		const seq = last ? Number(last.grnNumber.split('-').pop()) + 1 : 1;

		return `${prefix}${String(seq).padStart(4, '0')}`;
	}
}
